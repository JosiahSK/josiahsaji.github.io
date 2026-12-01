import React from 'react';
import { XpAppIcon } from '../../icons/XpAppIcon';
import { CATEGORY_OPTIONS, type CategoryOption } from './projectCategories';

export interface ProjectFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  totalCount: number;
  filteredCount: number;
}

export const ProjectFilters: React.FC<ProjectFiltersProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  totalCount,
  filteredCount,
}) => {
  return (
    <header className="projects-header" role="region" aria-label="Projects Header and Filters">
      <div className="projects-header-top">
        <div className="projects-title-group">
          <span className="projects-app-icon" aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center' }}>
            <XpAppIcon id="projects" size={24} />
          </span>
          <div>
            <h1 className="projects-app-heading">Engineering &amp; Robotics Projects</h1>
            <p className="projects-subtitle">
              Evidence-backed technical portfolio with reproducible source audits.
            </p>
          </div>
        </div>
        <div className="projects-counter" aria-live="polite">
          Showing {filteredCount} of {totalCount} projects
        </div>
      </div>

      <div className="projects-filters">
        <div className="projects-search-bar">
          <div className="projects-search-input-wrapper">
            <input
              type="text"
              className="projects-search-input"
              placeholder="Search projects, specifications, keywords..."
              aria-label="Search projects"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="projects-search-clear-btn"
                aria-label="Clear search"
                title="Clear search"
                onClick={() => onSearchChange('')}
              >
                &times;
              </button>
            )}
          </div>
        </div>

        <nav className="projects-category-pills" aria-label="Filter by project category">
          {CATEGORY_OPTIONS.map((cat: CategoryOption) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                className={`projects-pill-btn${isActive ? ' active' : ''}`}
                aria-pressed={isActive}
                onClick={() => onCategoryChange(cat)}
              >
                {cat}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
