import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";

type Props = {
  title: string;
  description?: string;
  onRetry(): void;
  children?: ReactNode;
};

export function LoadError({
  title,
  description = "Le serveur n'a pas répondu. Vos textes n'ont pas été modifiés.",
  onRetry,
  children,
}: Props) {
  return (
    <Empty role="alert">
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" size="sm" onClick={onRetry}>
          Réessayer
        </Button>
        {children}
      </EmptyContent>
    </Empty>
  );
}
