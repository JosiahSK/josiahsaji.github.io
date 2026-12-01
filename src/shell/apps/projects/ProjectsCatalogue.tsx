import React, { useMemo } from 'react';
import { XpAppIcon } from '../../icons/XpAppIcon';
import { getRenderableFacts, type ProjectRecord } from './data/types';
import { ProjectCard } from './ProjectCard';
import { ProjectFilters } from './ProjectFilters';
import { getProjectCategory } from './projectCategories';

export interface ProjectsCatalogueProps {
  projects: readonly ProjectRecord[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  onSelectProject: (slug: string) => void;
}

export const ProjectsCatalogue: React.FC<ProjectsCatalogueProps> = ({
  projects,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  onSelectProject,
}) => {
  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return projects.filter((project) => {
      const category = getProjectCategory(project.slug);

      // Category filter
      if (selectedCategory !== 'All' && category !== selectedCategory) {
        return false;
      }

      // Search filter
      if (!q) return true;

      if (project.title.toLowerCase().includes(q)) return true;
      if (project.shortSummary.toLowerCase().includes(q)) return true;
      if (project.status.toLowerCase().includes(q)) return true;
      if (category.toLowerCase().includes(q)) return true;

      for (const tag of getRenderableFacts(project.tags)) {
        if (tag.label.toLowerCase().includes(q) || tag.value.toLowerCase().includes(q)) {
          return true;
        }
      }

      for (const param of getRenderableFacts(project.parameters)) {
        if (param.label.toLowerCase().includes(q) || param.value.toLowerCase().includes(q)) {
          return true;
        }
      }

      return false;
    });
  }, [projects, searchQuery, selectedCategory]);

  function handleResetFilters() {
    onSearchChange('');
    onCategoryChange('All');
  }

  return (
    <>
      <ProjectFilters
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        selectedCategory={selectedCategory}
        onCategoryChange={onCategoryChange}
        totalCount={projects.length}
        filteredCount={filteredProjects.length}
      />

      <main className="projects-content">
        {filteredProjects.length === 0 ? (
          <div className="projects-empty-state" role="status" aria-label="No projects found">
            <span className="projects-empty-icon" aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <XpAppIcon id="search" size={32} />
            </span>
            <h2 className="projects-empty-title">No matching projects found</h2>
            <p className="projects-empty-desc">
              No project records matched your current query or category filter.
            </p>
            <button
              type="button"
              className="xp-btn xp-btn-primary"
              onClick={handleResetFilters}
              style={{ marginTop: '8px' }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="projects-grid" role="region" aria-label="Projects grid">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.slug}
                project={project}
                onSelect={onSelectProject}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
};
