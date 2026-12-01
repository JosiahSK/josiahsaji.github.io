import { describe, expect, it } from 'vitest';
import {
  ALL_COMMIT_SHAS,
  PROJECTS_DATA,
  QUAD_COMMIT,
  ROS2_2WD_COMMIT,
  ESP_COMMIT,
  TILL_COMMIT,
  getAllDisplayableStrings,
  getApprovedRepoUrl,
  getFactDisplayPolicy,
  isRenderableState,
  type ProjectRecord,
  type VerificationState,
} from './projectsData';

// ---------------------------------------------------------------------------
// Prohibited Claim Matchers
// ---------------------------------------------------------------------------

/** Matches any microsecond timing claims in the context of IK / kinematics. */
export function matchesIkMicrosecondClaim(text: string): boolean {
  // Catch "10 µs", "sub-30 us", "25–26 microseconds", "under 10us", "$10\,\mu\text{s}$", etc.
  const regex =
    /\b(under|sub|<)?\s*\d+(\.\d+)?\s*(µs|μs|us|microseconds?)\b|(?:\$?\s*\d+(\.\d+)?\s*(?:\\,)?\s*(?:\\mu|[µμ])\s*(?:\\text\{s\}|s)?\$?|\\mu\\text\{s\})/i;
  return regex.test(text);
}

/** Matches historical 6-8 m usable wireless/detection range claims. */
export function matchesUnsupportedRangeClaim(text: string): boolean {
  return /\b6\s*(-|–|\bto\b)\s*8\s*m\b/i.test(text);
}

/** Matches historical sub-8 ms latency claims. */
export function matchesWirelessLatencyClaim(text: string): boolean {
  return /\b(sub|under|<)?\s*8\s*ms\b/i.test(text);
}

/** Matches active regenerative braking claims. */
export function matchesRegenerativeBrakingClaim(text: string): boolean {
  return /regenerative\s*braking|regen\s*braking/i.test(text);
}

/** Matches unevidenced 15 cm furrow depth claims. */
export function matchesFurrowDepthClaim(text: string): boolean {
  return /\b15\s*cm\b/i.test(text);
}

/** Matches unevidenced 2.4 GHz receiver claims. */
export function matches24GhzReceiverClaim(text: string): boolean {
  return /2\.4\s*GHz\s*(receiver|transceiver|RF|remote|manual\s*override)/i.test(text);
}

/** Matches unevidenced YIP award, selection, or programme claims. */
export function matchesYipClaim(text: string): boolean {
  return /\b(YIP|Young\s*Innovators?(\s*Programme?)?)\b/i.test(text);
}

/** Matches prohibited Nav2 / autonomous navigation claims for the 2WD robot. */
export function matches2WdProhibitedClaim(text: string): boolean {
  // Case-insensitive checks for Nav2, autonomous, costmap, planner, controller stack claims
  if (/\bnav2\b/i.test(text)) return true;
  if (/\bautonomous\b/i.test(text)) return true;
  if (/\bcostmap\b/i.test(text)) return true;
  if (/autonomous\s*navigation/i.test(text)) return true;
  if (/autonomous\s*robot/i.test(text)) return true;
  return false;
}

// ---------------------------------------------------------------------------
// TEST SUITE
// ---------------------------------------------------------------------------

