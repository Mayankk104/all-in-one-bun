import cookieParser from "cookie-parser";
import express, { type Request, type Response } from "express";
import authRouter from "./routes/auth";
import { verify } from "jsonwebtoken";

const app = express();

app.use((_req, res, next) => {
	res.header("Access-Control-Allow-Origin", "http://localhost:5173");
	res.header("Access-Control-Allow-Credentials", "true");
	res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
	res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
	if (_req.method === "OPTIONS") return res.sendStatus(200);
	next();
});
app.use(express.json());
app.use(cookieParser());


app.use("/api/v1/auth", authRouter);
app.get('/api/v1/', (req: Request, res: Response) => {
	try {
		const token = req.headers.authorization?.split(' ')[1];
	
		if(!token) return res.status(401).json({ message: 'unauthorized' });
	
		const decoded = verify(token || '', process.env.JWT_ACCESS_SECRET || '');
	
		if(decoded)
	
		res.json({ num: Math.random() * 100, token});
	} catch (err) {
		res.status(401).json({ message: 'unauthorized' });
	}
})

export default app;
