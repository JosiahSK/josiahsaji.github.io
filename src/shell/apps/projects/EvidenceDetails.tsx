import React from 'react';
import {
  type EvidenceRef,
  type ProjectRecord,
  getApprovedRepoUrl,
  isRenderableState,
} from './data/types';

export interface EvidenceDetailsProps {
  project: ProjectRecord;
}

export function collectProjectEvidence(project: ProjectRecord): EvidenceRef[] {
  const map = new Map<string, EvidenceRef>();

  function add(ref?: EvidenceRef) {
    if (!ref || !isRenderableState(ref.verificationState)) return;
    const key = `${ref.evidenceId}:${ref.commitHash}:${ref.filePath}:${ref.lineRange ?? ''}`;
    if (!map.has(key)) {
      map.set(key, ref);
    }
  }

  add(project.titleEvidence);
  add(project.shortSummaryEvidence);
  add(project.statusEvidence);
  add(project.autonomousNavStatusEvidence);
  add(project.repositoryEvidence);

  for (const tag of project.tags) {
    add(tag.evidence);
    tag.additionalEvidence?.forEach(add);
  }

  for (const param of project.parameters) {
    add(param.evidence);
    param.additionalEvidence?.forEach(add);
  }

  for (const lim of project.limitations) {
    add(lim.evidence);
    lim.additionalEvidence?.forEach(add);
  }

  if (project.testRecords) {
    for (const test of project.testRecords) {
      add(test.evidence);
      test.additionalEvidence?.forEach(add);
    }
  }

  for (const img of project.images) {
    add(img.evidence);
  }

  return Array.from(map.values());
}

export const EvidenceDetails: React.FC<EvidenceDetailsProps> = ({ project }) => {
  const evidenceList = collectProjectEvidence(project);

  return (
    <details className="projects-evidence-details">
      <summary className="projects-evidence-summary">
        Evidence Traceability &amp; Source Audits ({evidenceList.length} verified citations)
      </summary>

      <div className="projects-evidence-table-wrapper">
        <table className="projects-evidence-table" aria-label="Evidence traceability matrix">
          <thead>
            <tr>
              <th scope="col" style={{ width: '12%' }}>Claim ID</th>
              <th scope="col" style={{ width: '14%' }}>State</th>
              <th scope="col" style={{ width: '28%' }}>Commit SHA</th>
              <th scope="col" style={{ width: '28%' }}>Source File &amp; Lines</th>
              <th scope="col" style={{ width: '18%' }}>Repository</th>
            </tr>
          </thead>
          <tbody>
            {evidenceList.map((ref) => {
              const isSentinel = ref.commitHash === '0000000000000000000000000000000000000000';
              const shortSha = isSentinel ? 'sentinel' : ref.commitHash.slice(0, 7);
              const loc = ref.lineRange ? `${ref.filePath}:${ref.lineRange}` : ref.filePath;
              const approvedUrl = getApprovedRepoUrl(ref.repoId);
              const repoBasename = approvedUrl ? approvedUrl.replace(/^https:\/\/github\.com\//, '') : null;

              return (
                <tr key={`${ref.evidenceId}:${ref.commitHash}:${ref.filePath}:${ref.lineRange ?? ''}`}>
                  <td>
                    <strong>{ref.evidenceId}</strong>
                  </td>
                  <td>
                    <span className={`evidence-state-badge ${ref.verificationState}`}>
                      {ref.verificationState.replace(/-/g, ' ')}
                    </span>
                  </td>
                  <td style={{ wordBreak: 'break-all' }}>
                    <code
                      className="evidence-commit-hash"
                      title={
                        isSentinel
                          ? 'Internal sentinel indicating unreleased prototype codebase without a public Git repository'
                          : `Commit SHA: ${ref.commitHash}`
                      }
                    >
                      {isSentinel ? 'Internal Sentinel (Unreleased Prototype)' : ref.commitHash}
                    </code>
                  </td>
                  <td>
                    <span title={loc}>{loc}</span>
                  </td>
                  <td>
                    {approvedUrl && repoBasename ? (
                      <a
                        href={approvedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#003399', textDecoration: 'none' }}
                      >
                        {repoBasename} ↗
                      </a>
                    ) : (
                      <span style={{ color: '#555555' }}>
                        Repository details temporarily unavailable
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
};
