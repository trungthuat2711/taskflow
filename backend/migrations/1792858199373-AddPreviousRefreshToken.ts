import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPreviousRefreshToken1792858199373 implements MigrationInterface {
    name = 'AddPreviousRefreshToken1792858199373'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "previousRefreshTokenHash" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "previousRefreshRotatedAt" TIMESTAMP WITH TIME ZONE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "previousRefreshRotatedAt"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "previousRefreshTokenHash"`);
    }

}
