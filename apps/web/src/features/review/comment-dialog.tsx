import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { usePersistedState } from "@/hooks/use-persisted-state";
import { quoted } from "@/lib/format";
import { useAddReviewComment } from "./queries";
import type { TextOffsets } from "./text-range";

export type CommentDraft = TextOffsets & { quote: string };

type Props = {
  token: string;
  draft: CommentDraft | null;
  onClose(): void;
  onSent(): void;
};

export function CommentDialog({ token, draft, onClose, onSent }: Props) {
  const [reviewerName, setReviewerName] = usePersistedState("writea:reviewer", "");
  const [body, setBody] = useState("");
  const addComment = useAddReviewComment(token);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    addComment.mutate(
      {
        reviewerName,
        body,
        quote: draft.quote,
        startOffset: draft.start,
        endOffset: draft.end,
      },
      {
        onSuccess: () => {
          setBody("");
          onSent();
        },
      },
    );
  }

  return (
    <Dialog open={draft !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>{draft?.quote ? "Commenter ce passage" : "Remarque générale"}</DialogTitle>
            <DialogDescription>
              {draft?.quote ? (
                <span className="line-clamp-3 font-serif text-lg leading-snug italic">
                  {quoted(draft.quote)}
                </span>
              ) : (
                "Votre remarque porte sur l'ensemble du chapitre."
              )}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="reviewer-name">Votre nom</FieldLabel>
              <Input
                id="reviewer-name"
                value={reviewerName}
                onChange={(event) => setReviewerName(event.target.value)}
                autoComplete="name"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="comment-body">Commentaire</FieldLabel>
              <Textarea
                id="comment-body"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                rows={4}
                required
                autoFocus
              />
              <FieldError>{addComment.error?.message}</FieldError>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={addComment.isPending}>
              {addComment.isPending && <Spinner data-icon="inline-start" />}
              Envoyer à l'auteur
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
