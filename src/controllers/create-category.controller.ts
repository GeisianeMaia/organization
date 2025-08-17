import { PrismaService } from "@/prisma/prisma.service.js";
import {
  Body,
  ConflictException,
  Controller,
  HttpCode,
  Post,
  UsePipes,
} from "@nestjs/common";
import { z } from "zod";
import { ZodValidationPipe } from "../pipes/zod-validation-pipe.js";

const createCategoryBodySchema = z.object({
  name: z.string(),
  image_url: z.string().optional(),
});

type CreateCategoryBodySchema = z.infer<typeof createCategoryBodySchema>;

@Controller("/categories")
export class CreateCategoryController {
  constructor(private prisma: PrismaService) {}

  @Post()
  @HttpCode(201)
  @UsePipes(new ZodValidationPipe(createCategoryBodySchema))
  async handle(@Body() body: CreateCategoryBodySchema) {
    const { name, image_url } = body;

    const categoryExists = await this.prisma.category.findUnique({
      where: { id: name },
    });

    if (categoryExists) {
      throw new ConflictException("Category with same name already exists.");
    }

    const category = await this.prisma.category.create({
      data: {
        name,
        imageUrl: image_url || null,
      },
    });

    return { message: "Category created successfully", category };
  }
}
