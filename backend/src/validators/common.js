import { z } from 'zod';

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

/** "2026-12-31" becomes a Date; "" or null clears the value. */
export const optionalDate = z
  .union([z.iso.date('Use the format YYYY-MM-DD'), z.literal(''), z.null()])
  .transform((value) => (value ? new Date(value) : null))
  .optional();

export const optionalUser = z
  .union([objectId, z.literal(''), z.null()])
  .transform((value) => value || null)
  .optional();

export const title = z.string().trim().min(3, 'Title must be at least 3 characters').max(150);
export const description = z.string().trim().max(5000).optional();

/** Makes every field optional, but refuses an empty update. */
export const forUpdate = (schema) =>
  schema.partial().refine((body) => Object.values(body).some((v) => v !== undefined), 'Nothing to update');

export const pageQuery = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(100),
  search: z.string().trim().max(100).optional(),
  project: objectId.optional(),
};
