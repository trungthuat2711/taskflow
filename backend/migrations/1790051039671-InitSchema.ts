import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1790051039671 implements MigrationInterface {
    name = 'InitSchema1790051039671'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" ADD "updatedAt" TIMESTAMP NOT NULL DEFAULT now()`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "updatedAt"`);
    }

}
