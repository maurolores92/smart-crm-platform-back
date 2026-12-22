import type { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { configureApp } from '../src/configure-app'
import { AppModule } from '../src/modules/app.module'
import { PASSWORD } from './constants'

export type Body = Record<string, any>
type Method = 'get' | 'post' | 'put' | 'patch' | 'delete'

let sequence = 0
export const uniqueEmail = () => `persona-${process.pid}-${++sequence}@prueba.test`

export const createApp = async () => {
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile()
  const app = module.createNestApplication({ logger: ['fatal'] })
  configureApp(app)
  await app.listen(0)

  return app
}

/** Cliente de la API. Falla si la respuesta no tiene el estado esperado. */
export const createClient = (app: INestApplication, token?: string) => {
  const send = async (method: Method, path: string, body: Body | undefined, status: number) => {
    const call = request(app.getHttpServer())[method](`/api${path}`)
    if (token) void call.set('Authorization', `Bearer ${token}`)
    const response = await call.send(body)
    if (response.status !== status) {
      throw new Error(`${method} ${path}: ${response.status} en lugar de ${status} — ${response.text}`)
    }

    return response.body as Body
  }

  return {
    get: (path: string, status = 200) => send('get', path, undefined, status),
    post: (path: string, body: Body, status = 201) => send('post', path, body, status),
    put: (path: string, body: Body, status = 200) => send('put', path, body, status),
    patch: (path: string, body: Body, status = 200) => send('patch', path, body, status),
    remove: (path: string, status = 200) => send('delete', path, undefined, status)
  }
}

export type Session = ReturnType<typeof createClient> & { user: Body }

export const login = async (app: INestApplication, email: string): Promise<Session> => {
  const { accessToken, user } = await createClient(app).post('/auth/login', { email, password: PASSWORD }, 200)

  return { ...createClient(app, accessToken as string), user }
}

export const register = async (app: INestApplication): Promise<Session> => {
  const person = { name: 'Persona', lastName: 'Prueba', email: uniqueEmail(), phone: '1155555555', password: PASSWORD }
  const { accessToken, user } = await createClient(app).post('/auth/register', person)

  return { ...createClient(app, accessToken as string), user }
}

export const findRole = async (session: Session, slug: string) => {
  const roles = (await session.get('/users/roles/available')) as unknown as { id: number; slug: string }[]

  return roles.find(role => role.slug === slug)!.id
}

export const createUser = async (session: Session, roleSlug: string) => {
  const roleId = await findRole(session, roleSlug)

  return session.post('/users', {
    name: 'Miembro',
    lastName: 'Prueba',
    email: uniqueEmail(),
    password: PASSWORD,
    roleId
  })
}
