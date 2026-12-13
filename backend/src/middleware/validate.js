/**
 * Replaces req.body with the parsed result, so controllers only see checked fields.
 * A failed parse throws a ZodError, which the error handler turns into a 400.
 */
export const validate = (schema) => (req, res, next) => {
  req.body = schema.parse(req.body ?? {});
  next();
};
