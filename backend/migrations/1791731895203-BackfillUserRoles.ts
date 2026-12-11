import { MigrationInterface, QueryRunner } from 'typeorm';

export class BackfillUserRoles1791731895203 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
    INSERT INTO "roles" ("name", "description", "isSystem")
    VALUES ('user', 'Người dùng thông thường', true),
           ('admin', 'Quản trị viên (toàn quyền)', true)
    ON CONFLICT ("name") DO NOTHING
  `);

    await queryRunner.query(`
    UPDATE "users" SET "role_id" = r."id"
    FROM "roles" r
    WHERE r."name" = "users"."role"::text
  `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`UPDATE "users" SET "role_id" = NULL`);
    await queryRunner.query(
      `DELETE FROM "roles" WHERE "name" IN ('user', 'admin')`,
    );
  }
}
