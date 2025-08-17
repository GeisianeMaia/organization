import { CurrentUser } from "@/auth/current-user-decorator.js";
import { JwtAuthGuard } from "@/auth/jwt-auth.guard.js";
import type { UserPayload } from "@/auth/jwt.strategy.js";
import { PrismaService } from "@/prisma/prisma.service.js";
import { Controller, Delete, HttpCode, Param, UseGuards } from "@nestjs/common";

@Controller("/tasks/:id")
@UseGuards(JwtAuthGuard)
export class DeleteTaskController {
  constructor(private prisma: PrismaService) {}

  @Delete()
  @HttpCode(204)
  async handle(@CurrentUser() user: UserPayload, @Param("id") taskId: string) {
    const userId = user.sub;

    await this.prisma.task.delete({
      where: {
        id: taskId,
        userId: userId,
      },
    });
  }
}
