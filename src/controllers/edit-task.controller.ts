import { CurrentUser } from "@/auth/current-user-decorator.js";
import { JwtAuthGuard } from "@/auth/jwt-auth.guard.js";
import type { UserPayload } from "@/auth/jwt.strategy.js";
import { PrismaService } from "@/prisma/prisma.service.js";
import {
  Body,
  Controller,
  HttpCode,
  Param,
  Put,
  UseGuards,
} from "@nestjs/common";
import { Status } from "@prisma/client";
import z from "zod";
import { ZodValidationPipe } from "../pipes/zod-validation-pipe.js";

const editTaskBodySchema = z.object({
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

type EditTaskBodySchema = z.infer<typeof editTaskBodySchema>;
@Controller("/tasks/:id")
@UseGuards(JwtAuthGuard)
export class EditTaskController {
  constructor(private prisma: PrismaService) {}

  @Put()
  @HttpCode(204)
  async handle(
    @Body(new ZodValidationPipe(editTaskBodySchema))
    body: EditTaskBodySchema,
    @CurrentUser() user: UserPayload,
    @Param("id") taskId: string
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

    const data: any = {
      title,
      description,
      categoryId: category_id,
      imageUrl: image_url,
      priority,
    };

    if (due_date) data.dueDate = new Date(due_date);
    if (statusStr) data.status = Status[statusStr as keyof typeof Status];

    await this.prisma.task.update({
      where: { id: taskId },
      data,
    });
  }
}
