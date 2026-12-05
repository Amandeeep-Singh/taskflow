import request from "supertest";
import app from "../src/app.js";

describe("TaskFlow API", () => {
  it("responds on the home route", async () => {
    const res = await request(app).get("/");
    expect(res.statusCode).toBe(200);
  });

  it("rejects registration with missing fields", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "a@b.com" });
    expect(res.statusCode).toBe(400);
  });

  it("rejects an invalid email", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "not-an-email", password: "123456" });
    expect(res.statusCode).toBe(400);
  });

  it("blocks boards without a token", async () => {
    const res = await request(app).get("/api/boards");
    expect(res.statusCode).toBe(401);
  });

  it("returns 404 for unknown routes", async () => {
    const res = await request(app).get("/nothing-here");
    expect(res.statusCode).toBe(404);
  });
});