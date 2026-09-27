import type { z } from "zod";
import type { useTranslations } from "use-intl";

/**
 * Translator for the `validation` catalog, from `useTranslations("validation")`.
 * Form schemas take one so their messages follow the UI language.
 */
export type ValidationTranslator = ReturnType<
  typeof useTranslations<"validation">
>;

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/** First error message per top-level field — what a form shows under each input. */
export function getFieldErrors<T>(error: z.ZodError<T>): FieldErrors<T> {
  const errors: FieldErrors<T> = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as keyof T | undefined;
    if (field !== undefined && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}
