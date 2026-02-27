import { SQL } from "bun";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import type * as z from "zod";
import { SignupSchema } from "../schemas/auth";

type LoginBody = { email: string; password: string };
type SignupBody = z.infer<typeof SignupSchema>;
type LoginRequest = Request<Record<string, string>, { message: unknown; error: unknown }, LoginBody>;
type SignupRequest = Request<Record<string, string>, { message: unknown; error: unknown }, SignupBody>;

class Auth {
	login = async (req: LoginRequest, res: Response) => {
		try {
			const { email, password } = req.body;

			if (!email || !password) return res.status(401).json({ message: "to login provide email and password" });

			const connection = new SQL({
				password: process.env.POSTGRES_PASSWORD,
				host: process.env.POSTGRES_HOST,
				database: process.env.POSTGRES_DB,
				username: process.env.POSTGRES_USER,
			});

			const response = await connection`select * from users where email = ${email}`;

			if (response.length === 0) return res.status(401).json({ message: "user not found" });
			if (response[0].password !== password) return res.status(401).json({ message: "invalid password" });

			const accessToken = jwt.sign(
				{
					role: "admin",
					id: response[0].id,
					email: response[0].email,
					username: response[0].username,
				},
				process.env.JWT_ACCESS_SECRET || "",
				{ expiresIn: "10s" },
			);

			const user = {
				role: "admin",
				id: response[0].id,
				email: response[0].email,
				username: response[0].username,
			};

			const refreshToken = jwt.sign(user, process.env.JWT_REFRESH_SECRET || "", { expiresIn: "1Day" });

			res.cookie("refreshtoken", refreshToken, {
				httpOnly: true,
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
				path: "/api/v1/auth/refresh",
			});

			res.json({ message: "successfully logged in", user, token: accessToken });
		} catch (error) {
			console.log(error);
			res.status(500).json({ message: "internal server error" });
		}
	};

	signup = async (req: SignupRequest, res: Response) => {
		try {
			const result = SignupSchema.safeParse(req.body);

			if (!result.success) {
				res.status(401).json({ message: result.error.message });
				return;
			}

			const { email, password, username } = result.data;

			const connection = new SQL({
				password: process.env.POSTGRES_PASSWORD,
				host: process.env.POSTGRES_HOST,
				database: process.env.POSTGRES_DB,
				username: process.env.POSTGRES_USER,
			});
			const response = await connection`insert into users (email, password, username) values (${email}, ${password}, ${username});`;

			const accessToken = jwt.sign({ role: "admin", id: response.id, email, username }, process.env.JWT_ACCESS_SECRET || "", { expiresIn: "1M" });
			const refreshToken = jwt.sign({ role: "admin", id: response.id, email, username }, process.env.JWT_REFRESH_SECRET || "", { expiresIn: "1D" });

			res
				.status(201)
				.cookie("token", refreshToken, {
					httpOnly: true,
					secure: process.env.NODE_ENV === "production",
					sameSite: "lax",
					path: "/api/v1/auth/refresh",
				})
				.json({
					message: "successfully signed in",
					data: {
						user: {
							email: req.body.email,
							username: req.body.username,
							id: response.id,
						},
						token: accessToken,
					},
				});
		} catch (error) {
			if (error && typeof error === "object" && "errno" in error && error.errno === "23505") {
				res.status(409).json({ message: "user already exists" });
				return;
			}
			res.status(500).json({ message: "internal server error" });
		}
	};

	refreshToken = async (req: Request, res: Response) => {
		try {
			const token = req.cookies.refreshtoken;

			if (!token) return res.status(401).json({ message: "no refresh token" });

			const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET || "") as jwt.JwtPayload;

			const user = {
				role: decoded.role,
				id: decoded.id,
				email: decoded.email,
				username: decoded.username,
			};

			const accessToken = jwt.sign(user, process.env.JWT_ACCESS_SECRET || "", { expiresIn: "10s" });

			res.json({ user, token: accessToken });
		} catch (error) {
			res.status(401).json({ message: "invalid refresh token" });
		}
	};
}

export default Auth;
