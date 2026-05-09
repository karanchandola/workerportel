"use client";

import { MapPin, RotateCcw } from "lucide-react";
import { SearchField } from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import MultiCategoryFilter from "@/components/MultiCategoryFilter";

export type ServiceCategory = {
  id: string;
  name: string;
  icon?: string;
};

type ServiceFiltersProps = {
  categories: ServiceCategory[];
  selectedCategories: string[];
  onCategoriesChange: (categories: string[]) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  locationMode: "nearby" | "all";
  onLocationModeChange: (mode: "nearby" | "all") => void;
  selectedDistance: number;
  onDistanceChange: (distance: number) => void;
  distanceOptions: number[];
};

export function ServiceFilters({
  categories,
  selectedCategories,
  onCategoriesChange,
  searchQuery,
  onSearchChange,
  locationMode,
  onLocationModeChange,
  selectedDistance,
  onDistanceChange,
  distanceOptions,
}: ServiceFiltersProps) {
  return (
    <Card className="mt-6">
      <CardContent className="grid gap-4 p-4 lg:grid-cols-4">
        <div className="space-y-4 lg:col-span-3">
          <SearchField value={searchQuery} onChange={onSearchChange} placeholder="Search by name or skill..." />

          <div className="flex flex-wrap gap-3">
            <Button onClick={() => onLocationModeChange("nearby")} variant={locationMode === "nearby" ? "default" : "secondary"} size="sm">
              Use Nearby
            </Button>
            <Button onClick={() => onLocationModeChange("all")} variant={locationMode === "all" ? "default" : "secondary"} size="sm">
              Show All Locations
            </Button>

            {distanceOptions.map((distance) => (
              <Button
                key={distance}
                onClick={() => onDistanceChange(distance)}
                disabled={locationMode === "all"}
                variant={selectedDistance === distance ? "default" : "secondary"}
                size="sm"
                className={locationMode === "all" ? "opacity-50" : ""}
              >
                <MapPin className="mr-1.5 h-4 w-4" />
                Within {distance} km
              </Button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-1">
          <MultiCategoryFilter
            categories={categories}
            selectedCategories={selectedCategories}
            onCategoriesChange={onCategoriesChange}
          />
          {selectedCategories.length > 0 ? (
            <Button variant="ghost" size="sm" onClick={() => onCategoriesChange([])} className="mt-3 gap-1.5 text-xs">
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Filters
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
