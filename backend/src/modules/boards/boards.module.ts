import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Board } from "./entities/board.entity";
import { WorkspacesModule } from "../workspaces/workspaces.module";
import { BoardsService } from "./boards.service";
import { BoardsController } from "./boards.controller";

@Module({
  imports: [TypeOrmModule.forFeature([Board]), WorkspacesModule],
  controllers: [BoardsController],
  providers: [BoardsService],
  exports: [BoardsService],
})
export class BoardsModule {}
