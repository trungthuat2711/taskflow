import { MigrationInterface, QueryRunner } from "typeorm";

export class AddImageToProduct1790581176107 implements MigrationInterface {
    name = 'AddImageToProduct1790581176107'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" ADD "imageUrl" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "products" ADD "imagePublicId" character varying(255)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "imagePublicId"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "imageUrl"`);
    }

}
