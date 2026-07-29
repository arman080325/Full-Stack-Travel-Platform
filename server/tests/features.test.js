import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../src/app.js";
import { connectDB } from "../src/config/db.js";

let mongod, app;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());
  app = createApp();
});
afterAll(async () => { await mongoose.disconnect(); if (mongod) await mongod.stop(); });
afterEach(async () => {
  const { collections } = mongoose.connection;
  for (const k of Object.keys(collections)) await collections[k].deleteMany({});
});

async function authedAgent() {
  const agent = request.agent(app);
  await agent.post("/api/auth/register").send({ name: "T", email: "t@t.com", password: "password123" });
  return agent;
}

describe("Trips", () => {
  test("full CRUD lifecycle for a logged-in user", async () => {
    const agent = await authedAgent();

    let res = await agent.get("/api/trips");
    expect(res.status).toBe(200);
    expect(res.body.trips).toHaveLength(0);

    res = await agent.post("/api/trips").send({ destination: "Kyoto", country: "Japan", notes: "temples" });
    expect(res.status).toBe(201);
    const id = res.body.trip.id;
    expect(res.body.trip.destination).toBe("Kyoto");

    res = await agent.get("/api/trips");
    expect(res.body.trips).toHaveLength(1);

    res = await agent.delete("/api/trips/" + id);
    expect(res.status).toBe(204);

    res = await agent.get("/api/trips");
    expect(res.body.trips).toHaveLength(0);
  });

  test("a user cannot delete another user's trip", async () => {
    const a = await authedAgent();
    const created = await a.post("/api/trips").send({ destination: "Rome" });
    const id = created.body.trip.id;

    const b = request.agent(app);
    await b.post("/api/auth/register").send({ name: "B", email: "b@b.com", password: "password123" });
    const res = await b.delete("/api/trips/" + id);
    expect(res.status).toBe(404); // scoped to owner — not visible to others
  });

  test("rejects a trip with no destination", async () => {
    const agent = await authedAgent();
    const res = await agent.post("/api/trips").send({ notes: "no dest" });
    expect(res.status).toBe(400);
  });
});

describe("Contact", () => {
  test("stores a valid message", async () => {
    const res = await request(app).post("/api/contact")
      .send({ name: "Jane", email: "jane@x.com", message: "Hello there!" });
    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
  });
});
