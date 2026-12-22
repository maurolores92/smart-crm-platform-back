import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { configureApp } from './configure-app'
import { AppModule } from './modules/app.module'

const bootstrap = async () => {
  const app = await NestFactory.create(AppModule)
  configureApp(app)

  const port = process.env.PORT ?? 5002
  await app.listen(port)
  new Logger('Bootstrap').log(`API en http://localhost:${port}/api`)
}

void bootstrap()
