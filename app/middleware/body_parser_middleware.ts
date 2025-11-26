import bodyParser from '@adonisjs/core/bodyparser'
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class BodyParserMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    await bodyParser(ctx)
    return next()
  }
}
