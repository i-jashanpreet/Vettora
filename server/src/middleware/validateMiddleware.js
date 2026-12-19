import { AppError } from '../utils/AppError.js';

export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const formattedErrors = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      const firstMessage = formattedErrors[0]?.message || 'Validation failed';
      return next(new AppError(firstMessage, 400, formattedErrors));
    }

    req[source] = result.data;
    next();
  };
}
