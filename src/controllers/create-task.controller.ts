import { CurrentUser } from "@/auth/current-user-decorator.js";
import { JwtAuthGuard } from "@/auth/jwt-auth.guard.js";
import type { UserPayload } from "@/auth/jwt.strategy.js";
import { PrismaService } from "@/prisma/prisma.service.js";
import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { Status } from "@prisma/client";
import z from "zod";
import { ZodValidationPipe } from "../pipes/zod-validation-pipe.js";

const createTaskBodySchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  status: z
    .enum(["PENDING", "IN_PROGRESS", "DONE"])
    .optional()
    .default("PENDING"),
  due_date: z.string().optional(),
  category_id: z.string(),
  image_url: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
});

type CreateTaskBodySchema = z.infer<typeof createTaskBodySchema>;
@Controller("/tasks")
@UseGuards(JwtAuthGuard)
export class CreateTaskController {
  constructor(private prisma: PrismaService) {}

  @Post()
  async handle(
    @Body(new ZodValidationPipe(createTaskBodySchema))
    body: CreateTaskBodySchema,
    @CurrentUser() user: UserPayload
  ) {
    const {
      title,
      description,
      status: statusStr,
      due_date,
      category_id,
      image_url,
      priority,
    } = body;
    const userId = user.sub;

    await this.prisma.task.create({
      data: {
        title,
        description,
        status: statusStr
          ? Status[statusStr as keyof typeof Status]
          : Status.PENDING,
        dueDate: due_date ? new Date(due_date) : null,
        categoryId: category_id,
        imageUrl: image_url,
        priority,
        userId,
      },
    });
  }
}
