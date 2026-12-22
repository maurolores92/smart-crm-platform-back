import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { SeedService } from './seeders.service';
import { Users } from '../users/users.model';
import { Role } from '../role/role.model';

@Module({
  imports: [SequelizeModule.forFeature([Users, Role])],
  providers: [SeedService],
  exports: [SeedService]
})
export class SeedModule {}