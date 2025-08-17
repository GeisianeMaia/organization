import { AppModule } from "@/app.module.js";
import { PrismaService } from "@/prisma/prisma.service.js";
import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { readFileSync } from "fs";
import * as jwt from "jsonwebtoken";
import request from "supertest";

const privateKey = readFileSync("private.key", "utf8");

describe("Edit task (E2E)", () => {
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

  test("[PUT] /tasks/:id", async () => {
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
        title: "Task to Edit",
        description: "Initial description",
        status: "PENDING",
        dueDate: new Date("2025-08-20T18:00:00.000Z"),
        categoryId: category.id,
        imageUrl: "https://example.com/image.png",
        priority: "LOW",
        userId: user.id,
      },
    });

    const response = await request(app.getHttpServer())
      .put(`/tasks/${task.id}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        title: "Task Edited",
        description: "Updated description",
        status: "IN_PROGRESS",
        due_date: "2025-08-21T12:00:00.000Z",
        category_id: category.id,
        image_url: "https://example.com/updated-image.png",
        priority: "HIGH",
      });

    expect(response.statusCode).toBe(204);

    const updatedTask = await prisma.task.findUnique({
      where: { id: task.id },
    });

    expect(updatedTask).toBeTruthy();
    expect(updatedTask?.title).toBe("Task Edited");
    expect(updatedTask?.description).toBe("Updated description");
    expect(updatedTask?.status).toBe("IN_PROGRESS");
    expect(updatedTask?.priority).toBe("HIGH");
    expect(updatedTask?.imageUrl).toBe("https://example.com/updated-image.png");
    expect(updatedTask?.dueDate?.toISOString()).toBe(
      "2025-08-21T12:00:00.000Z"
    );
  });
});
