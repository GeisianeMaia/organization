import { JwtAuthGuard } from "@/auth/jwt-auth.guard.js";
import { ZodValidationPipe } from "@/pipes/zod-validation-pipe.js";
import { PrismaService } from "@/prisma/prisma.service.js";
import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { Prisma, Status } from "@prisma/client";
import z from "zod";

const pageQueryParamSchema = z
  .string()
  .optional()
  .default("1")
  .transform(Number)
  .pipe(z.number().min(1));

const queryValidationPipe = new ZodValidationPipe(pageQueryParamSchema);

type PageQueryParamSchema = z.infer<typeof pageQueryParamSchema>;

@Controller("/tasks")
@UseGuards(JwtAuthGuard)
export class FetchTaskController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async handle(
    @Query("page", queryValidationPipe) page: PageQueryParamSchema,
    @Query("title") title?: string,
    @Query("date") date?: string,
    @Query("status") status?: string
  ) {
    const perPage = 20;

    const where: Prisma.TaskWhereInput = {};

    if (title) {
      where.title = {
        contains: title,
        mode: "insensitive",
      };
    }

    if (date) {
      const parsedDate = new Date(date);
      if (!isNaN(parsedDate.getTime())) {
        where.createdAt = {
          gte: new Date(parsedDate.setHours(0, 0, 0, 0)),
          lte: new Date(parsedDate.setHours(23, 59, 59, 999)),
        };
      }
    }

    if (status) {
      where: {
        status: Status.PENDING;
      }
    }

    const tasks = await this.prisma.task.findMany({
      where,
      take: perPage,
      skip: (page - 1) * perPage,
      orderBy: {
        createdAt: "desc",
      },
    });

    return tasks;
  }
}
