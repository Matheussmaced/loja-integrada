export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = 'ERROR',
    public details?: unknown,
  ) {
    super(message)
  }
}

export const BadRequest = (msg: string, details?: unknown) => new AppError(400, msg, 'BAD_REQUEST', details)
export const Unauthorized = (msg = 'Não autenticado') => new AppError(401, msg, 'UNAUTHORIZED')
export const Forbidden = (msg = 'Sem permissão') => new AppError(403, msg, 'FORBIDDEN')
export const NotFound = (what = 'Recurso') => new AppError(404, `${what} não encontrado`, 'NOT_FOUND')
export const Conflict = (msg: string) => new AppError(409, msg, 'CONFLICT')
export const PlanLimit = (msg: string) => new AppError(402, msg, 'PLAN_LIMIT')
export const NotConfigured = (what: string) => new AppError(503, `${what} não configurado`, 'NOT_CONFIGURED')
