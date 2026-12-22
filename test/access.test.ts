import type { INestApplication } from '@nestjs/common'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ADMIN_EMAIL, PASSWORD, SUPERADMIN_EMAIL } from './constants'
import { createApp, createClient, createUser, findRole, login, register, uniqueEmail, type Session } from './helpers'

let app: INestApplication
let superadmin: Session
let admin: Session
let member: Session

beforeAll(async () => {
  app = await createApp()
  superadmin = await login(app, SUPERADMIN_EMAIL)
  admin = await login(app, ADMIN_EMAIL)
  member = await register(app)
})
afterAll(() => app.close())

describe('sesión', () => {
  it('crea las cuentas nuevas sin permisos de administrador', async () => {
    expect(member.user).toMatchObject({ role: 'usuario', isAdmin: false })
    expect(await member.get('/auth/me')).toMatchObject({ role: 'usuario', isAdmin: false })
  })

  it('rechaza una contraseña incorrecta', async () => {
    await createClient(app).post('/auth/login', { email: ADMIN_EMAIL, password: 'otra-clave' }, 401)
  })

  it('no acepta pedir permisos al registrarse', async () => {
    const person = {
      name: 'Persona',
      lastName: 'Prueba',
      email: uniqueEmail(),
      phone: '1155555555',
      password: PASSWORD
    }

    await createClient(app).post('/auth/register', { ...person, isAdmin: true }, 400)
  })

  it.each(['/auth/me', '/users', '/users/1', '/users/all', '/role'])('pide iniciar sesión en %s', async path => {
    await createClient(app).get(path, 401)
  })
})

describe('usuarios', () => {
  it('no deja que una cuenta común cree, edite ni elimine usuarios', async () => {
    const { id } = await createUser(admin, 'usuario')

    await member.post('/users', { name: 'Otra', lastName: 'Persona', email: uniqueEmail(), password: PASSWORD }, 400)
    await member.get(`/users/${id}`, 404)
    await member.put(`/users/${id}`, { name: 'Cambio' }, 403)
    await member.remove(`/users/${id}`, 403)
  })

  it('limita a cada administrador a los usuarios que creó', async () => {
    const own = await createUser(admin, 'usuario')
    const foreign = await createUser(superadmin, 'usuario')

    expect(await admin.put(`/users/${own.id}`, { name: 'Cambio' })).toMatchObject({ name: 'Cambio' })
    await admin.put(`/users/${foreign.id}`, { name: 'Cambio' }, 400)
    await admin.remove(`/users/${foreign.id}`, 400)
    await superadmin.remove(`/users/${own.id}`)
  })

  it('quitar el rol de administrador también quita sus permisos', async () => {
    const { id } = await createUser(superadmin, 'admin')

    expect(await superadmin.put(`/users/${id}`, { roleId: null })).toMatchObject({ roleId: null, isAdmin: false })
  })

  it('no devuelve la contraseña', async () => {
    expect(await createUser(admin, 'usuario')).not.toHaveProperty('password')
  })
})

describe('roles', () => {
  it('reserva los nombres de los roles del sistema', async () => {
    await admin.post('/users/roles/create', { name: 'Falso', slug: 'superadmin' }, 400)
  })

  it('no deja que un administrador asigne el rol de superadministrador', async () => {
    const { id } = await createUser(admin, 'usuario')
    const roleId = await findRole(superadmin, 'superadmin')

    await admin.put(`/users/${id}`, { roleId }, 400)
  })

  it('permite crear, editar y eliminar roles propios', async () => {
    const { id } = await admin.post('/users/roles/create', { name: 'Ventas', slug: 'ventas' })

    expect(await admin.put(`/users/roles/${id}`, { name: 'Equipo' })).toMatchObject({ name: 'Equipo', slug: 'ventas' })
    await admin.remove(`/users/roles/${id}`)
    expect(await admin.get('/users/roles/my-roles')).toEqual([])
  })

  it('reserva los roles del sistema al superadministrador', async () => {
    await admin.post('/role', { name: 'Soporte', slug: 'soporte' }, 403)
    const { id } = await superadmin.post('/role', { name: 'Soporte', slug: 'soporte' })
    await superadmin.remove(`/role/${id}`)
  })
})
