import { Logo } from "@/components/logo";

export function AuthShowcase() {
  return (
    <aside className="hidden flex-col justify-between gap-12 p-10 lg:flex xl:p-14">
      <Logo linked={false} />
      <figure className="flex max-w-2xl flex-col gap-8">
        <blockquote className="font-heading text-5xl leading-[1.12] text-balance xl:text-6xl">
          Vingt fois sur le métier remettez votre ouvrage.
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
