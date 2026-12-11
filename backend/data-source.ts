import { User } from 'src/modules/users/entities/user.entity';
import { Category } from './src/modules/categories/entities/category.entity';
import { Product } from './src/modules/products/entities/product.entity';
import { Tag } from './src/modules/tags/entities/tag.entity';
import { Role } from './src/modules/rbac/entities/role.entity';
import { Permission } from './src/modules/rbac/entities/permission.entity';
import { Workspace } from 'src/modules/workspaces/entities/workspace.entity';
import { DataSource } from 'typeorm';
import 'dotenv/config';
import { Board } from 'src/modules/boards/entities/board.entity';
import { BoardList } from 'src/modules/lists/entities/list.entity';
import { Card } from 'src/modules/cards/entities/card.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [
    Product,
    Category,
    Tag,
    User,
    Role,
    Permission,
    Workspace,
    Board,
    BoardList,
    Card,
  ],
  migrations: ['migrations/*.ts'],
  synchronize: false,
});
