import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { In, Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { Permission } from './entities/permission.entity';
import { User } from '../users/entities/user.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import {
  ALL_PERMISSION_CODES,
  PERMISSIONS_CACHE_TTL_MS,
  SYSTEM_ROLES,
  permissionsCacheKey,
} from './rbac.constants';

@Injectable()
export class RbacService implements OnApplicationBootstrap {
  private readonly logger = new Logger(RbacService.name);

  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.permissionRepository.query(
      `INSERT INTO "permissions" ("code")
       SELECT unnest($1::text[])
       ON CONFLICT ("code") DO NOTHING`,
      [ALL_PERMISSION_CODES],
    );

    await this.roleRepository.query(
      `INSERT INTO "role_permissions" ("role_id", "permission_id")
       SELECT r."id", p."id" FROM "roles" r CROSS JOIN "permissions" p
       WHERE r."name" = $1
       ON CONFLICT DO NOTHING`,
      [SYSTEM_ROLES.ADMIN],
    );

    try {
      const admin = await this.getRoleByName(SYSTEM_ROLES.ADMIN);
      if (admin) {
        await this.invalidateRoleCache(admin.id);
      }
    } catch (error) {
      this.logger.warn(
        `Không xoá được cache quyền admin: ${this.getErrorMessage(error)}`,
      );
    }

    this.logger.log(`Đã đồng bộ ${ALL_PERMISSION_CODES.length} permission`);
  }

  async getPermissionsByRoleId(roleId: number): Promise<string[]> {
    const key = permissionsCacheKey(roleId);

    try {
      const cached = await this.cacheManager.get<string[]>(key);
      if (cached !== undefined && cached !== null) {
        return cached;
      }
    } catch (error) {
      this.logger.warn(
        `Đọc cache quyền lỗi, chuyển sang DB: ${this.getErrorMessage(error)}`,
      );
    }

    const role = await this.roleRepository.findOne({
      where: { id: roleId },
      relations: { permissions: true },
    });
    const codes = role ? role.permissions.map((p) => p.code) : [];

    try {
      await this.cacheManager.set(key, codes, PERMISSIONS_CACHE_TTL_MS);
    } catch (error) {
      this.logger.warn(`Ghi cache quyền lỗi: ${this.getErrorMessage(error)}`);
    }
    return codes;
  }

  async invalidateRoleCache(roleId: number): Promise<void> {
    await this.cacheManager.del(permissionsCacheKey(roleId));
  }

  async assertCanGrant(
    actorRoleId: number,
    codesToGrant: string[],
  ): Promise<void> {
    const actorPermissions = new Set(
      await this.getPermissionsByRoleId(actorRoleId),
    );
    const hasAll = codesToGrant.every((code) => actorPermissions.has(code));
    if (!hasAll) {
      throw new ForbiddenException(
        'Bạn không thể cấp quyền mà bản thân không có',
      );
    }
  }

  listPermissions(): Promise<Permission[]> {
    return this.permissionRepository.find({ order: { code: 'ASC' } });
  }

  listRoles(): Promise<Role[]> {
    return this.roleRepository.find({
      relations: { permissions: true },
      order: { id: 'ASC' },
    });
  }

  getRoleByName(name: string): Promise<Role | null> {
    return this.roleRepository.findOneBy({ name });
  }

  async getRoleByNameOrFail(name: string): Promise<Role> {
    const role = await this.getRoleByName(name);
    if (!role) {
      throw new NotFoundException(`Không tìm thấy vai trò "${name}"`);
    }
    return role;
  }

  async getRoleOrFail(id: number): Promise<Role> {
    const role = await this.roleRepository.findOneBy({ id });
    if (!role) {
      throw new NotFoundException(`Không tìm thấy vai trò id = ${id}`);
    }
    return role;
  }

  async createRole(dto: CreateRoleDto, actorRoleId: number): Promise<Role> {
    if (await this.getRoleByName(dto.name)) {
      throw new ConflictException(`Vai trò "${dto.name}" đã tồn tại`);
    }
    await this.assertCanGrant(actorRoleId, dto.permissionCodes);

    const permissions = await this.findPermissionsByCodes(dto.permissionCodes);
    const role = this.roleRepository.create({
      name: dto.name,
      description: dto.description ?? null,
      isSystem: false,
      permissions,
    });
    return this.roleRepository.save(role);
  }

  async setRolePermissions(
    roleId: number,
    codes: string[],
    actorRoleId: number,
  ): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id: roleId },
      relations: { permissions: true },
    });
    if (!role) {
      throw new NotFoundException(`Không tìm thấy vai trò id = ${roleId}`);
    }
    if (role.name === SYSTEM_ROLES.ADMIN) {
      throw new BadRequestException('Không thể sửa quyền của vai trò admin');
    }
    await this.assertCanGrant(actorRoleId, codes);

    role.permissions = await this.findPermissionsByCodes(codes);
    const saved = await this.roleRepository.save(role);
    await this.invalidateRoleCache(roleId);
    return saved;
  }

  async deleteRole(roleId: number): Promise<void> {
    const role = await this.getRoleOrFail(roleId);
    if (role.isSystem) {
      throw new BadRequestException('Không thể xoá vai trò hệ thống');
    }
    const userCount = await this.userRepository.count({ where: { roleId } });
    if (userCount > 0) {
      throw new ConflictException(
        `Không thể xoá: còn ${userCount} người dùng đang giữ vai trò này`,
      );
    }
    await this.roleRepository.remove(role);
    await this.invalidateRoleCache(roleId);
  }

  private async findPermissionsByCodes(codes: string[]): Promise<Permission[]> {
    const unique = [...new Set(codes)];
    if (unique.length === 0) {
      return [];
    }
    const permissions = await this.permissionRepository.find({
      where: { code: In(unique) },
    });
    if (permissions.length !== unique.length) {
      throw new BadRequestException(
        'Có permission không tồn tại trong hệ thống',
      );
    }
    return permissions;
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
