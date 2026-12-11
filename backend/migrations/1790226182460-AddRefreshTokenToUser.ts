import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRefreshTokenToUser1790226182460 implements MigrationInterface {
    name = 'AddRefreshTokenToUser1790226182460'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "currentHashedRefreshToken" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "currentHashedRefreshToken"`);
    }

}
