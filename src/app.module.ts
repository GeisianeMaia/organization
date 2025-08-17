import { PrismaService } from "@/prisma/prisma.service.js";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "./auth/auth.module.js";
import { AuthenticateController } from "./controllers/authenticate.controller.js";
import { CreateAccountController } from "./controllers/create-account.controller.js";
import { CreateCategoryController } from "./controllers/create-category.controller.js";
import { CreateTaskController } from "./controllers/create-task.controller.js";
import { EditTaskController } from "./controllers/edit-task.controller.js";
import { FetchTaskController } from "./controllers/fetch-task.controller.js";
import { envSchema } from "./env.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      validate: (env) => envSchema.parse(env),
      isGlobal: true,
    }),
    AuthModule,
  ],
  controllers: [
    CreateAccountController,
    AuthenticateController,
    CreateTaskController,
    CreateCategoryController,
    FetchTaskController,
    EditTaskController,
  ],
  providers: [PrismaService],
})
export class AppModule {}
