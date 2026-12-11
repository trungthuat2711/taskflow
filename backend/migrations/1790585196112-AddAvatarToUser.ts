import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAvatarToUser1790585196112 implements MigrationInterface {
    name = 'AddAvatarToUser1790585196112'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "avatarUrl" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "users" ADD "avatarPublicId" character varying(255)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "avatarPublicId"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "avatarUrl"`);
    }

}
