import { AppModule } from "@/app.module.js";
import { PrismaService } from "@/prisma/prisma.service.js";
import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { readFileSync } from "fs";
import * as jwt from "jsonwebtoken";
import request from "supertest";

const privateKey = readFileSync("private.key", "utf8");

describe("Fetch task (E2E)", () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    prisma = moduleRef.get(PrismaService);
    await app.init();
  });

  afterAll(async () => {
    await prisma.task.deleteMany();
    await prisma.user.deleteMany();
    await prisma.category.deleteMany();
    await app.close();
  });

  test("[GET] /tasks", async () => {
    const user = await prisma.user.create({
      data: {
        name: "Jane Doe",
        email: "janeDoe@test.com",
        password: "9753654",
      },
    });

    const accessToken = jwt.sign({ sub: user.id }, privateKey, {
      algorithm: "RS256",
    });

    const category = await prisma.category.create({
      data: {
        name: "General",
        imageUrl: null,
      },
    });

    await prisma.task.createMany({
      data: [
        {
          title: "New Task",
          description: "description task",
          status: "PENDING",
          dueDate: new Date(),
          categoryId: category.id,
          imageUrl: "https://example.com/imagem-tarefa.png",
          priority: "HIGH",
          userId: user.id,
        },
        {
          title: "New Task 2",
          description: "description task",
          status: "PENDING",
          dueDate: new Date(),
          categoryId: category.id,
          imageUrl: "https://example.com/imagem-tarefa.png",
          priority: "HIGH",
          userId: user.id,
        },
      ],
    });

    const response = await request(app.getHttpServer())
      .get("/tasks")
      .query({ title: "New Task" })
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);

    expect(response.body).toEqual([
      expect.objectContaining({ title: "New Task" }),
      expect.objectContaining({ title: "New Task 2" }),
    ]);
  });
});