describe('Projects Data Foundation & Integrity', () => {
  it('contains exactly six canonical project records', () => {
    expect(PROJECTS_DATA).toHaveLength(6);
  });

  it('enforces unique slugs across all projects', () => {
    const slugs = PROJECTS_DATA.map((p) => p.slug);
    const uniqueSlugs = new Set(slugs);
    expect(uniqueSlugs.size).toBe(slugs.length);
  });

  it('uses valid full 40-character hexadecimal commit SHAs for all evidence refs', () => {
    const shaRegex = /^[0-9a-f]{40}$/i;
    for (const project of PROJECTS_DATA) {
      expect(project.titleEvidence.commitHash).toMatch(shaRegex);
      expect(project.shortSummaryEvidence.commitHash).toMatch(shaRegex);
      expect(project.statusEvidence.commitHash).toMatch(shaRegex);
      if (project.repositoryEvidence) {
        expect(project.repositoryEvidence.commitHash).toMatch(shaRegex);
      }
      for (const tag of project.tags) {
        expect(tag.evidence.commitHash).toMatch(shaRegex);
      }
      for (const param of project.parameters) {
        expect(param.evidence.commitHash).toMatch(shaRegex);
      }
      for (const lim of project.limitations) {
        expect(lim.evidence.commitHash).toMatch(shaRegex);
      }
      for (const img of project.images) {
        expect(img.evidence.commitHash).toMatch(shaRegex);
      }
    }
  });

  it('maps approved repository URLs while withholding the quadruped and amr mappings', () => {
    const urlRegex = /^https:\/\/github\.com\/JosiahSK\/[a-zA-Z0-9_\-]+$/;
    expect(getApprovedRepoUrl('quadruped')).toBeNull();
    expect(getApprovedRepoUrl('amr')).toBeNull();
    expect(getApprovedRepoUrl('ros2-2wd')).toMatch(urlRegex);
    expect(getApprovedRepoUrl('esp32')).toMatch(urlRegex);
    expect(getApprovedRepoUrl('tilling')).toMatch(urlRegex);

    for (const project of PROJECTS_DATA) {
      expect(['quadruped', 'ros2-2wd', 'esp32', 'tilling', 'niva', 'amr']).toContain(project.titleEvidence.repoId);
      if (project.repositoryUrl) {
        expect(project.repositoryUrl).toMatch(urlRegex);
      }
    }
  });

  it('validates line range syntax where present', () => {
    const lineRangeRegex = /^\d+(-\d+)?(, \d+(-\d+)?)*$/;
    for (const project of PROJECTS_DATA) {
      for (const fact of [...project.tags, ...project.parameters, ...project.limitations]) {
        if (fact.evidence.lineRange) {
          expect(fact.evidence.lineRange).toMatch(lineRangeRegex);
        }
      }
    }
  });

  it('enforces correct FactDisplayPolicy mapping', () => {
    expect(getFactDisplayPolicy('verified-in-code')).toBe('normal');
    expect(getFactDisplayPolicy('documented-in-repo')).toBe('normal');
    expect(getFactDisplayPolicy('owner-confirmed')).toBe('normal');
    expect(getFactDisplayPolicy('self-reported-test')).toBe('neutral-recorded-wording');
    expect(getFactDisplayPolicy('needs-owner-confirmation')).toBe('omit');
    expect(getFactDisplayPolicy('conflicting-evidence')).toBe('omit');

    expect(isRenderableState('verified-in-code')).toBe(true);
    expect(isRenderableState('documented-in-repo')).toBe(true);
    expect(isRenderableState('self-reported-test')).toBe(true);
    expect(isRenderableState('needs-owner-confirmation')).toBe(false);
    expect(isRenderableState('conflicting-evidence')).toBe(false);
  });
});

