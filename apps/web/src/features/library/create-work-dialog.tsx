import { PlusIcon } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useCurrentUser } from "@/features/auth/use-current-user";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useCreateWork } from "./queries";

const read = (form: FormData, name: string) => String(form.get(name) ?? "");

export function CreateWorkDialog({ variant = "default" }: { variant?: "default" | "outline" }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const createWork = useCreateWork();
  const online = useOnlineStatus();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    createWork.mutate(
      {
        title: read(form, "title"),
        subtitle: read(form, "subtitle"),
        author: read(form, "author"),
        synopsis: read(form, "synopsis"),
      },
      {
        onSuccess: (work) => {
          setOpen(false);
          navigate(`/oeuvres/${work.id}`);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} disabled={!online}>
          <PlusIcon aria-hidden data-icon="inline-start" />
          Nouvelle œuvre
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>Nouvelle œuvre</DialogTitle>
            <DialogDescription>
              Le titre et le nom d'auteur figureront sur l'export EPUB et les pages de relecture.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="title">Titre</FieldLabel>
              <Input id="title" name="title" required autoFocus />
              <FieldError>{createWork.error?.message}</FieldError>
            </Field>
            <Field>
              <FieldLabel htmlFor="subtitle">Sous-titre (facultatif)</FieldLabel>
              <Input id="subtitle" name="subtitle" />
            </Field>
            <Field>
              <FieldLabel htmlFor="author">Auteur</FieldLabel>
              <Input id="author" name="author" defaultValue={user?.name} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="synopsis">Synopsis (facultatif)</FieldLabel>
              <Textarea id="synopsis" name="synopsis" rows={3} />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" type="button">
                Annuler
              </Button>
            </DialogClose>
            <Button type="submit" disabled={createWork.isPending}>
              {createWork.isPending && <Spinner data-icon="inline-start" />}
              Créer l'œuvre
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
