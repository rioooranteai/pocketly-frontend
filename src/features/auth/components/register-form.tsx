"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { FieldError } from "@/components/ui/field-error";
import { DocumentTitle } from "@/components/shared/i18n/document-title";
import { useRegister } from "@/features/auth/hooks/use-auth-mutations";
import {
  createRegisterSchema,
  type RegisterFormValues,
} from "@/features/auth/schemas";
import { getErrorMessage } from "@/lib/api-client";
import { ROUTES, VALIDATION } from "@/lib/constants";
import { getFieldErrors, type FieldErrors } from "@/lib/validation";

export function RegisterForm() {
  const [values, setValues] = useState<RegisterFormValues>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<FieldErrors<RegisterFormValues>>({});

  const register = useRegister();
  const t = useTranslations();
  const tValidation = useTranslations("validation");

  function setField(field: keyof RegisterFormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const registerSchema = createRegisterSchema(tValidation);
    const result = registerSchema.safeParse(values);
    if (!result.success) {
      setErrors(getFieldErrors(result.error));
      return;
    }

    setErrors({});
    const { name, email, password } = result.data;
    register.mutate({ name, email, password });
  }

  /** Props shared by every field: value binding + error wiring. */
  function fieldProps(field: keyof RegisterFormValues) {
    return {
      id: field,
      value: values[field],
      onChange: (e: ChangeEvent<HTMLInputElement>) =>
        setField(field, e.target.value),
      error: !!errors[field],
      "aria-describedby": errors[field] ? `${field}-error` : undefined,
    };
  }

  return (
    <div className="w-full max-w-sm">
      <DocumentTitle page="register" />
      <p className="text-xs font-medium text-muted-foreground">
        {t("auth.register.eyebrow")}
      </p>
      <h1 className="mt-1 text-3xl font-semibold text-foreground">
        {t("auth.register.title")}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("auth.register.subtitle")}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-4">
        <div>
          <Label htmlFor="name" className="sr-only">
            {t("auth.register.nameLabel")}
          </Label>
          <Input
            {...fieldProps("name")}
            type="text"
            placeholder={t("auth.register.namePlaceholder")}
            autoComplete="name"
          />
          <FieldError id="name-error" message={errors.name} />
        </div>

        <div>
          <Label htmlFor="email" className="sr-only">
            {t("auth.emailLabel")}
          </Label>
          <Input
            {...fieldProps("email")}
            type="email"
            placeholder={t("auth.emailPlaceholder")}
            autoComplete="email"
          />
          <FieldError id="email-error" message={errors.email} />
        </div>

        <div>
          <Label htmlFor="password" className="sr-only">
            {t("auth.passwordLabel")}
          </Label>
          <PasswordInput
            {...fieldProps("password")}
            placeholder={t("auth.register.passwordPlaceholder", {
              min: VALIDATION.PASSWORD_MIN_LENGTH,
            })}
            autoComplete="new-password"
          />
          <FieldError id="password-error" message={errors.password} />
        </div>

        <div>
          <Label htmlFor="confirmPassword" className="sr-only">
            {t("auth.register.confirmLabel")}
          </Label>
          <PasswordInput
            {...fieldProps("confirmPassword")}
            placeholder={t("auth.register.confirmPlaceholder")}
            autoComplete="new-password"
          />
          <FieldError
            id="confirmPassword-error"
            message={errors.confirmPassword}
          />
        </div>

        {register.isError && (
          <p role="alert" className="text-sm text-expense">
            {getErrorMessage(register.error, t("common.genericError"))}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={register.isPending}>
          {register.isPending
            ? t("common.processing")
            : t("auth.register.submit")}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("auth.register.hasAccount")}{" "}
        <Link
          href={ROUTES.AUTH.LOGIN}
          className="font-medium text-primary hover:underline"
        >
          {t("auth.register.loginLink")}
        </Link>
      </p>
    </div>
  );
}
