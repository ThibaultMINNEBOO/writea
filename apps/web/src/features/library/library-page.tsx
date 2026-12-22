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
import { CreateWorkDialog } from "./create-work-dialog";
import { CurrentWork } from "./current-work";
import { useWorks } from "./queries";
import { WorkRow } from "./work-row";

export function LibraryPage() {
  usePageTitle("Mes œuvres");
  const { data: works, isPending, isError, fetchStatus, refetch } = useWorks();
  const unavailableOffline = !works && fetchStatus === "paused";
  const [current, ...others] = works ?? [];

  return (
    <div className="frame min-h-svh">
      <AppHeader />
      <main className="mx-auto flex max-w-6xl flex-col px-3 pt-2 pb-16 sm:px-6">
        <h1 className="sr-only">Mes œuvres</h1>

        {unavailableOffline && <OfflineUnavailable title="Bibliothèque indisponible hors ligne" />}

        {isError && !works && (
          <LoadError
            title="La bibliothèque n'a pas pu être chargée"
            onRetry={() => void refetch()}
          />
        )}

        {isPending && !unavailableOffline && (
          <div role="status" className="flex flex-col gap-10">
            <span className="sr-only">Chargement de vos œuvres</span>
            <Skeleton className="h-96 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}

        {works?.length === 0 && (
          <Empty className="paper gap-6 rounded-2xl border-0 p-6 sm:p-14">
            <EmptyHeader className="gap-3">
              <EmptyTitle className="font-heading text-4xl leading-tight font-normal">
                Votre bibliothèque est vide
              </EmptyTitle>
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

        {current && (
          <>
            <CurrentWork work={current} />
            <section className="mt-8 px-1 sm:mt-10 sm:px-0">
              <div className="flex min-h-11 flex-wrap items-center gap-3 sm:px-3">
                {others.length > 0 && <h2 className="font-semibold">Autres œuvres</h2>}
                <div className="ml-auto">
                  <CreateWorkDialog variant="outline" />
                </div>
              </div>
              {others.length > 0 && (
                <ul className="mt-3 border-t">
                  {others.map((work) => (
                    <WorkRow key={work.id} work={work} />
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
