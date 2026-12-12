import { Search, Tag, X } from 'lucide-react';
import { formatCategoryLabel } from '../../utils/eventHelpers';

// Simple search and category filter bar for Explore Events
function EventFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categories,
  onClearFilters,
  hasActiveFilters,
}) {
  return (
    <section
      aria-label="Filter events"
      className="rounded-card border border-border bg-surface p-4 shadow-card sm:p-5"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        {/* Search by title or location */}
        <div className="relative flex-1">
          <label htmlFor="events-search" className="sr-only">
            Search events by title or location
          </label>
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted">
            <Search className="h-4 w-4" aria-hidden="true" />
          </div>
          <input
            id="events-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by event name or location..."
            className="w-full rounded-button border border-border bg-surface py-2.5 pr-10 pl-10 text-sm text-text placeholder:text-muted transition-colors duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted transition-colors duration-200 hover:text-text"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Category dropdown filter */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-48">
            <label htmlFor="events-category" className="sr-only">
              Filter by category
            </label>
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted">
              <Tag className="h-4 w-4" aria-hidden="true" />
            </div>
            <select
              id="events-category"
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="w-full rounded-button border border-border bg-surface py-2.5 pr-8 pl-10 text-sm text-text transition-colors duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {formatCategoryLabel(category)}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center justify-center gap-1.5 rounded-button border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-muted transition-colors duration-200 hover:text-text"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export default EventFilters;
