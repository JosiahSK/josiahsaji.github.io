import React from 'react';
import { getRenderableFacts, type VerifiedFact } from './data/types';

export interface ParameterTableProps {
  parameters: readonly VerifiedFact[];
}

export const ParameterTable: React.FC<ParameterTableProps> = ({ parameters }) => {
  const renderable = getRenderableFacts(parameters);

  if (renderable.length === 0) {
    return <p className="projects-subtitle">No verified engineering parameters recorded.</p>;
  }

  return (
    <div className="projects-param-table-container">
      <table className="projects-param-table" aria-label="Verified Technical Specifications">
        <thead>
          <tr>
            <th scope="col" style={{ width: '30%' }}>Parameter</th>
            <th scope="col" style={{ width: '45%' }}>Verified Value</th>
            <th scope="col" style={{ width: '25%' }}>Evidence Source</th>
          </tr>
        </thead>
        <tbody>
          {renderable.map((fact) => {
            const loc = fact.evidence.lineRange
              ? `${fact.evidence.filePath}:${fact.evidence.lineRange}`
              : fact.evidence.filePath;
            return (
              <tr key={fact.evidence.evidenceId}>
                <td className="param-name">{fact.label}</td>
                <td className="param-value">{fact.value}</td>
                <td>
                  <span
                    className="param-evidence-badge"
                    title={`Claim: ${fact.evidence.evidenceId} | ${loc}`}
                  >
                    {fact.evidence.evidenceId}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
