# Smart CRM API

API de un CRM: guarda las oportunidades de venta, las tareas y la actividad con cada cliente.

El panel está en [smart-crm-platform-front](https://github.com/maurolores92/smart-crm-platform-front) (Next.js y Material UI).

## Qué incluye

- **Leads:** cinco etapas de venta, prioridad y una persona responsable, con búsqueda, filtros y paginación.
- **Actividad:** notas, llamadas, reuniones, correos y seguimientos de cada lead.
- **Tareas:** estado, prioridad, vencimiento y lead asociado.
- **Usuarios y roles:** sesiones con JWT, roles propios y usuarios creados por cada administrador.

## Estado

En desarrollo. No está lista para usarse en producción.

## Tecnologías

NestJS 12 · TypeScript · Sequelize · PostgreSQL · Passport JWT

## Ponerla en marcha

Necesitas Node.js 24 LTS y PostgreSQL.

```bash
git clone https://github.com/maurolores92/smart-crm-platform-back.git
cd smart-crm-platform-back
npm install
```

Crea una base vacía y un archivo `.env` con estos datos:

```env
PORT=5002
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=
DATABASE_NAME=smart_crm
JWT_SECRET_KEY=
SEED_SUPERADMIN_PASSWORD=
SEED_ADMIN_PASSWORD=
```

`JWT_SECRET_KEY` firma las sesiones y es obligatoria: usa un texto largo y aleatorio.

Las dos variables `SEED_` son las contraseñas de los usuarios iniciales: `superadmin@codewithmauricio.tech` (superadministrador) y `usuario@codewithmauricio.tech` (administrador). Si falta alguna, ese usuario no se crea. Si ya existe, su contraseña no cambia.

```bash
npm run start:dev
```

La API queda en `http://localhost:5002/api`. Al arrancar crea las tablas, los roles y los usuarios iniciales, definidos en [`seeders.service.ts`](src/modules/seeders/seeders.service.ts).

## Rutas principales

| Ruta                            | Qué hace                                |
| ------------------------------- | --------------------------------------- |
| `POST /api/auth/register`       | Crea una cuenta                         |
| `POST /api/auth/login`          | Inicia sesión y devuelve el token       |
| `GET /api/auth/me`              | Datos de la sesión actual               |
| `/api/leads`                    | Alta, consulta, edición y baja de leads |
| `GET /api/leads/:id/activities` | Actividad de un lead                    |
| `/api/activities`               | Notas, llamadas y reuniones             |
| `/api/tasks`                    | Tareas                                  |
| `GET /api/users/all`            | Usuarios creados por quien consulta     |

Salvo el registro y el inicio de sesión, estas rutas piden el encabezado `Authorization: Bearer <token>`.

Las cuentas creadas con el registro no tienen permisos de administrador: los asigna un superadministrador.

## Pruebas

```bash
npm test
```

Recorren la API contra una base PostgreSQL temporal, que se descarga con las dependencias y se borra al terminar.

## Cómo está organizada

```text
src/
├── modules/
│   ├── leads/        Oportunidades de venta
│   ├── activities/   Historial de cada lead
│   ├── tasks/        Tareas
│   ├── auth/         Registro, sesiones y control por rol
│   ├── users/        Usuarios y roles propios
│   ├── role/         Roles del sistema
│   └── seeders/      Datos iniciales
├── common/crud/      Operaciones comunes a los servicios
└── database/         Conexión y creación de tablas
```

## Autor

Mauricio Lores · [codewithmauricio.tech](https://codewithmauricio.tech) · [LinkedIn](https://www.linkedin.com/in/mauriciolores/)