describe('Global Prohibited Claim Families — Universal Regression Tests', () => {
  it('contains zero IK microsecond execution-time claims across all displayable strings', () => {
    for (const project of PROJECTS_DATA) {
      const strings = getAllDisplayableStrings(project);
      for (const str of strings) {
        expect(
          matchesIkMicrosecondClaim(str),
          `Found prohibited IK microsecond timing claim in "${project.slug}": "${str}"`,
        ).toBe(false);
      }
    }
  });

  it('contains zero unsupported 6-8 m range claims across all displayable strings', () => {
    for (const project of PROJECTS_DATA) {
      const strings = getAllDisplayableStrings(project);
      for (const str of strings) {
        expect(
          matchesUnsupportedRangeClaim(str),
          `Found prohibited 6-8 m range claim in "${project.slug}": "${str}"`,
        ).toBe(false);
      }
    }
  });

  it('contains zero unsupported wireless latency claims across all displayable strings', () => {
    for (const project of PROJECTS_DATA) {
      const strings = getAllDisplayableStrings(project);
      for (const str of strings) {
        expect(
          matchesWirelessLatencyClaim(str),
          `Found prohibited wireless latency claim in "${project.slug}": "${str}"`,
        ).toBe(false);
      }
    }
  });

  it('contains zero regenerative braking claims across all displayable strings', () => {
    for (const project of PROJECTS_DATA) {
      const strings = getAllDisplayableStrings(project);
      for (const str of strings) {
        expect(
          matchesRegenerativeBrakingClaim(str),
          `Found prohibited regenerative braking claim in "${project.slug}": "${str}"`,
        ).toBe(false);
      }
    }
  });

  it('contains zero unevidenced 15 cm furrow depth claims across all displayable strings', () => {
    for (const project of PROJECTS_DATA) {
      const strings = getAllDisplayableStrings(project);
      for (const str of strings) {
        expect(
          matchesFurrowDepthClaim(str),
          `Found prohibited 15 cm furrow depth claim in "${project.slug}": "${str}"`,
        ).toBe(false);
      }
    }
  });

  it('contains zero 2.4 GHz receiver claims across all displayable strings', () => {
    for (const project of PROJECTS_DATA) {
      const strings = getAllDisplayableStrings(project);
      for (const str of strings) {
        expect(
          matches24GhzReceiverClaim(str),
          `Found prohibited 2.4 GHz receiver claim in "${project.slug}": "${str}"`,
        ).toBe(false);
      }
    }
  });

  it('contains zero unevidenced YIP award or selection claims across all displayable strings', () => {
    for (const project of PROJECTS_DATA) {
      const strings = getAllDisplayableStrings(project);
      for (const str of strings) {
        expect(
          matchesYipClaim(str),
          `Found prohibited YIP award / selection claim in "${project.slug}": "${str}"`,
        ).toBe(false);
      }
    }
  });

  it('verifies negative regression fixtures correctly fail the prohibited claim checks', () => {
    // IK timing
    expect(matchesIkMicrosecondClaim('IK executes in under 10 µs')).toBe(true);
    expect(matchesIkMicrosecondClaim('Closed-form analytical IK in sub-30 us')).toBe(true);
    expect(matchesIkMicrosecondClaim('Solves leg joint angles in under 10 microseconds')).toBe(true);
    expect(matchesIkMicrosecondClaim('25–26 µs CPython 3.12 solve time')).toBe(true);
    expect(matchesIkMicrosecondClaim('Analytical IK solved in $10\\,\\mu\\text{s}$')).toBe(true);
    // Range
    expect(matchesUnsupportedRangeClaim('6-8 m usable range in lab testing')).toBe(true);
    expect(matchesUnsupportedRangeClaim('6 to 8 m range observed')).toBe(true);
    // Latency
    expect(matchesWirelessLatencyClaim('sub-8 ms command latency')).toBe(true);
    expect(matchesWirelessLatencyClaim('< 8ms roundtrip time')).toBe(true);
    // Regenerative braking
    expect(matchesRegenerativeBrakingClaim('active regenerative braking on 0V')).toBe(true);
    // Furrow depth
    expect(matchesFurrowDepthClaim('Target furrow depth 15 cm')).toBe(true);
    // 2.4 GHz
    expect(matches24GhzReceiverClaim('2.4 GHz receiver remote failsafe')).toBe(true);
    // YIP
    expect(matchesYipClaim('Selected for YIP 7.0 Innovation Programme')).toBe(true);
  });
});

