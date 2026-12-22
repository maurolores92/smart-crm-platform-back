import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { RoleService } from './role.service';
import { Auth } from '../auth/decorators/auth.decorator';
import { ValidRoles } from '../auth/interfaces/valid-roles';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Controller('role')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  @Auth(ValidRoles.superadmin)
  create(@Body() createRoleDto: CreateRoleDto) {
    return this.roleService.create(createRoleDto);
  }

  @Get()
  @Auth(ValidRoles.admin, ValidRoles.superadmin)
  findAll(@Query('includeSuperAdmin') includeSuperAdmin?: string) {
    if (includeSuperAdmin === 'true') {
      return this.roleService.findEditableRoles();
    }
    return this.roleService.findAll();
  }

  @Get(':id')
  @Auth(ValidRoles.admin, ValidRoles.superadmin)
  findOne(@Param('id') id: string) {
    return this.roleService.findOne(+id);
  }

  @Patch(':id')
  @Auth(ValidRoles.superadmin)
  update(@Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto) {
    return this.roleService.update(+id, updateRoleDto);
  }

  @Delete(':id')
  @Auth(ValidRoles.superadmin)
  remove(@Param('id') id: string) {
    return this.roleService.delete(+id);
  }
}
