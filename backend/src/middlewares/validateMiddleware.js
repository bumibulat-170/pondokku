import { ApiError } from '../utils/apiError.js'

/**
 * Middleware Validator Request menggunakan skema Zod
 * @param {import('zod').ZodSchema} schema 
 * @param {'body' | 'query' | 'params'} source 
 */
export const validate = (schema, source = 'body') => {
  return async (req, res, next) => {
    try {
      const parsed = await schema.parseAsync(req[source])
      req[source] = parsed
      next()
    } catch (error) {
      next(error)
    }
  }
}