describe('PROJECT 1 — ROS 2 Quadruped Locomotion Framework', () => {
  const quad = PROJECTS_DATA.find((p) => p.slug === 'quadruped-robot')!;

  it('has the correct public title and status', () => {
    expect(quad.title).toBe('ROS 2 Quadruped Locomotion Framework');
    expect(quad.status).toBe('ROS 2 Implementation & Simulation Configurations Available');
    expect(quad.statusEvidence.verificationState).toBe('documented-in-repo');
  });

  it('verifies 5 gaits in parameters and tags (not 4) with exact duty cycle values', () => {
    const gaitParam = quad.parameters.find((p) => p.label.includes('Gait presets'));
    expect(gaitParam).toBeDefined();
    expect(gaitParam!.value).toContain('Trot (duty 0.50)');
    expect(gaitParam!.value).toContain('Walk (duty 0.75)');
    expect(gaitParam!.value).toContain('Pace (duty 0.50)');
    expect(gaitParam!.value).toContain('Crawl (duty 0.80)');
    expect(gaitParam!.value).toContain('Bound (duty 0.50)');
    expect(gaitParam!.evidence.filePath).toBe('src/quadruped_gait/quadruped_gait/gait_generator.py');
    expect(gaitParam!.evidence.lineRange).toBe('37-41');
    expect(gaitParam!.evidence.verificationState).toBe('verified-in-code');
  });

  it('verifies 12 revolute joints (3 per leg)', () => {
    const jointParam = quad.parameters.find((p) => p.label.includes('articulation'));
    expect(jointParam).toBeDefined();
    expect(jointParam!.value).toContain('12 revolute joints');
    expect(jointParam!.evidence.filePath).toBe('src/quadruped_description/urdf/leg.xacro');
    expect(jointParam!.evidence.verificationState).toBe('verified-in-code');
  });

  it('verifies closed-form analytical IK formulation', () => {
    const ikParam = quad.parameters.find((p) => p.label.includes('Inverse kinematics'));
    expect(ikParam).toBeDefined();
    expect(ikParam!.value).toContain('Closed-form analytical');
    expect(ikParam!.evidence.filePath).toBe('src/quadruped_kinematics/quadruped_kinematics/leg_ik.py');
    expect(ikParam!.evidence.verificationState).toBe('verified-in-code');
  });

  it('verifies 100 Hz locomotion loop rate', () => {
    const loopParam = quad.parameters.find((p) => p.label.includes('Locomotion controller'));
    expect(loopParam).toBeDefined();
    expect(loopParam!.value).toContain('100 Hz');
    expect(loopParam!.evidence.filePath).toBe('src/quadruped_control/scripts/locomotion_controller_node.py');
  });

  it('verifies 200 Hz ros2_control manager and 100 Hz state publish rates', () => {
    const mgrParam = quad.parameters.find((p) => p.label.includes('manager update rate'));
    expect(mgrParam!.value).toBe('200 Hz');
    const pubParam = quad.parameters.find((p) => p.label.includes('state publish rate'));
    expect(pubParam!.value).toBe('100 Hz');
  });

  it('withholds repository CTA link with neutral unavailable status', () => {
    expect(quad.ctaStatus).toBe('withheld-pending-documentation-correction');
    expect(quad.repositoryUrl).toBeUndefined();
  });

  it('includes 11 verified diagrams and CAD visuals classified as generated-illustrative-diagram', () => {
    expect(quad.images).toHaveLength(11);
    for (const img of quad.images) {
      expect(img.classification).toBe('generated-illustrative-diagram');
      expect(img.publicPath).toMatch(/^(?:assets|images)\/projects\/quadruped-robot\//);
      expect(['verified-in-code', 'documented-in-repo']).toContain(img.evidence.verificationState);
    }
  });

  it('contains the unbenchmarked IK performance and simulation validation limitation statements', () => {
    const lim = quad.limitations.find((l) => l.label.includes('IK execution'));
    expect(lim).toBeDefined();
    expect(lim!.value).toBe(
      'The repository implements closed-form analytical 3-DOF inverse kinematics using the law of cosines. Execution-time performance has not been benchmarked.',
    );

    const simLim = quad.limitations.find((l) => l.label.includes('Simulation validation'));
    expect(simLim).toBeDefined();
    expect(simLim!.value).toContain('physics simulator validation datasets and physical hardware test logs are not published');
  });
});

describe('PROJECT 2 — ROS 2 Jazzy 2WD Differential-Drive Teaching Repository', () => {
  const diff2wd = PROJECTS_DATA.find((p) => p.slug === 'ros2-mobile-robot')!;

  it('has the correct public title and status', () => {
    expect(diff2wd.title).toBe('ROS 2 Jazzy 2WD Differential-Drive Teaching Repository');
    expect(diff2wd.status).toBe('ROS 2 Teaching Repository & Simulation Resources');
  });

  it('contains zero Nav2, autonomous, or costmap mentions in ALL displayable strings', () => {
    const displayable = getAllDisplayableStrings(diff2wd);
    for (const str of displayable) {
      expect(
        matches2WdProhibitedClaim(str),
        `Found prohibited claim in 2WD displayable text: "${str}"`,
      ).toBe(false);
    }
  });

  it('verifies 2WD negative test fixtures correctly fail the prohibited claim checks', () => {
    expect(matches2WdProhibitedClaim('Nav2 autonomous navigation pipeline')).toBe(true);
    expect(matches2WdProhibitedClaim('Autonomous robot with laser scan')).toBe(true);
    expect(matches2WdProhibitedClaim('Costmap 2D local and global layers')).toBe(true);
    expect(matches2WdProhibitedClaim('autonomous navigation implemented')).toBe(true);
  });

  it('verifies wheel separation of 0.226 m (not 0.220 m)', () => {
    const separation = diff2wd.parameters.find((p) => p.label.includes('Wheel separation'));
    expect(separation).toBeDefined();
    expect(separation!.value).toContain('0.226 m');
    expect(separation!.value).not.toContain('0.220 m');
    expect(separation!.evidence.filePath).toBe('02_robot_description/urdf/gazebo_control.xacro');
    expect(separation!.evidence.lineRange).toBe('59');
  });

  it('verifies wheel radius of 65 mm and chassis 300 x 200 x 80 mm', () => {
    const radius = diff2wd.parameters.find((p) => p.label.includes('Wheel radius'));
    expect(radius!.value).toContain('65 mm');
    const chassis = diff2wd.parameters.find((p) => p.label.includes('Chassis dimensions'));
    expect(chassis!.value).toContain('300 mm');
    expect(chassis!.value).toContain('200 mm');
    expect(chassis!.value).toContain('80 mm');
  });

  it('verifies SLAM Toolbox online async mapping parameters (50 Hz TF, 5 cm res, 8.0 m max range)', () => {
    const tfParam = diff2wd.parameters.find((p) => p.label.includes('transform publish period'));
    expect(tfParam!.value).toContain('0.02 s (50 Hz');
    const resParam = diff2wd.parameters.find((p) => p.label.includes('resolution'));
    expect(resParam!.value).toContain('0.05 m');
    const rangeParam = diff2wd.parameters.find((p) => p.label.includes('maximum laser range'));
    expect(rangeParam!.value).toContain('8.0 m');
  });

  it('verifies velocity command exercise interface is geometry_msgs/Twist (not TwistStamped) verified in exercise code', () => {
    const twist = diff2wd.parameters.find((p) => p.label.includes('Velocity command'));
    expect(twist).toBeDefined();
    expect(twist!.value).toBe(
      'ROS 2 exercises demonstrate publishing and subscribing to geometry_msgs/msg/Twist messages on /cmd_vel.',
    );
    expect(twist!.value).not.toContain('TwistStamped');
    expect(twist!.evidence.filePath).toBe('01_ros2_basics/exercises/ex1_publisher.py');
    expect(twist!.evidence.lineRange).toBe('14, 24-28');
    expect(twist!.evidence.verificationState).toBe('verified-in-code');
  });

  it('records Gazebo contradiction internally with conflicting-evidence state, omitted from public facts', () => {
    expect(diff2wd.conflictingEvidenceNotes).toBeDefined();
    const gzConflict = diff2wd.conflictingEvidenceNotes!.find((n) => n.label.includes('Gazebo'));
    expect(gzConflict).toBeDefined();
    expect(gzConflict!.evidence.verificationState).toBe('conflicting-evidence');
    expect(isRenderableState(gzConflict!.evidence.verificationState)).toBe(false);
  });
});

describe('PROJECT 3 — ESP32 micro-ROS Wi-Fi Differential-Drive Robot', () => {
  const esp = PROJECTS_DATA.find((p) => p.slug === 'esp32-microros-robot')!;

  it('has the correct public title and status', () => {
    expect(esp.title).toBe('ESP32 micro-ROS Wi-Fi Differential-Drive Robot');
    expect(esp.status).toBe('Firmware Implementation Available');
    expect(esp.statusEvidence.verificationState).toBe('documented-in-repo');
  });

  it('verifies PWM frequency 1000 Hz and 8-bit resolution', () => {
    const freq = esp.parameters.find((p) => p.label.includes('frequency'));
    expect(freq!.value).toContain('1000 Hz');
    expect(freq!.evidence.filePath).toBe('firmware/esp32_microros_2wd/esp32_microros_2wd.ino');
    expect(freq!.evidence.lineRange).toBe('37');

    const res = esp.parameters.find((p) => p.label.includes('resolution'));
    expect(res!.value).toContain('8-bit');
    expect(res!.evidence.lineRange).toBe('38');
  });

  it('verifies GPIO pin assignments (25, 26, 27, 14)', () => {
    const pins = esp.parameters.find((p) => p.label.includes('GPIO'));
    expect(pins!.value).toContain('GPIO 25');
    expect(pins!.value).toContain('26');
    expect(pins!.value).toContain('27');
    expect(pins!.value).toContain('14');
  });

  it('verifies 500 ms command timeout failsafe', () => {
    const timeout = esp.parameters.find((p) => p.label.includes('timeout'));
    expect(timeout!.value).toContain('500 ms');
    expect(timeout!.evidence.lineRange).toBe('34, 148-150');
  });

  it('verifies command message type is geometry_msgs/Twist (un-stamped)', () => {
    const msg = esp.parameters.find((p) => p.label.includes('velocity message'));
    expect(msg!.value).toContain('geometry_msgs/msg/Twist');
    expect(msg!.value).not.toContain('TwistStamped');
  });

  it('does NOT claim specific motor driver models or 7.4V battery models as verified facts', () => {
    const allText = getAllDisplayableStrings(esp).join(' ');
    expect(allText).not.toContain('DRV8833');
    expect(allText).not.toContain('L9110S');
    expect(allText).not.toContain('L298N');
    expect(allText).not.toContain('2S Li-ion');
    expect(allText).not.toContain('7.4 V');
  });
});

describe('PROJECT 4 — Agricultural Tilling Robot Prototype', () => {
  const till = PROJECTS_DATA.find((p) => p.slug === 'tilling-robot')!;

  it('has the correct public title', () => {
    expect(till.title).toBe('Agricultural Tilling Robot Prototype');
  });

  it('strictly contains ZERO verified-in-code facts (documentation repository only)', () => {
    const allEvidence = [
      till.titleEvidence,
      till.shortSummaryEvidence,
      till.statusEvidence,
      ...till.tags.map((t) => t.evidence),
      ...till.parameters.map((p) => p.evidence),
      ...(till.testRecords?.map((r) => r.evidence) ?? []),
      ...till.limitations.map((l) => l.evidence),
    ];

    for (const ev of allEvidence) {
      expect(
        ev.verificationState,
        `Found invalid 'verified-in-code' state in documentation repository for evidenceId: ${ev.evidenceId}`,
      ).not.toBe('verified-in-code');
    }
  });

  it('correctly states autonomous navigation is in progress per testing notes as documented-in-repo', () => {
    expect(till.autonomousNavStatus).toBe(
      "Autonomous navigation work is recorded as in progress in the repository's testing notes.",
    );
    expect(till.autonomousNavStatusEvidence!.verificationState).toBe('documented-in-repo');
    expect(till.autonomousNavStatusEvidence!.filePath).toBe('docs/testing.md');
    expect(till.autonomousNavStatusEvidence!.lineRange).toBe('23');
  });

  it('classifies all self-reported test records under self-reported-test with neutral wording', () => {
    expect(till.testRecords).toBeDefined();
    expect(till.testRecords!.length).toBeGreaterThan(0);
    for (const record of till.testRecords!) {
      expect(record.evidence.verificationState).toBe('self-reported-test');
      expect(record.value).toContain("The repository's testing notes record");
    }
  });

  it('associates the documented servo with engine throttle control (NOT steering)', () => {
    const throttle = till.parameters.find((p) => p.label.includes('throttle'));
    expect(throttle).toBeDefined();
    expect(throttle!.value).toContain('MG995 servo');
    expect(throttle!.value).toContain('throttle');

    // Confirm no steering servo is claimed
    const allText = getAllDisplayableStrings(till).join(' ');
    expect(allText).not.toContain('steering servo');
  });

  it('records the conflicting README autonomy statement internally as conflicting-evidence', () => {
    expect(till.conflictingEvidenceNotes).toBeDefined();
    const navConflict = till.conflictingEvidenceNotes!.find((n) => n.label.includes('Autonomous navigation'));
    expect(navConflict).toBeDefined();
    expect(navConflict!.evidence.verificationState).toBe('conflicting-evidence');
    expect(isRenderableState(navConflict!.evidence.verificationState)).toBe(false);
  });
});

describe('PROJECT 5 — NIVA Wearable Fall Detection System', () => {
  const niva = PROJECTS_DATA.find((p) => p.slug === 'niva')!;

  it('has the correct public title', () => {
    expect(niva.title).toBe('NIVA — Wearable Fall Detection System');
  });

  it('verifies ESP32-C3 microcontroller parameter', () => {
    const mcu = niva.parameters.find((p) => p.label.includes('Microcontroller'));
    expect(mcu).toBeDefined();
    expect(mcu!.value).toContain('ESP32-C3');
  });

  it('verifies MPU6050 sensor parameter', () => {
    const imu = niva.parameters.find((p) => p.label.includes('Inertial'));
    expect(imu).toBeDefined();
    expect(imu!.value).toContain('MPU6050');
  });

  it('verifies active buzzer alert parameter', () => {
    const buzzer = niva.parameters.find((p) => p.label.includes('Alarm'));
    expect(buzzer).toBeDefined();
    expect(buzzer!.value).toContain('Active buzzer');
  });

  it('verifies exact GPIO mapping parameter (SDA GPIO 4, SCL GPIO 5, buzzer GPIO 3, silence button GPIO 2)', () => {
    const pinout = niva.parameters.find((p) => p.label.includes('Pinout'));
    expect(pinout).toBeDefined();
    expect(pinout!.value).toContain('GPIO 4');
    expect(pinout!.value).toContain('GPIO 5');
    expect(pinout!.value).toContain('GPIO 3');
    expect(pinout!.value).toContain('GPIO 2');
  });

  it('verifies silence button and local web diagnostic interface parameters', () => {
    const silence = niva.parameters.find((p) => p.label.includes('Silence'));
    expect(silence).toBeDefined();
    expect(silence!.value).toContain('GPIO 2');

    const web = niva.parameters.find((p) => p.label.includes('Diagnostic Web Interface'));
    expect(web).toBeDefined();
    expect(web!.value).toContain('ESP32-C3');
  });

  it('verifies explicit limitation regarding lack of clinical validation or medical certification', () => {
    const clinicalLimitation = niva.limitations.find((l) => l.label.includes('Clinical'));
    expect(clinicalLimitation).toBeDefined();
    expect(clinicalLimitation!.value).toContain('No clinical validation or medical certification');
  });

  it('contains zero broken photo placeholders while preserving NIVA schematic until photos are uploaded', () => {
    expect(niva.photos).toHaveLength(0);
    expect(niva.images).toHaveLength(0);
    expect(niva.schematic).toBeDefined();
    expect(niva.schematic!.nodes.length).toBeGreaterThan(0);
  });
});

describe('PROJECT 6 — Warehouse Autonomous Mobile Robot (AMR)', () => {
  const amr = PROJECTS_DATA.find((p) => p.slug === 'warehouse-amr')!;

  it('has the correct public title and status', () => {
    expect(amr).toBeDefined();
    expect(amr.title).toBe('Warehouse Autonomous Mobile Robot (AMR)');
    expect(amr.status).toBe('Architecture & Simulation Exploration');
    expect(amr.ctaStatus).toBe('withheld-pending-documentation-correction');
    expect(amr.repositoryUrl).toBeUndefined();
  });

  it('targets ROS 2 Jazzy, Nav2 costmaps, and YOLO destination recognition', () => {
    const middleware = amr.parameters.find((p) => p.label.includes('Middleware'));
    expect(middleware).toBeDefined();
    expect(middleware!.value).toContain('ROS 2 Jazzy');

    const nav = amr.parameters.find((p) => p.label.includes('Navigation'));
    expect(nav).toBeDefined();
    expect(nav!.value).toContain('Nav2');

    const vision = amr.parameters.find((p) => p.label.includes('Visual Destination'));
    expect(vision).toBeDefined();
    expect(vision!.value).toContain('YOLO');
  });

  it('explicitly states physical specifications remain unfinalized design explorations and robot is not physically operational', () => {
    const physical = amr.parameters.find((p) => p.label.includes('Chassis'));
    expect(physical).toBeDefined();
    expect(physical!.value).toContain('unfinalized');
    expect(physical!.value).toContain('not physically operational');

    const limitation = amr.limitations.find((l) => l.label.includes('Physical Prototyping'));
    expect(limitation).toBeDefined();
    expect(limitation!.value).toContain('unfinalized');
    expect(limitation!.value).toContain('not physically operational');
  });

  it('explicitly states ROS 2 Jazzy targeting and lack of ROS 2 Humble implementation', () => {
    const distroLim = amr.limitations.find((l) => l.label.includes('Distribution'));
    expect(distroLim).toBeDefined();
    expect(distroLim!.value).toContain('ROS 2 Jazzy only');
    expect(distroLim!.value).toContain('not implemented on ROS 2 Humble');
  });

  it('uses interactive amr-demo showcase', () => {
    expect(amr.interactiveShowcaseType).toBe('amr-demo');
  });
});

describe('Schematic Graph Data Integrity', () => {
  it('validates graph node IDs and edge linkages for projects with schematics', () => {
    for (const project of PROJECTS_DATA) {
      if (project.schematic) {
        expect(project.schematic.caption).toContain('Illustrative');
        const nodeIds = new Set(project.schematic.nodes.map((n) => n.id));
        expect(nodeIds.size).toBe(project.schematic.nodes.length);

        for (const edge of project.schematic.edges) {
          expect(nodeIds.has(edge.from), `Edge from '${edge.from}' not in nodes`).toBe(true);
          expect(nodeIds.has(edge.to), `Edge to '${edge.to}' not in nodes`).toBe(true);
          expect(edge.evidenceId).toBeDefined();
        }
      }
    }
  });
});
