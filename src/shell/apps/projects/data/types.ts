/**
 * Verification state and type definitions for the Projects application data layer.
 *
 * Content rules strictly enforced:
 * - Every public-facing fact carries an EvidenceRef with a full 40-character commit SHA,
 *   repository URL, file path, and verification state.
 * - Facts with state 'needs-owner-confirmation' or 'conflicting-evidence' are NOT
 *   presented in public project facts.
 * - Facts with state 'self-reported-test' must be rendered with neutral recorded wording.
 * - No purged claims may appear anywhere in displayable strings.
 */

// ---------------------------------------------------------------------------
// 1. Verification states and display policies
// ---------------------------------------------------------------------------

export type VerificationState =
  | 'verified-in-code'
  | 'documented-in-repo'
  | 'self-reported-test'
  | 'owner-confirmed'
  | 'needs-owner-confirmation'
  | 'conflicting-evidence';

export type FactDisplayPolicy =
  | 'normal'
  | 'neutral-recorded-wording'
  | 'omit';

/**
 * Maps a verification state to its public rendering display policy.
 */
export function getFactDisplayPolicy(state: VerificationState): FactDisplayPolicy {
  switch (state) {
    case 'verified-in-code':
    case 'documented-in-repo':
    case 'owner-confirmed':
      return 'normal';
    case 'self-reported-test':
      return 'neutral-recorded-wording';
    case 'needs-owner-confirmation':
    case 'conflicting-evidence':
      return 'omit';
  }
}

/**
 * Returns true if a verification state is eligible for public rendering
 * (either with normal display or neutral recorded wording).
 */
export function isRenderableState(state: VerificationState): boolean {
  return getFactDisplayPolicy(state) !== 'omit';
}

// ---------------------------------------------------------------------------
// 2. Evidence Reference & Repository Link Policy
// ---------------------------------------------------------------------------

export type RepoId = 'quadruped' | 'ros2-2wd' | 'esp32' | 'tilling' | 'niva' | 'amr';

/**
 * Link-policy function mapping approved repository IDs to public URLs.
 * The quadruped repository ID strictly has NO mapping.
 */
export function getApprovedRepoUrl(repoId: string): string | null {
  switch (repoId) {
    case 'ros2-2wd':
      return 'https://github.com/JosiahSK/ros2_jazzy_2wd_robot';
    case 'esp32':
      return 'https://github.com/JosiahSK/esp32-microros-2wd-car';
    case 'tilling':
      return 'https://github.com/JosiahSK/autonomous-tilling-robot';
    default:
      return null;
  }
}

export interface EvidenceRef {
  /** Stable claim identifier, e.g. "CLM-QUAD-01", "2WD-TITLE". */
  evidenceId: string;
  /** Canonical repository identifier. */
  repoId: RepoId;
  /** Full 40-character hexadecimal Git commit SHA from the referenced repository. */
  commitHash: string;
  /** Repository-relative file path. */
  filePath: string;
  /** Line range within the file, e.g. "12", "37-41", "105-106". */
  lineRange?: string;
  /** Traceable verification state. */
  verificationState: VerificationState;
}

// ---------------------------------------------------------------------------
// 3. Facts, Images, and Schematics
// ---------------------------------------------------------------------------

export interface VerifiedFact {
  label: string;
  value: string;
  evidence: EvidenceRef;
  /** Optional secondary evidence refs if multiple sources substantiate this fact. */
  additionalEvidence?: EvidenceRef[];
}

export type ImageClassification =
  | 'generated-illustrative-diagram'
  | 'photograph';

export interface ProjectImage {
  /** Path relative to public/ directory, e.g. "assets/projects/quadruped-robot/gait_phase_diagram.png". */
  publicPath: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
  classification: ImageClassification;
  evidence: EvidenceRef;
}

export interface ProjectPhoto {
  /** Path relative to public/ directory, e.g. "images/projects/amr/overview.jpg", or full URL. */
  publicPath: string;
  alt: string;
  caption: string;
  viewType?: string;
  width?: number;
  height?: number;
  fallbackPath?: string;
}

export interface ProjectVideo {
  /** Full URL or relative path to the video file */
  url: string;
  /** Title of the video demonstration */
  title: string;
  /** Descriptive caption explaining what is demonstrated */
  caption: string;
  /** Estimated or recorded duration, e.g. "0:25" */
  duration?: string;
  /** Optional poster image */
  poster?: string;
  /** Optional evidence reference */
  evidence?: EvidenceRef;
}

export interface SchematicNode {
  id: string;
  label: string;
  sublabel?: string;
  evidenceId: string;
}

export interface SchematicEdge {
  from: string;
  to: string;
  label?: string;
  evidenceId: string;
}

export interface SchematicData {
  nodes: SchematicNode[];
  edges: SchematicEdge[];
  caption: string;
}

