import React from 'react';
import { XpAppIcon } from '../../icons/XpAppIcon';
import {
  getRenderableFacts,
  type ProjectRecord,
} from './data/types';
import { EvidenceDetails } from './EvidenceDetails';
import { ParameterTable } from './ParameterTable';
import { ProjectImageGallery } from './ProjectImageGallery';
import { ProjectPhotoGallery } from './ProjectPhotoGallery';
import { ProjectVideoPlayer } from './ProjectVideoPlayer';
import { SchematicBlock } from './SchematicBlock';
import { getProjectCategory } from './projectCategories';
import { Ros2ArchExplorer } from '../../showcases/Ros2ArchExplorer';
import { HardwareExplorer } from '../../showcases/HardwareExplorer';
import { AmrDemoViewer } from '../../showcases/AmrDemoViewer';
import { CodeWalkthrough } from '../../showcases/CodeWalkthrough';

export interface ProjectDetailProps {
  project: ProjectRecord;
  onBack: () => void;
}

export const ProjectDetail: React.FC<ProjectDetailProps> = ({ project, onBack }) => {
  const category = getProjectCategory(project.slug);
  const renderableTags = getRenderableFacts(project.tags);
  const renderableLimitations = getRenderableFacts(project.limitations);
  const renderableTests = project.testRecords
    ? getRenderableFacts(project.testRecords)
    : [];

  const [activeShowcase, setActiveShowcase] = React.useState<string>(project.interactiveShowcaseType || '');

  // Reset active showcase if project changes
  React.useEffect(() => {
    setActiveShowcase(project.interactiveShowcaseType || '');
  }, [project.interactiveShowcaseType]);

  const isPrototype =
    project.status.toLowerCase().includes('prototype') ||
    project.status.toLowerCase().includes('in progress');

  return (
    <article className="project-detail" aria-label={`Details for ${project.title}`}>
      {/* Navigation Toolbar */}
      <nav className="project-detail-nav" aria-label="Project detail navigation">
        <button
          type="button"
          className="xp-btn"
          onClick={onBack}
          aria-label="Back to projects catalogue"
        >
          ← Back to Projects
        </button>

        {project.ctaStatus === 'active' && project.repositoryUrl && (
          <a
            href={project.repositoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="xp-btn xp-btn-primary"
            aria-label={`View repository for ${project.title} on GitHub (opens in new tab)`}
          >
            View Repository on GitHub ↗
          </a>
        )}
      </nav>

      {/* Header and Summary */}
      <header className="project-detail-header">
        <div className="project-detail-meta">
          <span className="project-category-badge">{category}</span>
          <span
            className={`project-status-badge ${isPrototype ? 'prototype' : 'verified'}`}
          >
            {project.status}
          </span>
        </div>

        <h1 className="project-detail-title">{project.title}</h1>
        <p className="project-detail-summary">{project.shortSummary}</p>
      </header>

      {/* Autonomous Navigation Status Alert (if applicable) */}
      {project.autonomousNavStatus && (
        <div
          className="projects-alert-box projects-alert-warning"
          role="status"
          aria-label="Navigation development status"
        >
          <span className="projects-alert-icon" aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center' }}>
            <XpAppIcon id="warning" size={16} />
          </span>
          <div>
            <strong>Autonomy Status:</strong> {project.autonomousNavStatus}
          </div>
        </div>
      )}

      {/* Operational Context & Engineering Objectives */}
      {(project.problemStatement || (project.objectives && project.objectives.length > 0)) && (
        <section className="project-section" aria-labelledby="problem-heading">
          <h2 id="problem-heading" className="project-section-heading">
            System Overview &amp; Engineering Objectives
          </h2>
          {project.problemStatement && (
            <div style={{ marginBottom: 10, lineHeight: 1.5, fontSize: 11 }}>
              <strong style={{ color: '#003399' }}>Operational Context: </strong>
              <span>{project.problemStatement}</span>
            </div>
          )}
          {project.objectives && project.objectives.length > 0 && (
            <div>
              <div style={{ fontWeight: 'bold', fontSize: 11, color: '#003399', marginBottom: 4 }}>
                Key Engineering Goals:
              </div>
              <ul className="projects-list">
                {project.objectives.map((obj, i) => (
                  <li key={i} className="projects-list-item">
                    {obj}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* CTA Withheld Notice (for quadruped or flagged repositories) */}
      {project.ctaStatus === 'withheld-pending-documentation-correction' && (
        <div
          className="cta-withheld-notice"
          role="note"
          aria-label="Repository link notice"
        >
          <span className="cta-withheld-icon" aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center' }}>
            <XpAppIcon id="padlock" size={16} />
          </span>
          <div className="cta-withheld-content">
            <span className="cta-withheld-title">Public Repository Link Withheld</span>
            <p className="cta-withheld-text">
              The public repository link for this project is temporarily withheld to ensure all
              published claims strictly align with verified executable code and simulation
              artifacts.
            </p>
          </div>
        </div>
      )}

      {/* Engineering Specifications Table */}
      <section className="project-section" aria-labelledby="specs-heading">
        <h2 id="specs-heading" className="project-section-heading">
          Verified Technical Specifications
        </h2>
        <ParameterTable parameters={project.parameters} />
      </section>

      {/* Engineering Video Demonstrations */}
      {project.videos && project.videos.length > 0 && (
        <section className="project-section" aria-labelledby="videos-heading">
          <h2 id="videos-heading" className="project-section-heading">
            Engineering Video Demonstrations
          </h2>
          <ProjectVideoPlayer videos={project.videos} />
        </section>
      )}

      {/* Project Photographs & Hardware Gallery */}
      {project.photos && project.photos.length > 0 && (
        <section className="project-section" aria-labelledby="photos-heading">
          <h2 id="photos-heading" className="project-section-heading">
            Project Photographs &amp; Hardware Gallery
          </h2>
          <ProjectPhotoGallery photos={project.photos} />
        </section>
      )}

      {/* Visuals / Diagrams / Schematics */}
      {project.images.length > 0 && (
        <section className="project-section" aria-labelledby="visuals-heading">
          <h2 id="visuals-heading" className="project-section-heading">
            Technical Visuals &amp; Diagrams
          </h2>
          <ProjectImageGallery images={project.images} />
        </section>
      )}

      {project.schematic && (
        <section className="project-section" aria-labelledby="schematic-heading">
          <h2 id="schematic-heading" className="project-section-heading">
            System Architecture Schematic
          </h2>
          <SchematicBlock schematic={project.schematic} />
        </section>
      )}

      {/* Hardware BOM */}
      {project.hardwareBOM && project.hardwareBOM.length > 0 && (
        <section className="project-section" aria-labelledby="bom-heading">
          <h2 id="bom-heading" className="project-section-heading">
            Hardware Components &amp; Bill of Materials
          </h2>
          <table className="projects-evidence-table">
            <thead>
              <tr>
                <th scope="col">Subsystem Component</th>
                <th scope="col">Verified Technical Specification</th>
                <th scope="col">Functional Role</th>
              </tr>
            </thead>
            <tbody>
              {project.hardwareBOM.map((item, idx) => (
                <tr key={idx}>
                  <td><strong>{item.name}</strong></td>
                  <td style={{ fontFamily: 'Consolas, monospace', fontSize: 11 }}>{item.spec}</td>
                  <td>{item.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Software Stack */}
      {project.softwareStack && project.softwareStack.length > 0 && (
        <section className="project-section" aria-labelledby="software-heading">
          <h2 id="software-heading" className="project-section-heading">
            Software Architecture &amp; Robotics Middleware
          </h2>
          <ul className="projects-list">
            {project.softwareStack.map((sw, idx) => (
              <li key={idx} className="projects-list-item">
                <strong>{sw.name}</strong>{sw.version ? ` (${sw.version})` : ''}: {sw.role}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Kinematics and Control Formulations */}
      {project.kinematicsAndAlgorithms && project.kinematicsAndAlgorithms.length > 0 && (
        <section className="project-section" aria-labelledby="kinematics-heading">
          <h2 id="kinematics-heading" className="project-section-heading">
            Kinematics, Control &amp; Formulations
          </h2>
          {project.kinematicsAndAlgorithms.map((k, idx) => (
            <div
              key={idx}
              className="projects-alert-box"
              style={{ marginBottom: 8, background: '#f8fafc', borderColor: '#b0c4de' }}
            >
              <div style={{ fontWeight: 'bold', color: '#002277', fontSize: 12 }}>{k.title}</div>
              <div
                style={{
                  fontFamily: 'Consolas, monospace',
                  fontSize: 11,
                  background: '#eef4fb',
                  padding: '4px 8px',
                  borderRadius: 3,
                  margin: '4px 0',
                  color: '#0044aa',
                }}
              >
                {k.formulation}
              </div>
              <div style={{ fontSize: 11, color: '#333' }}>{k.explanation}</div>
            </div>
          ))}
        </section>
      )}

      {/* Safety Interlocks */}
      {project.safetyAndFailsafes && project.safetyAndFailsafes.length > 0 && (
        <section className="project-section" aria-labelledby="safety-heading">
          <h2 id="safety-heading" className="project-section-heading">
            Safety Interlocks, Failsafes &amp; Hazard Mitigation
          </h2>
          <table className="projects-evidence-table">
            <thead>
              <tr>
                <th scope="col">Hazard / Trigger</th>
                <th scope="col">Safety Mechanism</th>
                <th scope="col">Failsafe Action Executed</th>
              </tr>
            </thead>
            <tbody>
              {project.safetyAndFailsafes.map((f, idx) => (
                <tr key={idx}>
                  <td><span style={{ color: '#990000', fontWeight: 'bold' }}>{f.trigger}</span></td>
                  <td>{f.mechanism}</td>
                  <td>{f.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Interactive Demonstration Showcase */}
      {project.interactiveShowcaseType && (
        <section className="project-section" aria-labelledby="showcase-heading">
          <h2 id="showcase-heading" className="project-section-heading">
            Interactive Technical Showcase &amp; Simulation
          </h2>
          {project.slug === 'ros2-mobile-robot' && (
            <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
              <button
                type="button"
                className={`showcase-btn${activeShowcase === 'ros2-arch' ? ' active' : ''}`}
                onClick={() => setActiveShowcase('ros2-arch')}
                style={{ padding: '4px 10px', fontSize: 11, cursor: 'pointer' }}
              >
                ROS 2 Architecture Graph
              </button>
              <button
                type="button"
                className={`showcase-btn${activeShowcase === 'amr-demo' ? ' active' : ''}`}
                onClick={() => setActiveShowcase('amr-demo')}
                style={{ padding: '4px 10px', fontSize: 11, cursor: 'pointer' }}
              >
                2D Kinematics Simulation
              </button>
            </div>
          )}
          {activeShowcase === 'ros2-arch' && <Ros2ArchExplorer />}
          {activeShowcase === 'hardware-explorer' && <HardwareExplorer />}
          {activeShowcase === 'amr-demo' && <AmrDemoViewer />}
          {activeShowcase === 'code-walkthrough' && <CodeWalkthrough />}
        </section>
      )}

      {/* Technical Challenges & Solutions */}
      {project.technicalChallenges && project.technicalChallenges.length > 0 && (
        <section className="project-section" aria-labelledby="challenges-heading">
          <h2 id="challenges-heading" className="project-section-heading">
            Technical Challenges &amp; Engineering Solutions
          </h2>
          {project.technicalChallenges.map((ch, idx) => (
            <div
              key={idx}
              style={{
                background: '#fff',
                border: '1px solid #d4d0c8',
                borderRadius: 3,
                padding: '8px 10px',
                marginBottom: 8,
              }}
            >
              <div style={{ color: '#993300', fontWeight: 'bold', fontSize: 11 }}>Challenge:</div>
              <p style={{ margin: '2px 0 6px 0', fontSize: 11, color: '#222' }}>{ch.challenge}</p>
              <div style={{ color: '#0055aa', fontWeight: 'bold', fontSize: 11 }}>Engineered Solution:</div>
              <p style={{ margin: '2px 0 0 0', fontSize: 11, color: '#222' }}>{ch.solution}</p>
            </div>
          ))}
        </section>
      )}

      {/* Verification, Validation & Test Procedures */}
      {project.validationTests && project.validationTests.length > 0 && (
        <section className="project-section" aria-labelledby="validation-heading">
          <h2 id="validation-heading" className="project-section-heading">
            Verification, Validation &amp; Test Procedures
          </h2>
          <div className="projects-evidence-table-wrapper">
            <table className="projects-evidence-table">
              <thead>
                <tr>
                  <th scope="col">Test Case</th>
                  <th scope="col">Empirical Procedure</th>
                  <th scope="col">Observed Outcome</th>
                </tr>
              </thead>
              <tbody>
                {project.validationTests.map((v, idx) => (
                  <tr key={idx}>
                    <td><strong>{v.testCase}</strong></td>
                    <td>{v.method}</td>
                    <td style={{ color: '#006622', fontWeight: 500 }}>{v.outcome}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Engineering Takeaways & Future Roadmap */}
      {(project.engineeringTakeaways || project.futureRoadmap) && (
        <section className="project-section" aria-labelledby="takeaways-heading">
          <h2 id="takeaways-heading" className="project-section-heading">
            Engineering Takeaways &amp; Future Iterations
          </h2>
          {project.engineeringTakeaways && project.engineeringTakeaways.length > 0 && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontWeight: 'bold', color: '#003399', fontSize: 11, marginBottom: 4 }}>
                Core Architectural Takeaways:
              </div>
              <ul className="projects-list">
                {project.engineeringTakeaways.map((t, i) => (
                  <li key={i} className="projects-list-item">{t}</li>
                ))}
              </ul>
            </div>
          )}
          {project.futureRoadmap && project.futureRoadmap.length > 0 && (
            <div>
              <div style={{ fontWeight: 'bold', color: '#556677', fontSize: 11, marginBottom: 4 }}>
                Technical Roadmap:
              </div>
              <ul className="projects-list">
                {project.futureRoadmap.map((r, i) => (
                  <li key={i} className="projects-list-item">{r}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Architectural Features (Tags) */}
      {renderableTags.length > 0 && (
        <section className="project-section" aria-labelledby="features-heading">
          <h2 id="features-heading" className="project-section-heading">
            Architecture &amp; Subsystems
          </h2>
          <ul className="projects-list">
            {renderableTags.map((tag) => (
              <li key={tag.evidence.evidenceId} className="projects-list-item">
                <strong>{tag.label}:</strong> {tag.value}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Known Limitations */}
      {renderableLimitations.length > 0 && (
        <section className="project-section" aria-labelledby="limitations-heading">
          <h2 id="limitations-heading" className="project-section-heading">
            Technical Scope &amp; Verified Limitations
          </h2>
          <ul className="projects-list">
            {renderableLimitations.map((lim) => (
              <li key={lim.evidence.evidenceId} className="projects-list-item">
                <strong>{lim.label}:</strong> {lim.value}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Self-Reported Test Records */}
      {renderableTests.length > 0 && (
        <section className="project-section" aria-labelledby="tests-heading">
          <h2 id="tests-heading" className="project-section-heading">
            Self-Reported Test Records
          </h2>
          <p className="projects-subtitle">
            The repository&apos;s testing notes record the following experimental outcomes:
          </p>
          <ul className="projects-list">
            {renderableTests.map((test) => (
              <li
                key={test.evidence.evidenceId}
                className="projects-list-item test-neutral-record"
              >
                <strong>{test.label}:</strong> {test.value}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Evidence Traceability Collapsible Disclosure */}
      <section className="project-section" aria-labelledby="evidence-heading">
        <h2 id="evidence-heading" className="project-section-heading">
          Source Audit &amp; Reproducibility
        </h2>
        <EvidenceDetails project={project} />
      </section>
    </article>
  );
};
