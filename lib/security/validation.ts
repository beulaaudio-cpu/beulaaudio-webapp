import { z } from "zod";

/**
 * Reusable Zod validation schemas for common inputs.
 *
 * These schemas follow the conventions established in
 * `lib/validation/bookingSchema.ts` (zod v4, `z.ZodIssueCode.custom` for
 * custom refinements) and are dependency-light (only `zod`). They are shared
 * between `beulaaudio` and `beulaaudio_admin`.
 */

/** Common error messages */
const REQUIRED = "This field is required";
const INVALID_EMAIL = "Please enter a valid email address";
const INVALID_PHONE =
  "Please enter a valid 10-digit Indian phone number";
const PASSWORD_TOO_SHORT = "Password must be at least 8 characters";
const PASSWORD_TOO_LONG = "Password must not exceed 128 characters";

/** ------------------------------------------------------------------ */
/** Primitive / field-level schemas                                    */
/** ------------------------------------------------------------------ */

export const emailSchema = z
  .string()
  .trim()
  .min(1, REQUIRED)
  .email(INVALID_EMAIL)
  .max(254, "Email is too long");

export const phoneSchema = z
  .string()
  .trim()
  .min(1, REQUIRED)
  .regex(
    /^(\+91[\-\s]?)?[6-9]\d{9}$|^(\+91[\-\s]?)?[6-9]\d{4}[\-\s]?\d{5}$/,
    INVALID_PHONE
  );

export const passwordSchema = z
  .string()
  .min(8, PASSWORD_TOO_SHORT)
  .max(128, PASSWORD_TOO_LONG);

export const confirmPasswordSchema = z.string().min(1, REQUIRED);

export const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(100, "Name is too long");

export const idSchema = z.string().min(1, "ID is required").max(100);

export const optionalStringSchema = z.string().trim().optional();

/** ------------------------------------------------------------------ */
/** Composite schemas                                                */
/** ------------------------------------------------------------------ */

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema.optional(),
    password: passwordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    token: idSchema,
    password: passwordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/**
 * Simplified booking submission schema intended for validation reuse. The
 * canonical booking schema lives in `lib/validation/bookingSchema.ts`; this
 * schema provides a lighter subset (customer contact + event essentials) for
 * shared use across both apps.
 */
export const bookingSchema = z.object({
  customer: z.object({
    name: nameSchema,
    phone: phoneSchema,
    email: emailSchema.optional(),
  }),
  event: z.object({
    type: z.enum([
      "marriage",
      "birthday",
      "ear_piercing",
      "corporate",
      "others",
    ]),
    customType: z.string().trim().max(100).optional(),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
    district: z
      .string()
      .trim()
      .min(2, "District is required")
      .max(100),
    address: z
      .string()
      .trim()
      .min(5, "Full venue address is required")
      .max(300),
  }),
  notes: z.string().trim().max(500).optional(),
});

export const paginationSchema = z
  .object({
    page: z
      .string()
      .optional()
      .refine(
        (val) => val === undefined || /^\d+$/.test(val),
        "Page must be a positive integer"
      )
      .transform((val) => (val === undefined ? 1 : parseInt(val, 10))),
    limit: z
      .string()
      .optional()
      .refine(
        (val) => val === undefined || /^\d+$/.test(val),
        "Limit must be a positive integer"
      )
      .transform((val) => (val === undefined ? 20 : parseInt(val, 10))),
  })
  .refine((data) => data.limit > 0 && data.limit <= 100, {
    message: "Limit must be between 1 and 100",
    path: ["limit"],
  });

export const idParamSchema = z.object({
  id: idSchema,
});

/** ------------------------------------------------------------------ */
/** Helper: safeParse result normalizer                                */
/** ------------------------------------------------------------------ */

/**
 * Run a Zod schema safely and return a normalized result.
 *
 * @returns `{ success: true, data }` or `{ success: false, errors }` where
 *   `errors` is a record of field paths to messages.
 */
export async function validateSchema<T>(
  schema: z.ZodType<T>,
  input: unknown
): Promise<{ success: true; data: T } | { success: false; errors: Record<string, string[]> }> {
  const result = schema.safeParse(input);
  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors: Record<string, string[]> = {};
  for (const issue of result.error.issues) {
    const path = issue.path.join(".") || "root";
    if (!errors[path]) {
      errors[path] = [];
    }
    errors[path].push(issue.message);
  }

  return { success: false, errors };
}
