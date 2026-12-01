import React from 'react';
import type { SchematicData, SchematicEdge, SchematicNode } from './data/types';

export interface SchematicBlockProps {
  schematic: SchematicData;
}

interface NodeCoord {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Pre-computed high-legibility layout coordinates for the canonical project schematics.
 */
function getNodeCoordinates(nodes: SchematicNode[]): {
  coords: Record<string, NodeCoord>;
  viewBoxWidth: number;
  viewBoxHeight: number;
} {
  const nodeIds = nodes.map((n) => n.id);
  const coords: Record<string, NodeCoord> = {};

  if (nodeIds.includes('diff-drive-plugin')) {
    // ROS 2 Mobile Robot schematic layout
    coords['rplidar'] = { x: 20, y: 20, w: 190, h: 54 };
    coords['slam-toolbox'] = { x: 260, y: 20, w: 190, h: 54 };
    coords['map-topic'] = { x: 500, y: 20, w: 190, h: 54 };
    coords['twist-mux'] = { x: 20, y: 110, w: 190, h: 54 };
    coords['diff-drive-plugin'] = { x: 260, y: 110, w: 200, h: 54 };
    return { coords, viewBoxWidth: 710, viewBoxHeight: 184 };
  }

  if (nodeIds.includes('pwm-channels')) {
    // ESP32 micro-ROS robot schematic layout
    coords['host-agent'] = { x: 20, y: 20, w: 190, h: 54 };
    coords['esp32-node'] = { x: 260, y: 20, w: 190, h: 54 };
    coords['timeout-failsafe'] = { x: 500, y: 20, w: 200, h: 54 };
    coords['diff-mixer'] = { x: 260, y: 110, w: 190, h: 54 };
    coords['pwm-channels'] = { x: 500, y: 110, w: 220, h: 54 };
    return { coords, viewBoxWidth: 740, viewBoxHeight: 184 };
  }

  if (nodeIds.includes('lifepo4-battery')) {
    // Tilling Robot schematic layout
    coords['lifepo4-battery'] = { x: 15, y: 20, w: 175, h: 54 };
    coords['dc-propulsion-motor'] = { x: 215, y: 20, w: 175, h: 54 };
    coords['chain-transmission'] = { x: 415, y: 20, w: 175, h: 54 };
    coords['rear-drive-wheels'] = { x: 615, y: 20, w: 175, h: 54 };

    coords['throttle-servo-assembly'] = { x: 15, y: 115, w: 185, h: 54 };
    coords['petrol-cultivator-engine'] = { x: 225, y: 115, w: 185, h: 54 };
    coords['rplidar-subsystem'] = { x: 435, y: 115, w: 175, h: 54 };
    coords['gps-subsystem'] = { x: 635, y: 115, w: 165, h: 54 };
    return { coords, viewBoxWidth: 815, viewBoxHeight: 190 };
  }

  // Fallback dynamic grid layout for general schematics
  const cols = Math.min(nodes.length, 3);
  const rows = Math.ceil(nodes.length / cols);
  const colWidth = 200;
  const rowHeight = 75;
  const padding = 20;

  nodes.forEach((node, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    coords[node.id] = {
      x: padding + c * (colWidth + 30),
      y: padding + r * rowHeight,
      w: colWidth,
      h: 52,
    };
  });

  return {
    coords,
    viewBoxWidth: padding * 2 + cols * (colWidth + 30),
    viewBoxHeight: padding * 2 + rows * rowHeight,
  };
}

export const SchematicBlock: React.FC<SchematicBlockProps> = ({ schematic }) => {
  const { coords, viewBoxWidth, viewBoxHeight } = getNodeCoordinates(schematic.nodes);

  return (
    <div className="project-schematic-container" role="region" aria-label="System Data-Flow Schematic">
      <svg
        className="project-schematic-svg"
        viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={schematic.caption}
      >
        <defs>
          <marker
            id="schematic-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 9 5 L 0 9 z" fill="#003399" />
          </marker>
        </defs>

        {/* Directed Edges */}
        {schematic.edges.map((edge: SchematicEdge) => {
          const fromNode = coords[edge.from];
          const toNode = coords[edge.to];
          if (!fromNode || !toNode) return null;

          // Determine start and end anchor points
          let startX = fromNode.x + fromNode.w;
          let startY = fromNode.y + fromNode.h / 2;
          let endX = toNode.x;
          let endY = toNode.y + toNode.h / 2;

          // If target is in the same column or below
          if (fromNode.y < toNode.y && Math.abs(fromNode.x - toNode.x) < 40) {
            startX = fromNode.x + fromNode.w / 2;
            startY = fromNode.y + fromNode.h;
            endX = toNode.x + toNode.w / 2;
            endY = toNode.y;
          } else if (fromNode.y > toNode.y && Math.abs(fromNode.x - toNode.x) < 40) {
            startX = fromNode.x + fromNode.w / 2;
            startY = fromNode.y;
            endX = toNode.x + toNode.w / 2;
            endY = toNode.y + toNode.h;
          } else if (fromNode.x > toNode.x) {
            startX = fromNode.x;
            endX = toNode.x + toNode.w;
          }

          const midX = (startX + endX) / 2;
          const midY = (startY + endY) / 2;

          return (
            <g key={`${edge.from}->${edge.to}:${edge.label ?? ''}`} className="schematic-edge">
              <line
                x1={startX}
                y1={startY}
                x2={endX}
                y2={endY}
                stroke="#003399"
                strokeWidth="1.5"
                markerEnd="url(#schematic-arrow)"
              />
              {edge.label && (
                <text
                  x={midX}
                  y={midY - 4}
                  textAnchor="middle"
                  fill="#002266"
                  fontSize="9"
                  fontFamily="Tahoma, Geneva, sans-serif"
                  fontWeight="bold"
                >
                  {edge.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {schematic.nodes.map((node: SchematicNode) => {
          const c = coords[node.id];
          if (!c) return null;

          return (
            <g key={node.id} className="schematic-node">
              <rect
                x={c.x}
                y={c.y}
                width={c.w}
                height={c.h}
                rx="4"
                ry="4"
                fill="#ffffff"
                stroke="#003399"
                strokeWidth="1.5"
              />
              <text
                x={c.x + c.w / 2}
                y={node.sublabel ? c.y + 20 : c.y + c.h / 2 + 4}
                textAnchor="middle"
                fill="#003399"
                fontSize="11"
                fontFamily="Tahoma, Geneva, sans-serif"
                fontWeight="bold"
              >
                {node.label}
              </text>
              {node.sublabel && (
                <text
                  x={c.x + c.w / 2}
                  y={c.y + 36}
                  textAnchor="middle"
                  fill="#555555"
                  fontSize="9"
                  fontFamily="Tahoma, Geneva, sans-serif"
                >
                  {node.sublabel}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="project-schematic-caption">Figure: {schematic.caption}</p>
    </div>
  );
};
