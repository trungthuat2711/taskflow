import * as bcrypt from 'bcrypt';
import { User } from 'src/modules/users/entities/user.entity';
import { Role } from './src/modules/rbac/entities/role.entity';
import { SYSTEM_ROLES } from './src/modules/rbac/rbac.constants';
import { AppDataSource } from './data-source';

async function seed() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!email || !password || password.length < 12) {
    throw new Error(
      'Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (at least 12 characters) in .env',
    );
  }

  await AppDataSource.initialize();
  try {
    const userRepo = AppDataSource.getRepository(User);
    const roleRepo = AppDataSource.getRepository(Role);
    const adminRole = await roleRepo.findOneByOrFail({
      name: SYSTEM_ROLES.ADMIN,
    });

    await userRepo.save({
      email,
      password: bcrypt.hashSync(password, 10),
      name: 'Super Admin',
      roleId: adminRole.id,
      isEmailVerified: true,
    });
  } finally {
    await AppDataSource.destroy();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
