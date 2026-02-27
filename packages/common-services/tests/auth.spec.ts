import { describe, expect, test } from "bun:test";
import supertest from "supertest";
import app from "../src/app";

describe("login", () => {
	test("should return 401 response code on invalid request body", async () => {
		const response = await supertest(app).post("/api/v1/auth/signup").send({});
		const response2 = await supertest(app).post("/api/v1/auth/signup").send({ email: "almostvalid.com", password: "password@123", username: "admin" });

		expect(response.status).toBe(401);
		expect(response2.status).toBe(401);
	});

	test("should return 201 response code on valid request body", async () => {
		const timestamp = Date.now();
		const response = await supertest(app)
			.post("/api/v1/auth/signup")
			.send({
				email: `test${timestamp}@test.com`,
				password: "password@123",
				username: `admin ${timestamp}`,
			});

		expect(response.status).toBe(201);
		expect(response.body.data).toHaveProperty("user");
		expect(response.header).toHaveProperty("set-cookie");
	});

	test("should return 409 response if user already exists", async () => {
		const timestamp = Date.now();
		await supertest(app)
			.post("/api/v1/auth/signup")
			.send({
				email: `test${timestamp}@test.com`,
				password: "password@123",
				username: `admin ${timestamp}`,
			});

		const response = await supertest(app)
			.post("/api/v1/auth/signup")
			.send({
				email: `test${timestamp}@test.com`,
				password: "password@123",
				username: `admin ${timestamp}`,
			});

		expect(response.status).toBe(409);
		expect(response.body.message).toBe("user already exists");
	});
});
