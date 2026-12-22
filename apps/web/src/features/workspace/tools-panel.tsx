import type { ReactNode } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type ToolTab = "synonyms" | "versions" | "reviews";

type Props = {
  docked: boolean;
  open: boolean;
  tab: ToolTab;
  onOpenChange(open: boolean): void;
  onTabChange(tab: ToolTab): void;
  tabs: { value: ToolTab; label: string; count?: number; content: ReactNode }[];
};

const isToolTab = (value: string): value is ToolTab =>
  value === "synonyms" || value === "versions" || value === "reviews";

function PanelTabs({ tab, onTabChange, tabs }: Omit<Props, "docked" | "open" | "onOpenChange">) {
  return (
    <Tabs
      value={tab}
      onValueChange={(value) => isToolTab(value) && onTabChange(value)}
      className="min-h-0 flex-1 gap-5"
    >
      <TabsList>
        {tabs.map(({ value, label, count }) => (
          <TabsTrigger key={value} value={value}>
            {label}
            {count ? (
              <span className="font-sans text-gilt">
                <span aria-hidden>({count})</span>
                <span className="sr-only">, {count} à traiter</span>
              </span>
            ) : null}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map(({ value, content }) => (
        <TabsContent key={value} value={value} className="flex min-h-0 flex-col">
          {content}
        </TabsContent>
      ))}
    </Tabs>
  );
}

export function ToolsPanel({ docked, open, onOpenChange, ...tabsProps }: Props) {
  if (docked) {
    return open ? (
      <aside
        aria-label="Outils d'écriture"
        className="flex w-[21rem] shrink-0 flex-col border-l bg-sidebar px-4 pt-2 text-sidebar-foreground"
      >
        <PanelTabs {...tabsProps} />
      </aside>
    ) : null;
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="gap-3 px-4 pt-4">
        <SheetHeader className="flex h-8 justify-center">
          <SheetTitle>Outils d'écriture</SheetTitle>
        </SheetHeader>
        <PanelTabs {...tabsProps} />
      </SheetContent>
    </Sheet>
  );
}
