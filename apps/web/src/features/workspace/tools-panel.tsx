import type { ReactNode } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type ToolTab = "margin" | "versions";

type Props = {
  docked: boolean;
  open: boolean;
  tab: ToolTab;
  onOpenChange(open: boolean): void;
  onTabChange(tab: ToolTab): void;
  tabs: { value: ToolTab; label: string; count?: number; content: ReactNode }[];
};

const isToolTab = (value: string): value is ToolTab => value === "margin" || value === "versions";

function PanelTabs({ tab, onTabChange, tabs }: Omit<Props, "docked" | "open" | "onOpenChange">) {
  return (
    <Tabs
      value={tab}
      onValueChange={(value) => isToolTab(value) && onTabChange(value)}
      className="min-h-0 flex-1 gap-0"
    >
      <div className="px-5">
        <TabsList>
          {tabs.map(({ value, label, count }) => (
            <TabsTrigger key={value} value={value}>
              {label}
              {count ? (
                <span className="text-remark">
                  <span aria-hidden>({count})</span>
                  <span className="sr-only">, {count} à traiter</span>
                </span>
              ) : null}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {tabs.map(({ value, content }) => (
        <TabsContent
          key={value}
          value={value}
          className="flex min-h-0 flex-col gap-10 overflow-y-auto px-5 pt-5 pb-8 focus-visible:ring-inset"
        >
          {content}
        </TabsContent>
      ))}
    </Tabs>
  );
}

export function ToolsPanel({ docked, open, onOpenChange, ...tabsProps }: Props) {
  if (docked) {
    return open ? (
      <aside aria-label="Marge" className="flex w-80 shrink-0 flex-col pt-3">
        <PanelTabs {...tabsProps} />
      </aside>
    ) : null;
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="gap-2 pt-4">
        <SheetHeader className="flex h-8 justify-center px-5">
          <SheetTitle>Marge du chapitre</SheetTitle>
        </SheetHeader>
        <PanelTabs {...tabsProps} />
      </SheetContent>
    </Sheet>
  );
}
