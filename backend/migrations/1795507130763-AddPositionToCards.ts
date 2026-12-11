import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPositionToCards1795507130763 implements MigrationInterface {
    name = 'AddPositionToCards1795507130763'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "cards" ADD "position" double precision NOT NULL DEFAULT '0'`);
        await queryRunner.query(`UPDATE "cards" SET "position" = "id" * 65536`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "cards" DROP COLUMN "position"`);
    }

}
