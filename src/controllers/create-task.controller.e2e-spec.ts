import { AppModule } from "@/app.module.js";
import { PrismaService } from "@/prisma/prisma.service.js";
import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { readFileSync } from "fs";
import * as jwt from "jsonwebtoken";
import request from "supertest";

const privateKey = readFileSync("private.key", "utf8");

describe("Create task (E2E)", () => {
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

  test("[POST] /tasks", async () => {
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

    const response = await request(app.getHttpServer())
      .post("/tasks")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        title: "New Task",
        description: "description task",
        status: "PENDING",
        due_date: "2025-08-20T18:00:00.000Z",
        category_id: category.id,
        image_url: "https://example.com/imagem-tarefa.png",
        priority: "HIGH",
      });

    expect(response.statusCode).toBe(201);

    const taskOnDatabase = await prisma.task.findFirst({
      where: { title: "New Task" },
    });

    expect(taskOnDatabase).toBeTruthy();
  });
});
