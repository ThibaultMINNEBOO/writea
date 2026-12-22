import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { usePageTitle } from "@/hooks/use-page-title";

export function RouteError() {
  usePageTitle("Erreur");

  return (
    <main className="mx-auto flex min-h-svh max-w-lg flex-col items-start justify-center gap-6 p-6">
      <h1 className="rule-double pb-4 font-heading text-3xl leading-tight font-bold">
        Cette page n'a pas pu s'afficher
      </h1>
      <p className="text-lg text-muted-foreground">
        Votre texte est enregistré au fil de la frappe. Rechargez la page pour reprendre, ou
        retournez à la bibliothèque.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => window.location.reload()}>Recharger la page</Button>
        <Button variant="outline" asChild>
          <Link to="/">Bibliothèque</Link>
        </Button>
      </div>
    </main>
  );
}
