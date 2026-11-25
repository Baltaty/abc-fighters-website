"use client";

import { createContext, startTransition, useActionState, useContext, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/app/admin/actions";
import { Icon } from "./Icon";

const ErrorsContext = createContext<Record<string, string>>({});
export const useFieldError = (name: string) => useContext(ErrorsContext)[name];
const PendingContext = createContext(false);

type Props = {
  action: (state: FormState, fd: FormData) => Promise<FormState>;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
};

export function AdminForm({ action, children, className, resetOnSuccess }: Props) {
  const [state, formAction, isPending] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  // On appelle l'action nous-mêmes : avec <form action>, React 19 vide le formulaire après chaque envoi,
  // ce qui ferait perdre la saisie en cas d'erreur de validation.
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => formAction(fd));
  }

  const hasFieldErrors = state?.errors && Object.keys(state.errors).length > 0;

  return (
    <form ref={ref} action={formAction} onSubmit={onSubmit} className={className ?? "admin-form"} noValidate>
      {state?.message && <div className="alert alert-error" role="alert"><Icon name="close" />{state.message}</div>}
      {hasFieldErrors && <div className="alert alert-error" role="alert"><Icon name="close" />Corrigez les champs signalés ci-dessous.</div>}
      {state?.success && <div className="alert alert-success" role="status"><Icon name="check" />{state.success}</div>}
      <PendingContext.Provider value={isPending}>
        <ErrorsContext.Provider value={state?.errors ?? {}}>{children}</ErrorsContext.Provider>
      </PendingContext.Provider>
    </form>
  );
}

export function SubmitButton({ children = "Enregistrer", pendingLabel = "Enregistrement…" }: { children?: React.ReactNode; pendingLabel?: string }) {
  const ctxPending = useContext(PendingContext);
  const { pending: formPending } = useFormStatus();
  const pending = ctxPending || formPending;
  return (
    <button type="submit" className="btn btn-primary" disabled={pending} aria-busy={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}
