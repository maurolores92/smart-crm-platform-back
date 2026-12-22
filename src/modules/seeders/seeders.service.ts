import { Injectable } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { Role } from '../role/role.model';
import { Users } from '../users/users.model';

@Injectable()
export class SeedService {
  constructor(
    private sequelize: Sequelize,
  ) { }

  async seedRoles() {
    const transaction = await this.sequelize.transaction();
    try {
      const roles: any[] = [
        { name: 'Super Admin', slug: 'superadmin', color: '#F44336', userId: null },
        { name: 'Admin', slug: 'admin', color: '#4CAF50', userId: null },
        { name: 'Usuario', slug: 'usuario', color: '#2196F3', userId: null },
      ];

      for (const role of roles) {
        await Role.findOrCreate({
          where: { slug: role.slug, userId: null },
          defaults: role,
          transaction
        });
      }

      await transaction.commit();
      return {
        message: 'Roles created successfully',
        count: roles.length
      };
    } catch (error) {
      await transaction.rollback();
      console.error('Error creating roles:', error);
      throw new Error('Error creating roles: ' + error.message);
    }
  }

  async seedUsers() {
    const transaction = await this.sequelize.transaction();
    try {
      const users: any[] = [
        {
          name: 'Super',
          lastName: 'Admin',
          email: 'superadmin@codewithmauricio.tech',
          phone: '+1234567890',
          passwordEnv: 'SEED_SUPERADMIN_PASSWORD',
          roleSlug: 'superadmin',
          isAdmin: true
        },
        {
          name: 'Usuario',
          lastName: 'Prueba',
          email: 'usuario@codewithmauricio.tech',
          phone: '+9876543210',
          passwordEnv: 'SEED_ADMIN_PASSWORD',
          roleSlug: 'admin',
          isAdmin: true
        },
      ];

      let count = 0;
      for (const user of users) {
        const { roleSlug, passwordEnv, isAdmin, ...rest } = user;
        const password = process.env[passwordEnv]?.trim();

        if (!password) {
          console.warn(`${rest.email} no se crea: falta ${passwordEnv}`);
          continue;
        }

        rest.password = await Users.hashPassword(password);

        const roleRecord = await Role.findOne({
          where: { slug: roleSlug, userId: null },
          attributes: ['id'],
          transaction
        });

        if (roleRecord) {
          await Users.findOrCreate({
            where: { email: rest.email },
            defaults: {
              ...rest,
              roleId: roleRecord.id,
              isAdmin: isAdmin,
              createdByAdminId: null,
              isActive: true,
              isVerified: false
            },
            transaction
          });
          count++;
        } else {
          console.warn(`Role with slug '${roleSlug}' not found for user ${user.email}`);
        }
      }

      await transaction.commit();
      return {
        message: 'Users created successfully',
        count
      };
    } catch (error) {
      await transaction.rollback();
      console.error('Error creating users:', error);
      throw new Error('Error creating users: ' + error.message);
    }
  }

  async seedAll() {
    try {
      const rolesResult = await this.seedRoles();
      const usersResult = await this.seedUsers();

      return {
        message: 'All seeds executed successfully',
        results: {
          roles: rolesResult,
          users: usersResult
        }
      };
    } catch (error) {
      console.error('Error during complete seed process:', error);
      throw error;
    }
  }

  async seed() {
    return await this.seedAll();
  }
}