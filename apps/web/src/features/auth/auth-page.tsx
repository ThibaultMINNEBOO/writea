import { type FormEvent, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { InstallAppButton } from "@/features/pwa/install-app-button";
import { ThemeToggle } from "@/features/theme/theme-toggle";
import { usePageTitle } from "@/hooks/use-page-title";
import { authClient, translateAuthError } from "@/lib/auth-client";
import { AuthShowcase } from "./auth-showcase";

type Mode = "signin" | "signup";

const copy = {
  signin: {
    title: "Connexion",
    description: "Vos chapitres vous attendent là où vous les avez laissés.",
    submit: "Se connecter",
    switchLabel: "Pas encore de compte ?",
    switchLink: { to: "/inscription", label: "Créer un compte" },
  },
  signup: {
    title: "Créer un compte",
    description: "Vos œuvres y sont enregistrées et vous suivent sur tous vos appareils.",
    submit: "Créer mon compte",
    switchLabel: "Vous avez déjà un compte ?",
    switchLink: { to: "/connexion", label: "Se connecter" },
  },
} as const;

const readField = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
};

export function AuthPage({ mode }: { mode: Mode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { data: session } = authClient.useSession();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const text = copy[mode];
  usePageTitle(text.title);
  const redirectTo =
    location.state && typeof location.state === "object" && "from" in location.state
      ? String(location.state.from)
      : "/";

  if (session) return <Navigate to={redirectTo} replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = readField(form, "email");
    const password = readField(form, "password");
    setPending(true);
    setError(null);

    const { error: authError } =
      mode === "signin"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({ email, password, name: readField(form, "name") });

    setPending(false);
    if (authError) {
      setError(translateAuthError(authError.code));
      return;
    }
    navigate(redirectTo, { replace: true });
  }

  return (
    <div className="frame grid min-h-svh lg:grid-cols-[3fr_2fr]">
      <AuthShowcase />
      <div className="paper flex flex-col px-5 pb-10 sm:px-8 lg:my-3 lg:mr-3 lg:rounded-2xl">
        <header className="flex h-16 items-center gap-2">
          <Logo linked={false} className="lg:hidden" />
          <div className="ml-auto flex items-center gap-2">
            <InstallAppButton />
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-8 pt-10 lg:justify-center lg:pt-0">
          <div className="flex flex-col gap-3">
            <h1 className="font-heading text-4xl leading-tight">{text.title}</h1>
            <p className="text-muted-foreground">{text.description}</p>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <FieldGroup>
              {mode === "signup" && (
                <Field>
                  <FieldLabel htmlFor="name">Nom ou nom de plume</FieldLabel>
                  <Input id="name" name="name" autoComplete="name" required />
                </Field>
              )}
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" name="email" type="email" autoComplete="email" required />
              </Field>
              <Field>
                <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  minLength={8}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "auth-error" : undefined}
                  required
                />
                {mode === "signup" && <FieldDescription>8 caractères au minimum.</FieldDescription>}
                <FieldError id="auth-error">{error}</FieldError>
              </Field>
            </FieldGroup>
            <Button type="submit" size="lg" className="w-full" disabled={pending}>
              {pending && <Spinner data-icon="inline-start" />}
              {text.submit}
            </Button>
          </form>
          <p className="text-muted-foreground">
            {text.switchLabel}{" "}
            <Link
              to={text.switchLink.to}
              className="inline-flex min-h-11 items-center text-primary underline underline-offset-4 hover:text-foreground"
            >
              {text.switchLink.label}
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}
