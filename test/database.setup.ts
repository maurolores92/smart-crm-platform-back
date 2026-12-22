import { mkdtemp, rm } from 'node:fs/promises'
import { createServer, type AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { startPostgres } from '../scripts/local-postgres.mjs'
import { PASSWORD } from './constants'

const getFreePort = () =>
  new Promise<number>(resolve => {
    const server = createServer().listen(0, () => {
      const { port } = server.address() as AddressInfo
      server.close(() => resolve(port))
    })
  })

/** Levanta un PostgreSQL real y descartable: las pruebas no dependen de nada instalado. */
export default async () => {
  const directory = await mkdtemp(join(tmpdir(), 'smart-crm-test-'))
  const port = await getFreePort()
  const database = 'smart_crm_test'
  const stop = await startPostgres({
    directory: join(directory, 'data'),
    port,
    user: 'postgres',
    password: 'postgres',
    database
  })

  Object.assign(process.env, {
    NODE_ENV: 'test',
    DATABASE_HOST: 'localhost',
    DATABASE_PORT: String(port),
    DATABASE_USER: 'postgres',
    DATABASE_PASSWORD: 'postgres',
    DATABASE_NAME: database,
    JWT_SECRET_KEY: 'clave-solo-para-pruebas-0123456789abcdef',
    SEED_SUPERADMIN_PASSWORD: PASSWORD,
    SEED_ADMIN_PASSWORD: PASSWORD
  })

  return async () => {
    await stop()
    await rm(directory, { recursive: true, force: true })
  }
}
