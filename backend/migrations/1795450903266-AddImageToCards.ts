import { MigrationInterface, QueryRunner } from "typeorm";

export class AddImageToCards1795450903266 implements MigrationInterface {
    name = 'AddImageToCards1795450903266'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "cards" ADD "imageUrl" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "cards" ADD "imagePublicId" character varying(255)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "cards" DROP COLUMN "imagePublicId"`);
        await queryRunner.query(`ALTER TABLE "cards" DROP COLUMN "imageUrl"`);
    }

}
