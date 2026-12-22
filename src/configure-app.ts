import { type INestApplication, ValidationPipe } from '@nestjs/common'

/** Ajustes compartidos por el servidor y las pruebas. */
export const configureApp = (app: INestApplication) => {
  app.setGlobalPrefix('api')
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  app.enableCors({
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'x-api-key'],
    credentials: true
  })
}
