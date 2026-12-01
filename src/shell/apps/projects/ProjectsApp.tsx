import React, { useEffect, useState } from 'react';
import { useWindowStore } from '../../../os/windowStore';
import { PROJECTS_DATA } from './data/projectsData';
import { ProjectDetail } from './ProjectDetail';
import { ProjectsCatalogue } from './ProjectsCatalogue';
import './projects.css';

export interface ProjectsAppProps {
  initialSlug?: string | null;
}

export const ProjectsApp: React.FC<ProjectsAppProps> = ({ initialSlug = null }) => {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialSlug);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const requestedProjectSlug = useWindowStore((state) => state.requestedProjectSlug);
  const requestProjectDetail = useWindowStore((state) => state.requestProjectDetail);

  useEffect(() => {
    if (requestedProjectSlug !== null) {
      setSelectedSlug(requestedProjectSlug || null);
      requestProjectDetail(null);
    }
  }, [requestedProjectSlug, requestProjectDetail]);

  const selectedProject = selectedSlug
    ? PROJECTS_DATA.find((p) => p.slug === selectedSlug) ?? null
    : null;

  return (
    <div className="projects-app" data-testid="projects-app">
      {selectedProject ? (
        <div className="projects-content">
          <ProjectDetail
            project={selectedProject}
            onBack={() => setSelectedSlug(null)}
          />
        </div>
      ) : (
        <ProjectsCatalogue
          projects={PROJECTS_DATA}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onSelectProject={(slug) => setSelectedSlug(slug)}
        />
      )}
    </div>
  );
};