// ---------------------------------------------------------------------------
// 3.5. Detailed Case Study Structure Types
// ---------------------------------------------------------------------------

export interface CaseStudyHardwareComponent {
  name: string;
  spec: string;
  role: string;
}

export interface CaseStudySoftwareModule {
  name: string;
  version?: string;
  role: string;
}

export interface CaseStudyKinematicsAlgorithm {
  title: string;
  formulation: string;
  explanation: string;
}

export interface CaseStudyCommBus {
  interface: string;
  protocol: string;
  rateOrBaud: string;
  purpose: string;
}

export interface CaseStudySafetyFailsafe {
  trigger: string;
  mechanism: string;
  action: string;
}

export interface CaseStudyImplementationStage {
  stage: string;
  details: string;
}

export interface CaseStudyChallengeSolution {
  challenge: string;
  solution: string;
}

export interface CaseStudyValidationTest {
  testCase: string;
  method: string;
  outcome: string;
}

export interface CaseStudyResultConstraint {
  aspect: string;
  result: string;
  constraint: string;
}

// ---------------------------------------------------------------------------
// 4. Project Record
// ---------------------------------------------------------------------------

export type CtaStatus =
  | 'active'
  | 'withheld-pending-documentation-correction';

export interface ProjectRecord {
  /** Unique project slug, used in routes and asset directories. */
  slug: string;

  /** Formal public title. */
  title: string;
  titleEvidence: EvidenceRef;

  /** One- or two-sentence factual summary suitable for project overview cards. */
  shortSummary: string;
  shortSummaryEvidence: EvidenceRef;

  /** High-level project status. */
  status: string;
  statusEvidence: EvidenceRef;

  /** Optional specific navigation status (e.g. for prototypes with ongoing nav). */
  autonomousNavStatus?: string;
  autonomousNavStatusEvidence?: EvidenceRef;

  /** Categorical tags shown on project cards and summaries. */
  tags: VerifiedFact[];

  /** Verified engineering parameters shown in specifications tables. */
  parameters: VerifiedFact[];

  /** Self-reported test records (rendered with neutral recorded wording). */
  testRecords?: VerifiedFact[];

  /** Known technical limitations and simulation scope boundaries. */
  limitations: VerifiedFact[];

  /** Internal record of conflicting evidence (omitted from public facts). */
  conflictingEvidenceNotes?: VerifiedFact[];

  /** Public GitHub repository URL (optional, omitted when withheld). */
  repositoryUrl?: string;
  repositoryEvidence?: EvidenceRef;

  /** Public call-to-action status. */
  ctaStatus: CtaStatus;

  /** Real image assets (verified diagram or photograph). */
  images: ProjectImage[];

  /** Dedicated project photograph collection stored under public/images/projects/ or linked media. */
  photos?: ProjectPhoto[];

  /** Genuine recorded video demonstrations from GitHub or local assets. */
  videos?: ProjectVideo[];

  /** Inline data-flow schematic for projects without real image assets. */
  schematic?: SchematicData;

  /** Problem statement and operational context. */
  problemStatement?: string;

  /** Key engineering objectives. */
  objectives?: string[];

  /** High-level system architecture description. */
  systemArchitectureOverview?: string;

  /** Bill of Materials & hardware component breakdown. */
  hardwareBOM?: CaseStudyHardwareComponent[];

  /** Software stack and robotics middleware packages. */
  softwareStack?: CaseStudySoftwareModule[];

  /** Mathematical kinematics, control algorithms, and formulations. */
  kinematicsAndAlgorithms?: CaseStudyKinematicsAlgorithm[];

  /** Communication interfaces, baud rates, and bus protocols. */
  communicationBuses?: CaseStudyCommBus[];

  /** Hardware and software failsafes, interlocks, and safety policies. */
  safetyAndFailsafes?: CaseStudySafetyFailsafe[];

  /** Engineering implementation timeline and fabrication steps. */
  implementationStages?: CaseStudyImplementationStage[];

  /** Critical technical hurdles and solutions engineered. */
  technicalChallenges?: CaseStudyChallengeSolution[];

  /** Empirical verification, test procedures, and testbench results. */
  validationTests?: CaseStudyValidationTest[];

  /** Verified empirical results paired with concrete operational boundaries. */
  resultsAndConstraints?: CaseStudyResultConstraint[];

  /** Core takeaways and engineering lessons learned. */
  engineeringTakeaways?: string[];

  /** Technical roadmap and future iterations. */
  futureRoadmap?: string[];

  /** Primary interactive showcase widget type. */
  interactiveShowcaseType?: 'ros2-arch' | 'hardware-explorer' | 'amr-demo' | 'code-walkthrough';
}

// ---------------------------------------------------------------------------
// 5. Utility functions
// ---------------------------------------------------------------------------

