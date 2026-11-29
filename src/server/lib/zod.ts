import { z } from 'zod'

/**
 * Versão "PATCH" de um schema: todos os campos opcionais e SEM os defaults.
 * (no zod 4, `.partial()` mantém os `.default()` e sobrescreveria campos não enviados)
 */
export function patchOf<T extends z.ZodRawShape>(schema: z.ZodObject<T>) {
  const shape = Object.fromEntries(
    Object.entries(schema.shape).map(([k, v]) => {
      const inner = v instanceof z.ZodDefault ? (v.def.innerType as z.ZodType) : (v as z.ZodType)
      return [k, inner.optional()]
    }),
  )
  return z.object(shape) as unknown as ReturnType<z.ZodObject<T>['partial']>
}
