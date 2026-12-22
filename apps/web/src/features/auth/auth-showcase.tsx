import { Lettrine } from "@/components/lettrine";
import { Logo } from "@/components/logo";

export function AuthShowcase() {
  return (
    <aside className="hidden flex-col justify-between gap-12 border-r bg-card p-12 lg:flex xl:p-16">
      <Logo linked={false} />
      <figure className="flex max-w-xl flex-col gap-6">
        <blockquote className="font-heading text-[32px] leading-[1.35] font-semibold xl:text-[40px]">
          <Lettrine
            text="Vingt"
            className="float-left mt-1 mr-5 size-32 text-7xl xl:size-40 xl:text-8xl"
          />
          <span className="sr-only">V</span>
          ingt fois sur le métier remettez votre ouvrage.
        </blockquote>
        <figcaption className="text-muted-foreground">
          Nicolas Boileau, <cite>L'Art poétique</cite>, 1674
        </figcaption>
      </figure>
      <p className="max-w-lg text-lg text-muted-foreground">
        Writea pose les tirets de dialogue et les guillemets français pendant que vous tapez,
        propose des synonymes selon votre phrase, fait relire un chapitre par simple lien et exporte
        l'œuvre en EPUB.
      </p>
    </aside>
  );
}
