import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { getIconComponent } from '../utils/iconMapper';

type ServiceCategory = {
  id: string;
  name: string;
  icon?: string;
};

interface MultiCategoryFilterProps {
  categories: ServiceCategory[];
  selectedCategories: string[];
  onCategoriesChange: (categories: string[]) => void;
}

function MultiCategoryFilter({ categories, selectedCategories, onCategoriesChange }: MultiCategoryFilterProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleCategory = (categoryId: string) => {
    if (selectedCategories.includes(categoryId)) {
      onCategoriesChange(selectedCategories.filter((id) => id !== categoryId));
    } else {
      onCategoriesChange([...selectedCategories, categoryId]);
    }
  };

  const toggleAll = () => {
    if (selectedCategories.length === categories.length) {
      onCategoriesChange([]);
    } else {
      onCategoriesChange(categories.map((c) => c.id));
    }
  };

  const selectedNames = categories
    .filter((c) => selectedCategories.includes(c.id))
    .map((c) => c.name)
    .slice(0, 2);

  return (
    <div className="relative w-full">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 rounded-lg border border-border bg-card text-card-foreground hover:bg-secondary transition-colors flex items-center justify-between group"
      >
        <div className="flex items-center gap-2 text-left flex-1">
          <span className="text-sm font-medium">
            {selectedCategories.length === 0
              ? 'Select categories'
              : selectedNames.length === 1
                ? selectedNames[0]
                : `${selectedNames[0]} ${selectedCategories.length > 2 ? `+${selectedCategories.length - 1}` : ''}`}
          </span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 p-3 rounded-lg border border-border bg-card shadow-lg z-50 animate-slide-in max-h-64 overflow-y-auto">
          <button
            onClick={toggleAll}
            className="w-full px-3 py-2 rounded-md mb-2 hover:bg-secondary transition-colors text-left text-sm font-medium flex items-center justify-between"
          >
            <span>Select All</span>
            {selectedCategories.length === categories.length && (
              <Check className="w-4 h-4 text-accent" />
            )}
          </button>

          <div className="border-t border-border my-2"></div>

          <div className="space-y-1">
            {categories.map((category) => {
              const IconComponent = getIconComponent(category.icon || 'wrench');
              const isSelected = selectedCategories.includes(category.id);

              return (
                <button
                  key={category.id}
                  onClick={() => toggleCategory(category.id)}
                  className={`w-full px-3 py-2 rounded-md transition-colors text-left text-sm flex items-center gap-2 ${
                    isSelected
                      ? 'bg-accent text-accent-foreground'
                      : 'hover:bg-secondary text-card-foreground'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  <span className="flex-1 font-medium">{category.name}</span>
                  {isSelected && <Check className="w-4 h-4" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default MultiCategoryFilter;
