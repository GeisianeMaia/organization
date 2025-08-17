import { AppModule } from "@/app.module.js";
import { PrismaService } from "@/prisma/prisma.service.js";
import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";

describe("CreateCategoryController (E2E)", () => {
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
    await prisma.category.deleteMany();
    await app.close();
  });

  test("[POST] /categories", async () => {
    const response = await request(app.getHttpServer())
      .post("/categories")
      .send({ name: "Test Category" });

    expect(response.statusCode).toBe(201);
    expect(response.body.category).toHaveProperty("id");
    expect(response.body.category.name).toBe("Test Category");
  });
});
