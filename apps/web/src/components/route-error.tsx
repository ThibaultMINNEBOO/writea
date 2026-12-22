import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { usePageTitle } from "@/hooks/use-page-title";

export function RouteError() {
  usePageTitle("Erreur");

  return (
    <main className="frame flex min-h-svh flex-col items-start justify-center gap-6 px-[max(1.5rem,50%-16rem)]">
      <h1 className="font-heading text-4xl leading-tight">Cette page n'a pas pu s'afficher</h1>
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
