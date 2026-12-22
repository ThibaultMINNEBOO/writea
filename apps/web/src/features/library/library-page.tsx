import { AppHeader } from "@/components/app-header";
import { LoadError } from "@/components/load-error";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { OfflineUnavailable } from "@/features/offline/offline-unavailable";
import { usePageTitle } from "@/hooks/use-page-title";
import type { WorkSummary } from "@/lib/api";
import { pluralize } from "@/lib/format";
import { CreateWorkDialog } from "./create-work-dialog";
import { CurrentWork } from "./current-work";
import { useWorks } from "./queries";
import { WorkRow } from "./work-row";

function summarize(works: WorkSummary[]) {
  const chapters = works.reduce((sum, work) => sum + work.chapterCount, 0);
  const words = works.reduce((sum, work) => sum + work.wordCount, 0);
  return [
    pluralize(works.length, "œuvre"),
    pluralize(chapters, "chapitre"),
    pluralize(words, "mot"),
  ].join(", ");
}

export function LibraryPage() {
  usePageTitle("Mes œuvres");
  const { data: works, isPending, isError, fetchStatus, refetch } = useWorks();
  const unavailableOffline = !works && fetchStatus === "paused";
  const [current, ...others] = works ?? [];

  return (
    <div className="min-h-svh">
      <AppHeader />
      <main className="mx-auto flex max-w-5xl flex-col px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
        <div className="rule-double flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pb-5">
          <div className="flex flex-col gap-1">
            <h1 className="font-heading text-[28px] leading-tight font-bold sm:text-[40px] sm:leading-[1.15]">
              Mes œuvres
            </h1>
            {works && works.length > 0 && (
              <p className="text-muted-foreground">{summarize(works)}</p>
            )}
          </div>
          {current && <CreateWorkDialog variant="outline" />}
        </div>

        {unavailableOffline && (
          <div className="mt-8">
            <OfflineUnavailable title="Bibliothèque indisponible hors ligne" />
          </div>
        )}

        {isError && !works && (
          <div className="mt-8">
            <LoadError
              title="La bibliothèque n'a pas pu être chargée"
              onRetry={() => void refetch()}
            />
          </div>
        )}

        {isPending && !unavailableOffline && (
          <div role="status" className="mt-8 flex flex-col gap-10">
            <span className="sr-only">Chargement de vos œuvres</span>
            <Skeleton className="h-52 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}

        {works?.length === 0 && (
          <Empty className="border-0 py-10">
            <EmptyHeader>
              <EmptyTitle className="text-2xl">Votre bibliothèque est vide</EmptyTitle>
              <EmptyDescription className="text-lg">
                Une œuvre regroupe vos chapitres, leurs versions et les remarques de vos relecteurs.
                Donnez un titre à la première, même provisoire.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <CreateWorkDialog />
            </EmptyContent>
          </Empty>
        )}

        {current && <CurrentWork work={current} />}

        {others.length > 0 && (
          <section className="mt-12 flex flex-col gap-3">
            <h2 className="font-heading text-xl leading-snug font-semibold">Autres œuvres</h2>
            <ul className="border-t">
              {others.map((work) => (
                <WorkRow key={work.id} work={work} />
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
