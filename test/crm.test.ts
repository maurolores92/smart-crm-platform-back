import type { INestApplication } from '@nestjs/common'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createApp, createClient, register, type Session } from './helpers'

let app: INestApplication
let session: Session

beforeAll(async () => {
  app = await createApp()
  session = await register(app)
})
afterAll(() => app.close())

const createLead = (data = {}) =>
  session.post('/leads', { name: 'Ana Ruiz', company: 'Estudio Ruiz', email: 'ana@prueba.test', ...data })

describe('leads', () => {
  it('crea un lead sin responsable, en la primera etapa', async () => {
    expect(await createLead({ assignedUserId: null })).toMatchObject({ status: 'New', priority: 'Medium' })
  })

  it('cambia de etapa y de responsable', async () => {
    const { id } = await createLead()
    await session.patch(`/leads/${id}`, { status: 'Proposal', assignedUserId: session.user.id })

    expect(await session.get(`/leads/${id}`)).toMatchObject({
      status: 'Proposal',
      assignedUser: { id: session.user.id }
    })
  })

  it('busca y filtra', async () => {
    await createLead({ name: 'Bruno Sosa', status: 'Closed' })
    const { total, data } = await session.get('/leads?search=Bruno&status=Closed')

    expect(total).toBe(1)
    expect(data[0]).toMatchObject({ name: 'Bruno Sosa' })
  })

  it('rechaza etapas desconocidas y pide sesión', async () => {
    await session.post('/leads', { name: 'Ana', company: 'Estudio', email: 'ana@prueba.test', status: 'Otra' }, 400)
    await createClient(app).get('/leads', 401)
  })

  it('elimina', async () => {
    const { id } = await createLead()
    await session.remove(`/leads/${id}`)
    await session.get(`/leads/${id}`, 404)
  })
})

describe('tareas y actividad', () => {
  it('asocia una tarea a un lead y la completa', async () => {
    const { id: leadId } = await createLead()
    const { id } = await session.post('/tasks', { title: 'Enviar presupuesto', leadId, dueDate: '2030-01-15' })
    await session.patch(`/tasks/${id}`, { status: 'Completed' })
    const { data } = await session.get(`/tasks?leadId=${leadId}`)

    expect(data).toHaveLength(1)
    expect(data[0]).toMatchObject({ title: 'Enviar presupuesto', status: 'Completed', lead: { id: leadId } })
  })

  it('muestra en cada lead solo su actividad', async () => {
    const [first, second] = [await createLead(), await createLead()]
    for (const lead of [first, second]) {
      await session.post('/activities', { content: 'Llamada', type: 'Call', leadId: lead.id, userId: session.user.id })
    }

    expect(await session.get(`/leads/${first.id}/activities`)).toMatchObject({ total: 1 })
  })
})
