"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SearchField } from "@/components/SearchField";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type BookingFiltersProps<TStatus extends string> = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  placeholder: string;
  statusTabs: Array<{ label: string; value: "all" | TStatus }>;
  activeStatus: "all" | TStatus;
  onStatusChange: (value: "all" | TStatus) => void;
  onClear?: () => void;
  clearLabel?: string;
};

export function BookingFilters<TStatus extends string>({
  searchQuery,
  onSearchChange,
  placeholder,
  statusTabs,
  activeStatus,
  onStatusChange,
  onClear,
  clearLabel = "Clear Filters",
}: BookingFiltersProps<TStatus>) {
  return (
    <Card className="mt-6">
      <CardContent className="space-y-4 p-4">
        <SearchField value={searchQuery} onChange={onSearchChange} placeholder={placeholder} />
        <Separator />
        <div className="flex items-center justify-between gap-3">
          <Tabs value={activeStatus} onValueChange={(value) => onStatusChange(value as "all" | TStatus)}>
            <TabsList className="h-auto flex-wrap justify-start bg-transparent p-0">
              {statusTabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className="rounded-full">
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          {onClear ? (
            <Button variant="ghost" size="sm" onClick={onClear}>
              {clearLabel}
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
