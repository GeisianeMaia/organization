import { AppModule } from "@/app.module.js";
import { PrismaService } from "@/prisma/prisma.service.js";
import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { readFileSync } from "fs";
import * as jwt from "jsonwebtoken";
import request from "supertest";

const privateKey = readFileSync("private.key", "utf8");

describe("Delete task (E2E)", () => {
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

  test("[DELETE] /tasks/:id", async () => {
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

    const task = await prisma.task.create({
      data: {
        title: "Task to delete",
        description: "Will be deleted",
        status: "PENDING",
        dueDate: new Date("2025-08-20T18:00:00.000Z"),
        categoryId: category.id,
        imageUrl: "https://example.com/image.png",
        priority: "HIGH",
        userId: user.id,
      },
    });

    const response = await request(app.getHttpServer())
      .delete(`/tasks/${task.id}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send();

    expect(response.statusCode).toBe(204);

    const deletedTask = await prisma.task.findUnique({
      where: { id: task.id },
    });

    expect(deletedTask).toBeNull();
  });
});
