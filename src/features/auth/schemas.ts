import { z } from "zod";

import { VALIDATION } from "@/lib/constants";
import type { ValidationTranslator } from "@/lib/validation";

// Schemas are built per render so their messages follow the UI language.

function emailSchema(t: ValidationTranslator) {
  return z
    .string()
    .trim()
    .max(VALIDATION.EMAIL_MAX_LENGTH, t("emailTooLong"))
    .regex(VALIDATION.EMAIL, t("emailInvalid"));
}

export function createLoginSchema(t: ValidationTranslator) {
  return z.object({
    email: emailSchema(t),
    password: z
      .string()
      .min(1, t("passwordRequired"))
      .max(
        VALIDATION.PASSWORD_MAX_LENGTH,
        t("passwordTooLong", { max: VALIDATION.PASSWORD_MAX_LENGTH })
      ),
  });
}

export function createRegisterSchema(t: ValidationTranslator) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, t("nameRequired"))
        .max(
          VALIDATION.NAME_MAX_LENGTH,
          t("nameTooLong", { max: VALIDATION.NAME_MAX_LENGTH })
        ),
      email: emailSchema(t),
      password: z
        .string()
        .min(
          VALIDATION.PASSWORD_MIN_LENGTH,
          t("passwordTooShort", { min: VALIDATION.PASSWORD_MIN_LENGTH })
        )
        .max(
          VALIDATION.PASSWORD_MAX_LENGTH,
          t("passwordTooLong", { max: VALIDATION.PASSWORD_MAX_LENGTH })
        ),
      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t("passwordMismatch"),
      path: ["confirmPassword"],
    });
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;
export type RegisterFormValues = z.infer<
  ReturnType<typeof createRegisterSchema>
>;