/** Filters facts to include only those eligible for public rendering. */
export function getRenderableFacts(facts: readonly VerifiedFact[]): VerifiedFact[] {
  return facts.filter((f) => isRenderableState(f.evidence.verificationState));
}

/**
 * Extracts every public-facing string associated with a project record.
 * Used by regression tests to verify that no prohibited claims or
 * misclassified assertions exist anywhere in the public project representation.
 */
export function getAllDisplayableStrings(project: ProjectRecord): string[] {
  const strings: string[] = [
    project.title,
    project.shortSummary,
    project.status,
  ];

  if (project.autonomousNavStatus) {
    strings.push(project.autonomousNavStatus);
  }

  for (const tag of getRenderableFacts(project.tags)) {
    strings.push(tag.label, tag.value);
  }

  for (const param of getRenderableFacts(project.parameters)) {
    strings.push(param.label, param.value);
  }

  if (project.testRecords) {
    for (const test of getRenderableFacts(project.testRecords)) {
      strings.push(test.label, test.value);
    }
  }

  for (const lim of getRenderableFacts(project.limitations)) {
    strings.push(lim.label, lim.value);
  }

  for (const img of project.images) {
    strings.push(img.alt, img.caption, img.classification);
  }

  if (project.photos) {
    for (const photo of project.photos) {
      strings.push(photo.alt, photo.caption);
      if (photo.viewType) strings.push(photo.viewType);
    }
  }

  if (project.videos) {
    for (const video of project.videos) {
      strings.push(video.title, video.caption);
      if (video.duration) strings.push(video.duration);
    }
  }

  if (project.schematic) {
    strings.push(project.schematic.caption);
    for (const node of project.schematic.nodes) {
      strings.push(node.label);
      if (node.sublabel) strings.push(node.sublabel);
    }
    for (const edge of project.schematic.edges) {
      if (edge.label) strings.push(edge.label);
    }
  }

  if (project.problemStatement) strings.push(project.problemStatement);
  if (project.objectives) strings.push(...project.objectives);
  if (project.systemArchitectureOverview) strings.push(project.systemArchitectureOverview);
  if (project.hardwareBOM) {
    for (const b of project.hardwareBOM) strings.push(b.name, b.spec, b.role);
  }
  if (project.softwareStack) {
    for (const s of project.softwareStack) {
      strings.push(s.name, s.role);
      if (s.version) strings.push(s.version);
    }
  }
  if (project.kinematicsAndAlgorithms) {
    for (const k of project.kinematicsAndAlgorithms) {
      strings.push(k.title, k.formulation, k.explanation);
    }
  }
  if (project.communicationBuses) {
    for (const c of project.communicationBuses) {
      strings.push(c.interface, c.protocol, c.rateOrBaud, c.purpose);
    }
  }
  if (project.safetyAndFailsafes) {
    for (const f of project.safetyAndFailsafes) {
      strings.push(f.trigger, f.mechanism, f.action);
    }
  }
  if (project.implementationStages) {
    for (const st of project.implementationStages) {
      strings.push(st.stage, st.details);
    }
  }
  if (project.technicalChallenges) {
    for (const ch of project.technicalChallenges) {
      strings.push(ch.challenge, ch.solution);
    }
  }
  if (project.validationTests) {
    for (const v of project.validationTests) {
      strings.push(v.testCase, v.method, v.outcome);
    }
  }
  if (project.resultsAndConstraints) {
    for (const r of project.resultsAndConstraints) {
      strings.push(r.aspect, r.result, r.constraint);
    }
  }
  if (project.engineeringTakeaways) strings.push(...project.engineeringTakeaways);
  if (project.futureRoadmap) strings.push(...project.futureRoadmap);

  return strings;
}

/**
 * Returns the primary visual thumbnail for a project card.
 * Prefers the first genuine project photograph; falls back to the first technical diagram/visual.
 * Returns null if no real image asset exists so cards render a clean neutral state without 404 requests.
 */
export function getProjectPrimaryThumbnail(project: ProjectRecord): {
  publicPath: string;
  alt: string;
  viewType?: string;
  fallbackPath?: string;
  isTechnicalVisual?: boolean;
} | null {
  if (project.photos && project.photos.length > 0) {
    const p = project.photos[0];
    if (p) {
      return {
        publicPath: p.publicPath,
        alt: p.alt,
        viewType: p.viewType,
        fallbackPath: p.fallbackPath,
        isTechnicalVisual: false,
      };
    }
  }
  if (project.images && project.images.length > 0) {
    const img = project.images[0];
    if (img) {
      return {
        publicPath: img.publicPath,
        alt: img.alt,
        viewType:
          img.classification === 'generated-illustrative-diagram'
            ? 'Technical Visual'
            : 'Project Visual',
        isTechnicalVisual: img.classification === 'generated-illustrative-diagram',
      };
    }
  }
  return null;
}
