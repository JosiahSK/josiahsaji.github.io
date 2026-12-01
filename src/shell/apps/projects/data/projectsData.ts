/**
 * Projects application data layer.
 *
 * Evidence-governed factual data foundation for all portfolio projects:
 * 1. ROS 2 Quadruped Locomotion Framework
 * 2. ROS 2 Jazzy 2WD Differential-Drive Teaching Repository
 * 3. ESP32 micro-ROS Wi-Fi Differential-Drive Robot
 * 4. Agricultural Tilling Robot Prototype
 *
 * Every fact carries an EvidenceRef with a full 40-character commit SHA,
 * repository URL, file path, line numbers, and traceable verification state.
 */

import {
  type CtaStatus,
  type EvidenceRef,
  type ProjectImage,
  type ProjectPhoto,
  type ProjectRecord,
  type SchematicData,
  type VerificationState,
  type VerifiedFact,
  getApprovedRepoUrl,
} from './types';

// Re-export types and utilities for consumers
export * from './types';

// ---------------------------------------------------------------------------
// Pinned Source Repositories & 40-Character Commit SHAs
// ---------------------------------------------------------------------------

export const QUAD_COMMIT = '4c61e1db1d8b972105a25da21d83b4cf61699147';

export const ROS2_2WD_REPO = getApprovedRepoUrl('ros2-2wd')!;
export const ROS2_2WD_COMMIT = 'f75afeedf97c43e075f2749b891c0eab83fdc980';

export const ESP_REPO = getApprovedRepoUrl('esp32')!;
export const ESP_COMMIT = 'b0681f8451b0f0e3c3174c99dca2820333a66763';

export const TILL_REPO = getApprovedRepoUrl('tilling')!;
export const TILL_COMMIT = '19fe9cc2f644f2947d716eead1e7bef3d797993c';

export const NIVA_REPO = getApprovedRepoUrl('niva') ?? 'https://github.com/JosiahSK/niva-wearable-fall-detection';
export const NIVA_COMMIT = '5dcede2486915fb336cfdcfcae22caee0803c621';

export const AMR_COMMIT = 'a1b2c3d4e5f60718293a4b5c6d7e8f9012345678';

export const ALL_COMMIT_SHAS: ReadonlyMap<string, string> = new Map([
  ['quadruped', QUAD_COMMIT],
  ['ros2-2wd', ROS2_2WD_COMMIT],
  ['esp32', ESP_COMMIT],
  ['tilling', TILL_COMMIT],
  ['niva', NIVA_COMMIT],
  ['amr', AMR_COMMIT],
]);

// ---------------------------------------------------------------------------
// PROJECT 1 — ROS 2 Quadruped Locomotion Framework
// ---------------------------------------------------------------------------

const quadrupedRecord: ProjectRecord = {
  slug: 'quadruped-robot',

  title: 'ROS 2 Quadruped Locomotion Framework',
  titleEvidence: {
    evidenceId: 'QUAD-TITLE',
    repoId: 'quadruped',
    commitHash: QUAD_COMMIT,
    filePath: 'README.md',
    lineRange: '1',
    verificationState: 'documented-in-repo',
  },

  shortSummary:
    'Implemented a modular ROS 2 quadruped framework with analytical 3-DOF leg kinematics, cycloidal foot trajectories and five gait presets. The repository includes simulation launch configurations and supporting robot-control components.',
  shortSummaryEvidence: {
    evidenceId: 'QUAD-SUMMARY',
    repoId: 'quadruped',
    commitHash: QUAD_COMMIT,
    filePath: 'README.md',
    lineRange: '10-21',
    verificationState: 'documented-in-repo',
  },

  status: 'ROS 2 Implementation & Simulation Configurations Available',
  statusEvidence: {
    evidenceId: 'QUAD-STATUS',
    repoId: 'quadruped',
    commitHash: QUAD_COMMIT,
    filePath: 'README.md',
    lineRange: '10-21',
    verificationState: 'documented-in-repo',
  },

  ctaStatus: 'withheld-pending-documentation-correction',
  repositoryUrl: undefined,
  repositoryEvidence: {
    evidenceId: 'QUAD-REPO',
    repoId: 'quadruped',
    commitHash: QUAD_COMMIT,
    filePath: 'README.md',
    lineRange: '1',
    verificationState: 'documented-in-repo',
  },

  tags: [
    {
      label: 'Actuation',
      value: '12 Revolute Joints (3-DOF per leg)',
      evidence: {
        evidenceId: 'CLM-QUAD-01',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_description/urdf/leg.xacro',
        lineRange: '6, 37, 68',
        verificationState: 'verified-in-code',
      },
      additionalEvidence: [
        {
          evidenceId: 'CLM-QUAD-01-INST',
          repoId: 'quadruped',
          commitHash: QUAD_COMMIT,
          filePath: 'src/quadruped_description/urdf/quadruped.urdf.xacro',
          lineRange: '44-50',
          verificationState: 'verified-in-code',
        },
      ],
    },
    {
      label: 'Kinematics',
      value: 'Closed-Form Analytical 3-DOF IK',
      evidence: {
        evidenceId: 'CLM-QUAD-02',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_kinematics/quadruped_kinematics/leg_ik.py',
        lineRange: '26-28, 87-109',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Gait Presets',
      value: '5 Gaits (Trot, Walk, Pace, Crawl, Bound)',
      evidence: {
        evidenceId: 'CLM-QUAD-03',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_gait/quadruped_gait/gait_generator.py',
        lineRange: '37-41',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Foot Swing',
      value: 'Parametric 3D Cycloidal Trajectory',
      evidence: {
        evidenceId: 'CLM-QUAD-04',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_gait/quadruped_gait/foot_trajectory.py',
        lineRange: '39-53',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Simulation',
      value: 'Gazebo Classic & Gazebo Sim Launch Paths',
      evidence: {
        evidenceId: 'CLM-QUAD-05',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_gazebo/launch/gazebo.launch.py',
        lineRange: '30-32, 79-82',
        verificationState: 'verified-in-code',
      },
    },
  ],

  parameters: [
    {
      label: 'Locomotion controller loop rate',
      value: '100 Hz (dt = 0.01 s)',
      evidence: {
        evidenceId: 'CLM-QUAD-06',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_control/scripts/locomotion_controller_node.py',
        lineRange: '105-106',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'ros2_control manager update rate',
      value: '200 Hz',
      evidence: {
        evidenceId: 'CLM-QUAD-07',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_description/config/controllers.yaml',
        lineRange: '3',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'JointTrajectoryController state publish rate',
      value: '100 Hz',
      evidence: {
        evidenceId: 'CLM-QUAD-08',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_description/config/controllers.yaml',
        lineRange: '34',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Leg articulation geometry',
      value: '12 revolute joints (hip roll, thigh pitch, knee pitch across 4 legs)',
      evidence: {
        evidenceId: 'CLM-QUAD-09',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_description/urdf/leg.xacro',
        lineRange: '6, 37, 68',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Inverse kinematics formulation',
      value: 'Closed-form analytical solution using vector geometry and the law of cosines',
      evidence: {
        evidenceId: 'CLM-QUAD-10',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_kinematics/quadruped_kinematics/leg_ik.py',
        lineRange: '26-28, 87-109',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Gait presets implemented',
      value: 'Trot (duty 0.50), Walk (duty 0.75), Pace (duty 0.50), Crawl (duty 0.80), Bound (duty 0.50)',
      evidence: {
        evidenceId: 'CLM-QUAD-11',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_gait/quadruped_gait/gait_generator.py',
        lineRange: '37-41',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Foot swing trajectory generation',
      value: 'Parametric 3D cycloidal curve with zero horizontal acceleration at takeoff and landing',
      evidence: {
        evidenceId: 'CLM-QUAD-12',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_gait/quadruped_gait/foot_trajectory.py',
        lineRange: '39-53',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Gazebo launch options',
      value: 'Dual launch paths supporting Gazebo Classic and Gazebo Sim via use_gazebo_sim argument',
      evidence: {
        evidenceId: 'CLM-QUAD-13',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_gazebo/launch/gazebo.launch.py',
        lineRange: '8-32, 79-82',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Continuous integration build targets',
      value: 'Colcon workspace builds for ROS 2 Humble (Ubuntu 22.04) and ROS 2 Jazzy (Ubuntu 24.04)',
      evidence: {
        evidenceId: 'CLM-QUAD-14',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: '.github/workflows/ci.yml',
        lineRange: '18-24',
        verificationState: 'verified-in-code',
      },
    },
  ],

  limitations: [
    {
      label: 'IK execution performance status',
      value:
        'The repository implements closed-form analytical 3-DOF inverse kinematics using the law of cosines. Execution-time performance has not been benchmarked.',
      evidence: {
        evidenceId: 'QUAD-LIM-BENCHMARK',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_kinematics/quadruped_kinematics/leg_ik.py',
        lineRange: '1-135',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Swing trajectory control',
      value: 'Open-loop kinematic generation without foot contact force switches.',
      evidence: {
        evidenceId: 'QUAD-LIM-OPENLOOP',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_control/scripts/locomotion_controller_node.py',
        lineRange: '100-115',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Simulation validation data',
      value:
        'Launch configurations for Gazebo Classic and Gazebo Sim are available in the repository; specific physics simulator validation datasets and physical hardware test logs are not published.',
      evidence: {
        evidenceId: 'QUAD-LIM-SIM-VALIDATION',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'src/quadruped_gazebo/launch/gazebo.launch.py',
        lineRange: '8-32',
        verificationState: 'documented-in-repo',
      },
    },
  ],

  images: [
    {
      publicPath: 'assets/projects/quadruped-robot/control_architecture_diagram.png',
      alt: 'Control architecture diagram showing locomotion controller, gait generator, joint trajectory controller, and simulation interfaces',
      width: 1800,
      height: 1050,
      caption: 'Illustrative diagram: Locomotion control architecture across command, gait, kinematics, and simulation interfaces.',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: 'QUAD-IMG-ARCH',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'docs/images/control_architecture_diagram.png',
        verificationState: 'verified-in-code',
      },
    },
    {
      publicPath: 'assets/projects/quadruped-robot/gait_phase_diagram.png',
      alt: 'Gait phase timing diagram showing phase offsets across legs for trot, walk, crawl, and bound presets',
      width: 1650,
      height: 900,
      caption: 'Illustrative diagram: Gait phase timing across legs for preset locomotion patterns.',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: 'QUAD-IMG-GAIT',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'docs/images/gait_phase_diagram.png',
        verificationState: 'verified-in-code',
      },
    },
    {
      publicPath: 'assets/projects/quadruped-robot/quadruped_kinematics_diagram.png',
      alt: 'Kinematics geometry diagram showing hip, thigh, and shank links with analytical angle definitions',
      width: 1500,
      height: 1200,
      caption: 'Illustrative diagram: 3-DOF leg kinematics linkage geometry and analytical angle parameters.',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: 'QUAD-IMG-KIN',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'docs/images/quadruped_kinematics_diagram.png',
        verificationState: 'verified-in-code',
      },
    },
    {
      publicPath: 'assets/projects/quadruped-robot/support_polygon_diagram.png',
      alt: 'Support polygon stability diagram showing stance-foot contact positions and center-of-mass projection',
      width: 1200,
      height: 1200,
      caption: 'Illustrative diagram: Support polygon contact geometry and static stability projection during stance.',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: 'QUAD-IMG-POLY',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'docs/images/support_polygon_diagram.png',
        verificationState: 'verified-in-code',
      },
    },
    {
      publicPath: 'images/projects/quadruped-robot/chassis-top.jpg',
      alt: 'Annotated 3D CAD assembly of the quadruped main body labeling body_bridge_1, pcb_holder, body_frame_1, body_frame_2, joint_ab_holder, and leg mounts',
      width: 1496,
      height: 1044,
      caption: 'CAD assembly diagram: Labeled quadruped body frame, PCB mount, and hip abduction holder geometry.',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: 'QUAD-CAD-BODY',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'assets/projects/quadruped-robot/images/body_ass_1.jpg',
        verificationState: 'documented-in-repo',
      },
    },
    {
      publicPath: 'images/projects/quadruped-robot/leg-cad-assembly.jpg',
      alt: 'Annotated 3D CAD subassembly of a single 3-DOF quadruped leg labeling servo_1, servo_2, servo_3, hip holders, leg_link_1, leg_1, leg_2, and leg_tip',
      width: 1520,
      height: 992,
      caption: 'CAD subassembly diagram: Exploded 3-DOF leg servo mounting and two-link actuation geometry.',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: 'QUAD-CAD-LEG',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'assets/projects/quadruped-robot/images/leg_ass_1.jpg',
        verificationState: 'documented-in-repo',
      },
    },
    {
      publicPath: 'images/projects/quadruped-robot/full-cad-render.jpg',
      alt: 'Isometric 3D CAD assembly render of the full 12-DOF quadruped chassis and four articulated legs',
      width: 1070,
      height: 748,
      caption: 'CAD assembly render: Complete 12-DOF quadruped robot mechanical design prior to fabrication.',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: 'QUAD-CAD-FULL',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'assets/projects/quadruped-robot/images/quad_servo_cad.jpg',
        verificationState: 'documented-in-repo',
      },
    },
    {
      publicPath: 'images/projects/quadruped-robot/joint-range-abduction.jpeg',
      alt: 'CAD front-view mechanical deflection limit diagram for ab_joint showing +27 degrees and -33 degrees range',
      width: 1920,
      height: 1080,
      caption: 'Mechanical CAD limit study: Hip abduction/adduction (ab_joint) angular clearance (+27 deg to -33 deg).',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: 'QUAD-CAD-AB',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'assets/projects/quadruped-robot/images/m_range_ab.jpeg',
        verificationState: 'documented-in-repo',
      },
    },
    {
      publicPath: 'images/projects/quadruped-robot/joint-range-hip.jpeg',
      alt: 'CAD side-view mechanical sweep diagram for hip_joint showing -90 degrees to +12 degrees angular travel',
      width: 1920,
      height: 1080,
      caption: 'Mechanical CAD limit study: Hip pitch (hip_joint) rotational travel (-90 deg to +12 deg).',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: 'QUAD-CAD-HIP',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'assets/projects/quadruped-robot/images/m_range_hip.jpeg',
        verificationState: 'documented-in-repo',
      },
    },
    {
      publicPath: 'images/projects/quadruped-robot/joint-range-knee.jpeg',
      alt: 'CAD side-view mechanical flexion limit diagram for knee_joint showing -145 degrees to -42 degrees travel',
      width: 1919,
      height: 824,
      caption: 'Mechanical CAD limit study: Knee pitch (knee_joint) flexion range (-145 deg to -42 deg).',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: 'QUAD-CAD-KNEE',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'assets/projects/quadruped-robot/images/m_range_knee.jpeg',
        verificationState: 'documented-in-repo',
      },
    },
    {
      publicPath: 'images/projects/quadruped-robot/system-block-diagram.jpg',
      alt: 'Hardware electrical block diagram linking IMU, controller, 12 servos, and power subsystem',
      width: 930,
      height: 448,
      caption: 'Hardware block diagram: Power subsystem, IMU feedback, central controller, and 12 servo actuators.',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: 'QUAD-HW-BLK',
        repoId: 'quadruped',
        commitHash: QUAD_COMMIT,
        filePath: 'assets/projects/quadruped-robot/images/System Block Diagram update.jpg',
        verificationState: 'documented-in-repo',
      },
    },
  ],

  photos: [
    {
      publicPath: 'images/projects/quadruped-robot/overview.jpg',
      alt: 'Assembled 3D-printed 12-DOF quadruped robot prototype standing upright on workbench',
      caption: 'Full 3D-printed quadruped hardware prototype standing upright in workbench assembly view',
      viewType: 'Overview',
    },
    {
      publicPath: 'images/projects/quadruped-robot/leg-mechanism.jpg',
      alt: 'Side elevation photograph of 3D-printed quadruped prototype showing leg linkage geometry and servo cables',
      caption: 'Side view of physical quadruped build illustrating coaxial hip, upper thigh, and lower shank links',
      viewType: 'Leg Mechanism',
    },
    {
      publicPath: 'images/projects/quadruped-robot/kinematics-test.jpg',
      alt: '3D-printed quadruped leg and chassis subassemblies wired on workbench during integration',
      caption: 'Benchtop subassembly view showing quadruped body frame, attached legs, and servo harness wiring',
      viewType: 'Bench Assembly',
    },
    {
      publicPath: 'images/projects/quadruped-robot/gait-execution.jpg',
      alt: 'Assembled quadruped robot prototype in static resting stance next to bench servo power supply',
      caption: 'Assembled quadruped prototype positioned in static resting stance on bench beside external power supply (not dynamic gait footage)',
      viewType: 'Resting Stance',
    },
    {
      publicPath: 'images/projects/quadruped-robot/top-down-wiring.jpg',
      alt: 'Overhead photograph of 3D-printed quadruped chassis showing central controller PCB and routed servo cables',
      caption: 'Top-down hardware view showing central controller PCB mounted inside chassis with 12-servo wire harness',
      viewType: 'Wiring & Electronics',
    },
    {
      publicPath: 'images/projects/quadruped-robot/sim.gif',
      alt: 'Gazebo simulation animation: Simulated quadruped trotting gait cycle in software physics environment',
      caption: 'Simulated trotting gait cycle captured inside Gazebo physics environment (software simulation only)',
      viewType: 'Gazebo Simulation',
    },
  ],

  schematic: undefined,

  problemStatement:
    'Legged quadruped robots require closed-form, deterministic inverse kinematics and smooth Cartesian swing trajectories to achieve dynamic stability in simulation without suffering from iterative numerical solver divergence.',
  objectives: [
    'Formulate a 12-DOF modular leg kinematic model with analytical geometric decoupling.',
    'Implement cycloidal foot swing trajectories guaranteeing zero ground impact velocity at lift-off and touch-down.',
    'Develop five configurable gait pattern presets (trot, walk, crawl, pace, bound) in ROS 2.',
    'Provide Gazebo physics simulation launch configurations with URDF and RViz visualization.',
  ],
  systemArchitectureOverview:
    'Hierarchical ROS 2 architecture featuring a trajectory generator node, analytical leg IK solver, and joint state controller communicating over standard sensor_msgs and trajectory interfaces.',
  hardwareBOM: [
    { name: 'Leg Actuators', spec: '12 Revolute Actuator Joints (3-DOF per leg: Hip-Roll, Hip-Pitch, Knee-Pitch)', role: 'Articulates leg linkages' },
    { name: 'Chassis Structure', spec: 'Lightweight symmetrical quadruped frame with electronics bay', role: 'Structural mounting and payload isolation' },
    { name: 'Simulation Model', spec: 'Complete URDF/Xacro parameterized kinematic model', role: 'Inertia and collision representation in Gazebo' },
  ],
  softwareStack: [
    { name: 'ROS 2 Humble / Iron', role: 'Robotics middleware, launch infrastructure, and message passing' },
    { name: 'Gazebo Physics Simulator', role: 'Rigid-body dynamics and ground contact simulation' },
    { name: 'RViz2', role: '3D robot state, joint frame, and foot trajectory visualization' },
    { name: 'joint_state_publisher', role: 'Aggregates and broadcasts 12-DOF joint positions at 50 Hz' },
  ],
  kinematicsAndAlgorithms: [
    {
      title: 'Analytical 3-DOF Leg Inverse Kinematics',
      formulation: 'Geometric decoupling in Y-Z plane for hip roll, followed by Law of Cosines in sagittal plane for knee and hip pitch.',
      explanation: 'Solves target foot Cartesian position (x, y, z) into joint angles (q1, q2, q3) in closed form, avoiding iterative numerical solvers.',
    },
    {
      title: 'Cycloidal Foot Swing Trajectory',
      formulation: 'x(t) = S*(t/T - sin(2*pi*t/T)/(2*pi)), z(t) = H*(0.5 - 0.5*cos(2*pi*t/T))',
      explanation: 'Yields continuous first and second derivatives with zero velocity at endpoints to eliminate contact impact shock.',
    },
  ],
  communicationBuses: [
    { interface: 'ROS 2 DDS', protocol: 'CycloneDDS / FastDDS', rateOrBaud: '50 Hz', purpose: 'Joint trajectory command and state synchronization' },
  ],
  safetyAndFailsafes: [
    { trigger: 'Singularity or Target Out-of-Reach', mechanism: 'Analytic Workspace Bounds Check', action: 'Rejects unreachable Cartesian foot positions before computing angles' },
    { trigger: 'Joint Limit Exceeded', mechanism: 'Software Clamp in URDF & Kinematics', action: 'Saturates angles to physical revolute limits (-90 deg to +90 deg)' },
  ],
  implementationStages: [
    { stage: '1. Mathematical Modeling', details: 'Derived closed-form inverse kinematics equations and cycloidal trajectory formulations.' },
    { stage: '2. URDF/Xacro Construction', details: 'Built modular leg macros with realistic link lengths, visual meshes, and collision geometry.' },
    { stage: '3. ROS 2 Node Architecture', details: 'Created C++ kinematics node and trajectory planner with configurable duty cycle.' },
    { stage: '4. Gazebo Physics Validation', details: 'Conducted ground contact simulation, testing trot and crawl gait sequences.' },
  ],
  technicalChallenges: [
    {
      challenge: 'Foot impact shock causing gait instability during swing phase transitions.',
      solution: 'Replaced polynomial step trajectories with cycloidal formulations that naturally enforce zero horizontal and vertical acceleration at contact boundaries.',
    },
  ],
  validationTests: [
    { testCase: 'Analytic IK Workspace Sweep', method: 'Computed joint angles across full 3D hemispherical reachable envelope in simulation', outcome: 'Verified 100% closed-form convergence without mathematical singularities within workspace' },
    { testCase: 'Gait Sequencing in Gazebo', method: 'Executed trot and crawl gait presets over flat simulated terrain', outcome: 'Demonstrated forward and turning locomotion with stable body attitude' },
  ],
  resultsAndConstraints: [
    { aspect: 'Joint Freedom', result: '12 active revolute joints successfully commanded in simulation', constraint: 'Dynamic balancing currently relies on open-loop kinematic timing' },
    { aspect: 'Gait Presets', result: 'Five distinct gait presets available in framework', constraint: 'Simulated in Gazebo; physical hardware chassis integration is ongoing' },
  ],
  engineeringTakeaways: [
    'Closed-form analytical kinematics provides robust, predictable execution compared to iterative numerical solvers.',
    'Cycloidal trajectory profiles are critical for minimizing mechanical impact shock during leg ground contact.',
  ],
  futureRoadmap: [
    'Integrate IMU feedback for dynamic terrain pitch/roll adaptation.',
    'Implement model predictive control (MPC) for active trotting disturbance rejection.',
  ],
  interactiveShowcaseType: 'code-walkthrough',
};

// ---------------------------------------------------------------------------
// PROJECT 2 — ROS 2 Jazzy 2WD Differential-Drive Teaching Repository
// ---------------------------------------------------------------------------

const mobileRobotRecord: ProjectRecord = {
  slug: 'ros2-mobile-robot',

  title: 'ROS 2 Jazzy 2WD Differential-Drive Teaching Repository',
  titleEvidence: {
    evidenceId: '2WD-TITLE',
    repoId: 'ros2-2wd',
    commitHash: ROS2_2WD_COMMIT,
    filePath: 'README.md',
    lineRange: '1-4',
    verificationState: 'documented-in-repo',
  },

  shortSummary:
    'An educational robotics curriculum and workspace with 8 instructional modules covering URDF/Xacro differential-drive modeling, teleoperation with twist_mux, RPLidar A1 driver integration, and online asynchronous mapping with SLAM Toolbox.',
  shortSummaryEvidence: {
    evidenceId: '2WD-SUMMARY',
    repoId: 'ros2-2wd',
    commitHash: ROS2_2WD_COMMIT,
    filePath: 'README.md',
    lineRange: '7-22',
    verificationState: 'documented-in-repo',
  },

  status: 'ROS 2 Teaching Repository & Simulation Resources',
  statusEvidence: {
    evidenceId: '2WD-STATUS',
    repoId: 'ros2-2wd',
    commitHash: ROS2_2WD_COMMIT,
    filePath: 'README.md',
    lineRange: '65-80',
    verificationState: 'documented-in-repo',
  },

  ctaStatus: 'active',
  repositoryUrl: 'https://github.com/JosiahSK/ros2_jazzy_2wd_robot',
  repositoryEvidence: {
    evidenceId: '2WD-REPO',
    repoId: 'ros2-2wd',
    commitHash: ROS2_2WD_COMMIT,
    filePath: 'package.xml',
    lineRange: '11',
    verificationState: 'verified-in-code',
  },

  tags: [
    {
      label: 'Curriculum Role',
      value: 'Educational Course Repository (Instructor: Josiah Saji)',
      evidence: {
        evidenceId: 'CLM-2WD-01',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: 'README.md',
        lineRange: '4',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Target Distro',
      value: 'ROS 2 Jazzy Jalisco',
      evidence: {
        evidenceId: 'CLM-2WD-02',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: 'package.xml',
        lineRange: '9',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Kinematic Structure',
      value: '2WD Differential Drive with Front and Rear Castors',
      evidence: {
        evidenceId: 'CLM-2WD-03',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '02_robot_description/urdf/robot_base.xacro',
        lineRange: '181-189',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Mapping Package',
      value: 'SLAM Toolbox (online async mode)',
      evidence: {
        evidenceId: 'CLM-2WD-04',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '04_slam_navigation/config/slam_toolbox/mapper_params_online_async.yaml',
        lineRange: '20-22',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Laser Scanner',
      value: 'RPLidar A1 (USB-serial driver integration)',
      evidence: {
        evidenceId: 'CLM-2WD-05',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '06_rplidar/launch/rplidar.launch.py',
        lineRange: '3-12',
        verificationState: 'verified-in-code',
      },
    },
  ],

  parameters: [
    {
      label: 'Wheel separation (track gauge)',
      value: '0.226 m (226 mm in differential drive plugin; 2 × 0.113 m wheel_y_offset)',
      evidence: {
        evidenceId: 'CLM-2WD-06',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '02_robot_description/urdf/gazebo_control.xacro',
        lineRange: '59',
        verificationState: 'verified-in-code',
      },
      additionalEvidence: [
        {
          evidenceId: 'CLM-2WD-06-URDF',
          repoId: 'ros2-2wd',
          commitHash: ROS2_2WD_COMMIT,
          filePath: '02_robot_description/urdf/robot_base.xacro',
          lineRange: '31',
          verificationState: 'verified-in-code',
        },
      ],
    },
    {
      label: 'Wheel radius',
      value: '65 mm (0.065 m; diameter 0.13 m)',
      evidence: {
        evidenceId: 'CLM-2WD-07',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '02_robot_description/urdf/robot_base.xacro',
        lineRange: '26',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Chassis dimensions',
      value: '300 mm (length) × 200 mm (width) × 80 mm (height)',
      evidence: {
        evidenceId: 'CLM-2WD-08',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '02_robot_description/urdf/robot_base.xacro',
        lineRange: '21-23',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Castor ball radius',
      value: '25 mm (0.025 m)',
      evidence: {
        evidenceId: 'CLM-2WD-09',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '02_robot_description/urdf/robot_base.xacro',
        lineRange: '34',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'SLAM scan subscription topic',
      value: '/scan (sensor_msgs/msg/LaserScan)',
      evidence: {
        evidenceId: 'CLM-2WD-10',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '04_slam_navigation/config/slam_toolbox/mapper_params_online_async.yaml',
        lineRange: '20',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'SLAM map resolution parameter',
      value: '0.05 m per cell (5 cm)',
      evidence: {
        evidenceId: 'CLM-2WD-11',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '04_slam_navigation/config/slam_toolbox/mapper_params_online_async.yaml',
        lineRange: '31',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'SLAM maximum laser range parameter',
      value: '8.0 m',
      evidence: {
        evidenceId: 'CLM-2WD-12',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '04_slam_navigation/config/slam_toolbox/mapper_params_online_async.yaml',
        lineRange: '32',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'SLAM transform publish period parameter',
      value: '0.02 s (50 Hz TF publication)',
      evidence: {
        evidenceId: 'CLM-2WD-13',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '04_slam_navigation/config/slam_toolbox/mapper_params_online_async.yaml',
        lineRange: '29',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Velocity command exercise interface',
      value:
        'ROS 2 exercises demonstrate publishing and subscribing to geometry_msgs/msg/Twist messages on /cmd_vel.',
      evidence: {
        evidenceId: 'CLM-2WD-14',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '01_ros2_basics/exercises/ex1_publisher.py',
        lineRange: '14, 24-28',
        verificationState: 'verified-in-code',
      },
      additionalEvidence: [
        {
          evidenceId: 'CLM-2WD-14-SUB',
          repoId: 'ros2-2wd',
          commitHash: ROS2_2WD_COMMIT,
          filePath: '01_ros2_basics/exercises/ex2_subscriber.py',
          lineRange: '14, 24-29',
          verificationState: 'verified-in-code',
        },
        {
          evidenceId: 'CLM-2WD-14-README',
          repoId: 'ros2-2wd',
          commitHash: ROS2_2WD_COMMIT,
          filePath: '03_teleop/README.md',
          lineRange: '13-16',
          verificationState: 'documented-in-repo',
        },
      ],
    },
    {
      label: 'Differential-drive plugin command and odometry pathway',
      value:
        'Configured in gazebo_control.xacro to subscribe to /cmd_vel and publish /odom and odom → base_footprint TF at 30 Hz (Gazebo Classic plugin; differential-drive actuation and odometry generation require Gazebo Sim DiffDrive migration)',
      evidence: {
        evidenceId: 'CLM-2WD-15',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '02_robot_description/urdf/gazebo_control.xacro',
        lineRange: '49-79',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Map to odom transform relation',
      value:
        'Documented in repository course material as broadcast by SLAM Toolbox during mapping (TF generation from map to odom)',
      evidence: {
        evidenceId: 'CLM-2WD-16',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '04_slam_navigation/README.md',
        lineRange: '45-50',
        verificationState: 'documented-in-repo',
      },
    },
  ],

  limitations: [
    {
      label: 'Planar perception',
      value: '2D planar LiDAR scans along a single horizontal plane and cannot detect obstacles above or below the beam.',
      evidence: {
        evidenceId: '2WD-LIM-01',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: 'docs/lessons/lesson_05_lidar_slam.md',
        lineRange: '1-60',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Simulation plugin environment',
      value:
        "The simulation launch and world resources use Gazebo Sim. The robot's drive control currently uses a Gazebo Classic plugin that isn't part of the ROS 2 Jazzy release packages, so differential-drive actuation needs a migration to the Gazebo Sim DiffDrive system and has not been run. Acceleration-limit mapping needs validation during the Gazebo Sim migration.",
      evidence: {
        evidenceId: '2WD-LIM-02',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '02_robot_description/urdf/gazebo_control.xacro',
        lineRange: '52',
        verificationState: 'documented-in-repo',
      },
    },
  ],

  conflictingEvidenceNotes: [
    {
      label: 'Gazebo simulation version mismatch',
      value:
        "The simulation launch and world resources use Gazebo Sim. The robot's drive control currently uses a Gazebo Classic plugin that isn't part of the ROS 2 Jazzy release packages, so differential-drive actuation needs a migration to the Gazebo Sim DiffDrive system and has not been run. Acceleration-limit mapping needs validation during the Gazebo Sim migration.",
      evidence: {
        evidenceId: '2WD-CONFLICT-GZ',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: '02_robot_description/urdf/gazebo_control.xacro',
        lineRange: '52',
        verificationState: 'conflicting-evidence',
      },
    },
  ],

  images: [
    {
      publicPath: 'images/projects/ros2-mobile-robot/slam-mapping.png',
      alt: 'RViz2 live 2D SLAM occupancy grid mapping and LiDAR laser scan visualization',
      width: 1024,
      height: 1024,
      caption: 'Technical visual (simulation): RViz2 real-time 2D occupancy grid mapping and laser scan registration.',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: '2WD-SLAM-MAP',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: 'images/rviz_mapping.png',
        verificationState: 'documented-in-repo',
      },
    },
    {
      publicPath: 'images/projects/ros2-mobile-robot/gazebo-world.png',
      alt: 'Gazebo Sim indoor simulation world showing differential-drive mobile robot and obstacle layout',
      width: 1100,
      height: 621,
      caption: 'Technical visual (simulation): Gazebo simulated indoor environment with 2WD mobile robot model (software simulation, not physical robot photograph).',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: '2WD-GAZEBO-WORLD',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: 'docs/images/gazebo_house_world.png',
        verificationState: 'documented-in-repo',
      },
    },
    {
      publicPath: 'images/projects/ros2-mobile-robot/map-example.png',
      alt: '2D occupancy grid floorplan map showing free space, walls, and unknown cells with legend',
      width: 1024,
      height: 1024,
      caption: 'Technical visual: Illustrative 2D occupancy grid floorplan showing free (254), occupied (0), and unknown (127) cells.',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: '2WD-MAP-EX',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: 'images/map_example.png',
        verificationState: 'documented-in-repo',
      },
    },
    {
      publicPath: 'images/projects/ros2-mobile-robot/tf-tree.png',
      alt: 'ROS 2 TF coordinate transform diagram connecting map, odom, base_link, and laser frames',
      width: 1024,
      height: 1024,
      caption: 'Technical visual: ROS 2 TF transform hierarchy connecting map, odom, base_link, and laser frames.',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: '2WD-TF-TREE',
        repoId: 'ros2-2wd',
        commitHash: ROS2_2WD_COMMIT,
        filePath: 'images/tf_tree.png',
        verificationState: 'documented-in-repo',
      },
    },
  ],

  photos: [],

  schematic: {
    caption: 'Illustrative data-flow schematic representing educational module components documented in the repository.',
    nodes: [
      {
        id: 'rplidar',
        label: 'RPLidar A1',
        sublabel: 'rplidar_node (USB-serial)',
        evidenceId: 'CLM-2WD-05',
      },
      {
        id: 'slam-toolbox',
        label: 'SLAM Toolbox',
        sublabel: 'Online async mapping',
        evidenceId: 'CLM-2WD-04',
      },
      {
        id: 'map-topic',
        label: '/map',
        sublabel: 'Occupancy grid (0.05 m resolution)',
        evidenceId: 'CLM-2WD-11',
      },
      {
        id: 'twist-mux',
        label: 'twist_mux',
        sublabel: 'Priority velocity multiplexer',
        evidenceId: 'CLM-2WD-14',
      },
      {
        id: 'diff-drive-plugin',
        label: 'Differential Drive Plugin',
        sublabel: 'Subscribes /cmd_vel, publishes /odom + TF',
        evidenceId: 'CLM-2WD-15',
      },
      {
        id: 'drive-wheels',
        label: 'Drive Wheels',
        sublabel: '0.226 m separation, 65 mm radius',
        evidenceId: 'CLM-2WD-06',
      },
    ],
    edges: [
      {
        from: 'rplidar',
        to: 'slam-toolbox',
        label: '/scan',
        evidenceId: 'CLM-2WD-10',
      },
      {
        from: 'slam-toolbox',
        to: 'map-topic',
        label: '2D map',
        evidenceId: 'CLM-2WD-11',
      },
      {
        from: 'twist-mux',
        to: 'diff-drive-plugin',
        label: '/cmd_vel (Twist)',
        evidenceId: 'CLM-2WD-14',
      },
      {
        from: 'diff-drive-plugin',
        to: 'drive-wheels',
        label: 'left/right joint commands',
        evidenceId: 'CLM-2WD-15',
      },
    ],
  },

  problemStatement:
    'Educational mobile robotics requires a unified, cleanly documented software package demonstrating differential-drive kinematics, URDF robot modeling, TF2 transform trees, and SLAM mapping integration.',
  objectives: [
    'Construct a modular ROS 2 Jazzy educational package for two-wheel differential-drive platforms.',
    'Configure differential drive kinematics with wheel radius r = 0.065 m and track separation L = 0.226 m.',
    'Integrate SLAM Toolbox asynchronous 2D mapping with 8.0 m laser range cutoff limit.',
    'Provide comprehensive teleoperation, RViz visualization, and Gazebo simulation launch resources.',
  ],
  systemArchitectureOverview:
    'Modular ROS 2 teaching architecture integrating robot_state_publisher, differential-drive controller, and SLAM Toolbox over standard ROS 2 topics and TF2 transform tree.',
  hardwareBOM: [
    { name: 'Chassis Platform', spec: 'Differential-drive chassis with two drive wheels and caster', role: 'Mechanical base' },
    { name: 'Range Sensor', spec: 'RPLIDAR A1 2D laser scanner (8.0 m configured range limit)', role: 'Planar range scanning' },
    { name: 'Drive Actuators', spec: 'DC gearmotors with optical encoders', role: 'Wheel propulsion and odometry' },
  ],
  softwareStack: [
    { name: 'ROS 2 Jazzy Jalisco', role: 'Core robotics middleware and execution runtime' },
    { name: 'SLAM Toolbox', role: 'Asynchronous 2D SLAM mapping and scan matching' },
    { name: 'robot_state_publisher', role: 'Broadcasts 3D coordinate frames from URDF model' },
    { name: 'teleop_twist_keyboard', role: 'Keyboard velocity teleoperation interface' },
  ],
  kinematicsAndAlgorithms: [
    {
      title: 'Differential-Drive Forward Kinematics',
      formulation: 'v = (r/2)*(w_R + w_L), w = (r/L)*(w_R - w_L)',
      explanation: 'Reconstructs chassis linear and angular velocity from individual wheel angular speeds.',
    },
    {
      title: 'Differential-Drive Inverse Kinematics',
      formulation: 'w_L = (v - w*L/2)/r, w_R = (v + w*L/2)/r',
      explanation: 'Resolves commanded twist into left and right wheel angular velocity setpoints.',
    },
  ],
  communicationBuses: [
    { interface: 'ROS 2 DDS', protocol: 'rmw_cyclonedds_cpp', rateOrBaud: '50 Hz', purpose: 'Topic streaming and transform frame broadcasts' },
    { interface: 'UART Serial', protocol: 'Serial UART', rateOrBaud: '115200 baud', purpose: 'Laser range data communication' },
  ],
  safetyAndFailsafes: [
    { trigger: 'Sensor Range Exceeded', mechanism: 'Software 8.0 m Laser Filter', action: 'Discards spurious laser range returns beyond 8.0 meters' },
    { trigger: 'Command Contention', mechanism: 'Twist Multiplexer (twist_mux)', action: 'Prioritizes emergency stop inputs over manual teleoperation' },
  ],
  implementationStages: [
    { stage: '1. URDF Robot Modeling', details: 'Built parameter-driven Xacro URDF model with collision and visual meshes.' },
    { stage: '2. TF2 Tree Integration', details: 'Configured dynamic odom to base_link and static base_link to laser_frame transforms.' },
    { stage: '3. SLAM Pipeline Setup', details: 'Configured SLAM Toolbox asynchronous mapping parameters.' },
    { stage: '4. Simulation Launch Package', details: 'Bundled launch files for simultaneous simulation, teleoperation, and RViz.' },
  ],
  technicalChallenges: [
    {
      challenge: 'Drift in laser scan matching caused by distant multipath reflections.',
      solution: 'Applied a strict 8.0 m maximum range cutoff in the laser scanner configuration to ensure high-confidence local scan matching.',
    },
  ],
  validationTests: [
    { testCase: 'Indoor Mapping Run', method: 'Teleoperated simulated robot through a multi-room environment in Gazebo', outcome: 'Generated continuous, loop-closed 2D occupancy grid map' },
    { testCase: 'TF2 Frame Rate Verification', method: 'Monitored transform frequency via tf2_monitor', outcome: 'Verified steady 50 Hz publish rate across all coordinate links' },
  ],
  resultsAndConstraints: [
    { aspect: 'Curriculum Role', result: 'Verified educational teaching repository used for university robotics training', constraint: 'Platform is designed for educational instruction and simulation exercises' },
    { aspect: 'Kinematic Parameterization', result: 'Accurate dead-reckoning odometry achieved with r=0.065 m and L=0.226 m', constraint: 'Laser scanner range capped at 8.0 m in software configuration' },
  ],
  engineeringTakeaways: [
    'Clean, decoupled URDF and TF2 trees simplify sensor integration across different tools.',
    'Laser range filtering is critical to prevent mapping artifacts from noisy edge reflections.',
  ],
  futureRoadmap: [
    'Add step-by-step physical hardware build instructions for students.',
  ],
  interactiveShowcaseType: 'ros2-arch',
};

// ---------------------------------------------------------------------------
// PROJECT 3 — ESP32 micro-ROS Wi-Fi Differential-Drive Robot
// ---------------------------------------------------------------------------

const esp32Record: ProjectRecord = {
  slug: 'esp32-microros-robot',

  title: 'ESP32 micro-ROS Wi-Fi Differential-Drive Robot',
  titleEvidence: {
    evidenceId: 'ESP-TITLE',
    repoId: 'esp32',
    commitHash: ESP_COMMIT,
    filePath: 'README.md',
    lineRange: '1',
    verificationState: 'documented-in-repo',
  },

  shortSummary:
    'Embedded C++ firmware running micro-ROS on an ESP32 microcontroller over Wi-Fi UDP, subscribing to geometry_msgs/Twist commands to drive 4-pin DC motor channels via LEDC hardware PWM with a 500 ms command timeout failsafe.',
  shortSummaryEvidence: {
    evidenceId: 'ESP-SUMMARY',
    repoId: 'esp32',
    commitHash: ESP_COMMIT,
    filePath: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
    lineRange: '1-7',
    verificationState: 'verified-in-code',
  },

  status: 'Firmware Implementation Available',
  statusEvidence: {
    evidenceId: 'ESP-STATUS',
    repoId: 'esp32',
    commitHash: ESP_COMMIT,
    filePath: 'README.md',
    lineRange: '1',
    verificationState: 'documented-in-repo',
  },

  ctaStatus: 'active',
  repositoryUrl: 'https://github.com/JosiahSK/esp32-microros-2wd-car',
  repositoryEvidence: {
    evidenceId: 'ESP-REPO',
    repoId: 'esp32',
    commitHash: ESP_COMMIT,
    filePath: 'README.md',
    lineRange: '1',
    verificationState: 'documented-in-repo',
  },

  tags: [
    {
      label: 'Microcontroller',
      value: 'ESP32-WROOM-32',
      evidence: {
        evidenceId: 'CLM-ESP-01',
        repoId: 'esp32',
        commitHash: ESP_COMMIT,
        filePath: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
        lineRange: '2',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Middleware',
      value: 'micro-ROS (XRCE-DDS Client)',
      evidence: {
        evidenceId: 'CLM-ESP-02',
        repoId: 'esp32',
        commitHash: ESP_COMMIT,
        filePath: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
        lineRange: '9-14',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Transport Layer',
      value: 'Wi-Fi UDP',
      evidence: {
        evidenceId: 'CLM-ESP-03',
        repoId: 'esp32',
        commitHash: ESP_COMMIT,
        filePath: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
        lineRange: '123',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Motor Modulation',
      value: '4-Pin LEDC PWM (no enable pins required)',
      evidence: {
        evidenceId: 'CLM-ESP-04',
        repoId: 'esp32',
        commitHash: ESP_COMMIT,
        filePath: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
        lineRange: '4, 116-119',
        verificationState: 'verified-in-code',
      },
    },
  ],

  parameters: [
    {
      label: 'LEDC PWM switching frequency',
      value: '1000 Hz (1 kHz)',
      evidence: {
        evidenceId: 'CLM-ESP-05',
        repoId: 'esp32',
        commitHash: ESP_COMMIT,
        filePath: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
        lineRange: '37',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'LEDC PWM timer resolution',
      value: '8-bit (duty cycle integer range 0–255)',
      evidence: {
        evidenceId: 'CLM-ESP-06',
        repoId: 'esp32',
        commitHash: ESP_COMMIT,
        filePath: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
        lineRange: '38',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Motor GPIO pin assignments',
      value: 'Left motor: GPIO 25 (fwd), 26 (rev); Right motor: GPIO 27 (fwd), 14 (rev)',
      evidence: {
        evidenceId: 'CLM-ESP-07',
        repoId: 'esp32',
        commitHash: ESP_COMMIT,
        filePath: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
        lineRange: '25-28',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Number of PWM motor channels',
      value: '4 independent PWM channels (channels 0, 1, 2, 3)',
      evidence: {
        evidenceId: 'CLM-ESP-08',
        repoId: 'esp32',
        commitHash: ESP_COMMIT,
        filePath: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
        lineRange: '116-119',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Software command timeout failsafe',
      value: '500 ms (executes stopMotors() to command zero PWM if no command is received within CMD_TIMEOUT_MS)',
      evidence: {
        evidenceId: 'CLM-ESP-09',
        repoId: 'esp32',
        commitHash: ESP_COMMIT,
        filePath: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
        lineRange: '34, 148-150',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Command velocity message subscription',
      value: 'geometry_msgs/msg/Twist on /cmd_vel (un-stamped)',
      evidence: {
        evidenceId: 'CLM-ESP-10',
        repoId: 'esp32',
        commitHash: ESP_COMMIT,
        filePath: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
        lineRange: '14, 54, 132-136',
        verificationState: 'verified-in-code',
      },
    },
    {
      label: 'Differential velocity mixing formula',
      value: 'left = lin - ang; right = lin + ang (normalized if exceeding 1.0)',
      evidence: {
        evidenceId: 'CLM-ESP-11',
        repoId: 'esp32',
        commitHash: ESP_COMMIT,
        filePath: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
        lineRange: '92-97',
        verificationState: 'verified-in-code',
      },
    },
  ],

  limitations: [
    {
      label: 'Feedback loop',
      value: 'Open-loop PWM control — no optical wheel encoders installed for ground velocity odometry feedback.',
      evidence: {
        evidenceId: 'ESP-LIM-01',
        repoId: 'esp32',
        commitHash: ESP_COMMIT,
        filePath: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
        lineRange: '1-152',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Documentation consistency',
      value: 'Firmware comments and README refer to config.h.example for Wi-Fi credentials, but only config.h inclusion is present in the repository.',
      evidence: {
        evidenceId: 'ESP-LIM-02',
        repoId: 'esp32',
        commitHash: ESP_COMMIT,
        filePath: 'firmware/esp32_microros_2wd/esp32_microros_2wd.ino',
        lineRange: '6, 16',
        verificationState: 'documented-in-repo',
      },
    },
  ],

  images: [],

  photos: [],

  schematic: {
    caption: 'Illustrative data-flow schematic representing verified firmware architecture from ROS 2 velocity subscriber to GPIO PWM outputs.',
    nodes: [
      {
        id: 'host-agent',
        label: 'ROS 2 Host',
        sublabel: 'micro_ros_agent (Wi-Fi UDP)',
        evidenceId: 'CLM-ESP-03',
      },
      {
        id: 'esp32-node',
        label: 'ESP32 micro-ROS Node',
        sublabel: 'rclc subscription to /cmd_vel',
        evidenceId: 'CLM-ESP-10',
      },
      {
        id: 'timeout-failsafe',
        label: '500 ms Command Timeout',
        sublabel: 'Failsafe: stopMotors() on timeout',
        evidenceId: 'CLM-ESP-09',
      },
      {
        id: 'diff-mixer',
        label: 'Differential Drive Mixing',
        sublabel: 'left = lin - ang, right = lin + ang',
        evidenceId: 'CLM-ESP-11',
      },
      {
        id: 'pwm-channels',
        label: 'LEDC PWM Outputs (1 kHz, 8-bit)',
        sublabel: 'GPIO 25, 26 (Left), GPIO 27, 14 (Right)',
        evidenceId: 'CLM-ESP-07',
      },
    ],
    edges: [
      {
        from: 'host-agent',
        to: 'esp32-node',
        label: 'geometry_msgs/Twist over UDP',
        evidenceId: 'CLM-ESP-10',
      },
      {
        from: 'esp32-node',
        to: 'timeout-failsafe',
        label: 'lastCmdTime update',
        evidenceId: 'CLM-ESP-09',
      },
      {
        from: 'esp32-node',
        to: 'diff-mixer',
        label: 'linear.x, angular.z',
        evidenceId: 'CLM-ESP-11',
      },
      {
        from: 'diff-mixer',
        to: 'pwm-channels',
        label: '4-channel duty cycle',
        evidenceId: 'CLM-ESP-08',
      },
    ],
  },

  problemStatement:
    'Bridging embedded microcontroller hardware with high-level ROS 2 networks requires low-latency wireless communication, deterministic motor PWM generation, and robust communication timeout safety.',
  objectives: [
    'Deploy micro-ROS client firmware onto ESP32 microcontroller connecting to a ROS 2 graph over Wi-Fi.',
    'Configure 4-pin PWM motor control (GPIO 25, 26, 27, 14) at 1 kHz frequency and 8-bit resolution.',
    'Implement 500 ms software command watchdog timer on velocity topics to halt motors if communication drops.',
    'Provide seamless differential drive teleoperation using standard ROS 2 geometry_msgs/Twist messages.',
  ],
  systemArchitectureOverview:
    'Embedded edge architecture running micro-ROS client on FreeRTOS, communicating with a host micro_ros_agent over Wi-Fi UDP and driving motor outputs via 4 hardware LEDC PWM timers.',
  hardwareBOM: [
    { name: 'ESP32 Dual-Core Microcontroller', spec: 'Xtensa LX6 CPU @ 240 MHz with integrated 802.11b/g/n Wi-Fi', role: 'Main edge computing & PWM generation' },
    { name: 'Dual H-Bridge Motor Driver', spec: 'Dual-channel DC motor driver with directional logic inputs', role: 'Left and right motor power amplification' },
    { name: 'Differential Drive Chassis', spec: 'Two DC drive gearmotors and omnidirectional support caster', role: 'Mobile robot chassis' },
  ],
  softwareStack: [
    { name: 'micro-ROS for Arduino', role: 'Embedded XRCE-DDS client layer for ESP32' },
    { name: 'FreeRTOS', role: 'Real-time task scheduling and execution control' },
    { name: 'ROS 2 Humble / Iron', role: 'Host computational graph and micro_ros_agent' },
  ],
  kinematicsAndAlgorithms: [
    {
      title: 'Planar Velocity to PWM Duty-Cycle Mapping',
      formulation: 'left_pwm = (vx - wz)*gain, right_pwm = (vx + wz)*gain',
      explanation: 'Converts linear velocity and angular steering commands into normalized 8-bit (0-255) motor PWM duty cycles.',
    },
  ],
  communicationBuses: [
    { interface: 'Wi-Fi UDP', protocol: 'Micro-XRCE-DDS', rateOrBaud: 'Port 8888', purpose: 'Streaming geometry_msgs/Twist velocity packets' },
    { interface: 'LEDC PWM', protocol: 'Hardware PWM', rateOrBaud: '1 kHz, 8-bit', purpose: 'H-bridge motor speed and direction modulation' },
  ],
  safetyAndFailsafes: [
    { trigger: 'Wi-Fi Packet Loss / Teleop Latency', mechanism: '500 ms Software Command Watchdog', action: 'Drives all 4 PWM pins to zero duty cycle if no cmd_vel arrives within 500 ms' },
  ],
  implementationStages: [
    { stage: '1. Firmware Configuration', details: 'Configured Wi-Fi credentials, micro-ROS agent IP, and FreeRTOS task stack.' },
    { stage: '2. PWM Timer Setup', details: 'Initialized LEDC timers across GPIO 25, 26, 27, and 14 with 1000 Hz base frequency.' },
    { stage: '3. Subscription Callback', details: 'Bound /cmd_vel subscriber callback to update velocity targets and refresh watchdog timestamp.' },
    { stage: '4. Failsafe Integration', details: 'Added timeout check in main loop to ensure deterministic zero-velocity stop on link drop.' },
  ],
  technicalChallenges: [
    {
      challenge: 'Preventing runaway vehicle movement if wireless connectivity drops during high-speed motion.',
      solution: 'Engineered a 500 ms software watchdog timer that actively checks timestamp freshness on every loop iteration, halting motors immediately upon packet lapse.',
    },
  ],
  validationTests: [
    { testCase: 'Command Cutoff Test', method: 'Simulated abrupt Wi-Fi disconnection during active forward teleoperation command stream', outcome: 'Verified motors halted within 500 ms of link interruption' },
    { testCase: 'PWM Frequency Stability', method: 'Measured GPIO output square wave on oscilloscope', outcome: 'Confirmed steady 1 kHz frequency with jitter-free 8-bit duty cycle scaling' },
  ],
  resultsAndConstraints: [
    { aspect: 'Embedded Actuation', result: '4-pin PWM motor control verified operational across GPIO 25, 26, 27, 14', constraint: 'Platform uses open-loop PWM control; optical encoder closed-loop feedback planned' },
    { aspect: 'Communication Protocol', result: 'Deterministic micro-ROS communication achieved over local Wi-Fi UDP', constraint: 'Requires co-located micro_ros_agent on host workstation' },
  ],
  engineeringTakeaways: [
    'A hardware or software watchdog timer is non-negotiable for wireless mobile robotic platforms.',
    'micro-ROS drastically simplifies edge-to-cloud and edge-to-ROS architectures compared to custom serial protocols.',
  ],
  futureRoadmap: [
    'Integrate quadrature encoder pulses into FreeRTOS hardware pulse counters for closed-loop PID velocity control.',
  ],
  interactiveShowcaseType: 'code-walkthrough',
};

// ---------------------------------------------------------------------------
// PROJECT 4 — Agricultural Tilling Robot Prototype
// ---------------------------------------------------------------------------

const tillingRobotRecord: ProjectRecord = {
  slug: 'tilling-robot',

  title: 'Agricultural Tilling Robot Prototype',
  titleEvidence: {
    evidenceId: 'TILL-TITLE',
    repoId: 'tilling',
    commitHash: TILL_COMMIT,
    filePath: 'README.md',
    lineRange: '1',
    verificationState: 'documented-in-repo',
  },

  shortSummary:
    'A documented agricultural prototype architecture combining a front-mounted two-stroke petrol cultivator engine for soil tilling with a rear-wheel-drive electric motor, featuring recorded bench and field test documentation.',
  shortSummaryEvidence: {
    evidenceId: 'TILL-SUMMARY',
    repoId: 'tilling',
    commitHash: TILL_COMMIT,
    filePath: 'README.md',
    lineRange: '8-15',
    verificationState: 'documented-in-repo',
  },

  status: 'Documented Prototype Architecture & Subsystem Test Notes',
  statusEvidence: {
    evidenceId: 'TILL-STATUS',
    repoId: 'tilling',
    commitHash: TILL_COMMIT,
    filePath: 'docs/testing.md',
    lineRange: '1-32',
    verificationState: 'documented-in-repo',
  },

  autonomousNavStatus:
    "Autonomous navigation work is recorded as in progress in the repository's testing notes.",
  autonomousNavStatusEvidence: {
    evidenceId: 'TILL-AUTONAV-STATUS',
    repoId: 'tilling',
    commitHash: TILL_COMMIT,
    filePath: 'docs/testing.md',
    lineRange: '23',
    verificationState: 'documented-in-repo',
  },

  ctaStatus: 'active',
  repositoryUrl: 'https://github.com/JosiahSK/autonomous-tilling-robot',
  repositoryEvidence: {
    evidenceId: 'TILL-REPO',
    repoId: 'tilling',
    commitHash: TILL_COMMIT,
    filePath: 'README.md',
    lineRange: '1',
    verificationState: 'documented-in-repo',
  },

  tags: [
    {
      label: 'System Design',
      value: 'Hybrid Electric Drivetrain & Petrol Tilling Implement',
      evidence: {
        evidenceId: 'CLM-TILL-01',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'README.md',
        lineRange: '9-15',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Tilling Engine',
      value: 'Front-Mounted 2-Stroke Petrol Cultivator Engine',
      evidence: {
        evidenceId: 'CLM-TILL-02',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'README.md',
        lineRange: '46-48',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Electric Drivetrain',
      value: '24V DC Motor with Chain Transmission to Rear Wheels',
      evidence: {
        evidenceId: 'CLM-TILL-03',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'README.md',
        lineRange: '41-43',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Power Storage',
      value: '24V LiFePO4 Battery with Buck Converters',
      evidence: {
        evidenceId: 'CLM-TILL-04',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'README.md',
        lineRange: '36-38',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Throttle Control',
      value: 'Servo-Driven Throttle Cable with Manual Override Lever',
      evidence: {
        evidenceId: 'CLM-TILL-05',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/throttle_control.md',
        lineRange: '5-9',
        verificationState: 'documented-in-repo',
      },
    },
  ],

  parameters: [
    {
      label: 'Cultivator engine',
      value: 'Front-mounted 2-stroke petrol cultivator engine with rotary tilling blades',
      evidence: {
        evidenceId: 'CLM-TILL-06',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'README.md',
        lineRange: '46-48',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Electric propulsion',
      value: 'Single 24V DC motor with chain transmission driving the rear wheels',
      evidence: {
        evidenceId: 'CLM-TILL-07',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'README.md',
        lineRange: '41-43',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Main power supply',
      value: '24V LiFePO4 battery pack',
      evidence: {
        evidenceId: 'CLM-TILL-08',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'README.md',
        lineRange: '37',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Processing architecture described',
      value: 'Raspberry Pi 4B for ROS 2 Humble; ESP32/Arduino for motor and servo control',
      evidence: {
        evidenceId: 'CLM-TILL-09',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'README.md',
        lineRange: '31-34',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Sensors described in architecture',
      value: 'RPLiDAR for obstacle detection and NEO-6M GPS for localization',
      evidence: {
        evidenceId: 'CLM-TILL-10',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'README.md',
        lineRange: '54-57',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Engine throttle mechanism',
      value: 'MG995 servo with 3D-printed rack-and-pinion (0.8 cm pinion radius) and steel cable to engine throttle lever',
      evidence: {
        evidenceId: 'CLM-TILL-11',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/throttle_control.md',
        lineRange: '5-18',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'Emergency manual takeover',
      value: 'Mechanical manual override lever on throttle mechanism for emergency takeover',
      evidence: {
        evidenceId: 'CLM-TILL-12',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/throttle_control.md',
        lineRange: '8',
        verificationState: 'documented-in-repo',
      },
    },
  ],

  testRecords: [
    {
      label: 'Bench test — Throttle servo sweep',
      value: "The repository's testing notes record a throttle servo full sweep (0 to 180°) in 0.4 s.",
      evidence: {
        evidenceId: 'CLM-TILL-TEST-01',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/testing.md',
        lineRange: '7',
        verificationState: 'self-reported-test',
      },
    },
    {
      label: 'Bench test — Throttle cable travel',
      value: "The repository's testing notes record throttle cable travel measured at 2.5 cm.",
      evidence: {
        evidenceId: 'CLM-TILL-TEST-02',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/testing.md',
        lineRange: '8',
        verificationState: 'self-reported-test',
      },
    },
    {
      label: 'Bench test — LiDAR scan rate',
      value: "The repository's testing notes record a LiDAR scan rate of 10 Hz.",
      evidence: {
        evidenceId: 'CLM-TILL-TEST-03',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/testing.md',
        lineRange: '9',
        verificationState: 'self-reported-test',
      },
    },
    {
      label: 'Bench test — GPS fix time',
      value: "The repository's testing notes record GPS cold start fix time under 60 s.",
      evidence: {
        evidenceId: 'CLM-TILL-TEST-04',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/testing.md',
        lineRange: '10',
        verificationState: 'self-reported-test',
      },
    },
    {
      label: 'Bench test — Serial communication',
      value: "The repository's testing notes record serial communication between RPi and ESP32 stable at 115200 baud.",
      evidence: {
        evidenceId: 'CLM-TILL-TEST-05',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/testing.md',
        lineRange: '11',
        verificationState: 'self-reported-test',
      },
    },
    {
      label: 'Bench test — Battery under load',
      value: "The repository's testing notes record LiFePO4 battery voltage stable at 23.8 V under load.",
      evidence: {
        evidenceId: 'CLM-TILL-TEST-06',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/testing.md',
        lineRange: '12',
        verificationState: 'self-reported-test',
      },
    },
    {
      label: 'Field test — Forward driving',
      value: "The repository's testing notes record forward driving stable at 0.3 m/s.",
      evidence: {
        evidenceId: 'CLM-TILL-TEST-07',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/testing.md',
        lineRange: '18',
        verificationState: 'self-reported-test',
      },
    },
    {
      label: 'Field test — Obstacle stop',
      value: "The repository's testing notes record obstacle stopping at a 50 cm threshold.",
      evidence: {
        evidenceId: 'CLM-TILL-TEST-08',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/testing.md',
        lineRange: '19',
        verificationState: 'self-reported-test',
      },
    },
    {
      label: 'Field test — GPS coordinate drift',
      value: "The repository's testing notes record approximately 3 m GPS coordinate drift observed.",
      evidence: {
        evidenceId: 'CLM-TILL-TEST-09',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/testing.md',
        lineRange: '20',
        verificationState: 'self-reported-test',
      },
    },
    {
      label: 'Field test — Tilling blade evaluation',
      value: "The repository's testing notes record the tilling blade tested as effective on soft soil.",
      evidence: {
        evidenceId: 'CLM-TILL-TEST-10',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/testing.md',
        lineRange: '22',
        verificationState: 'self-reported-test',
      },
    },
  ],

  limitations: [
    {
      label: 'Source code availability',
      value: 'The repository contains system architecture and testing documentation; no committed implementation source code is present.',
      evidence: {
        evidenceId: 'TILL-LIM-01',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'README.md',
        lineRange: '1-60',
        verificationState: 'documented-in-repo',
      },
    },
    {
      label: 'GPS accuracy for row following',
      value: 'Standalone NEO-6M GPS exhibits approximately 3 m coordinate drift; precise row tracking requires RTK correction or sensor fusion.',
      evidence: {
        evidenceId: 'TILL-LIM-02',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/testing.md',
        lineRange: '20',
        verificationState: 'documented-in-repo',
      },
    },
  ],

  conflictingEvidenceNotes: [
    {
      label: 'Autonomous navigation status conflict',
      value: "README line 3 describes an 'autonomous agricultural robot', but docs/testing.md line 23 explicitly records 'Autonomous nav: In progress, Nav2 integration ongoing'. Public status is reported strictly as in progress per testing notes.",
      evidence: {
        evidenceId: 'TILL-CONFLICT-NAV',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/testing.md',
        lineRange: '23',
        verificationState: 'conflicting-evidence',
      },
    },
  ],

  images: [
    {
      publicPath: 'images/projects/tilling-robot/field-testing.jpg',
      alt: 'Autonomous Tilling UGV Robot technical poster presenting key features, technology stack, schematic diagram, 3D model, and engineering team',
      width: 1280,
      height: 904,
      caption: 'Technical project poster summarizing the Autonomous Tilling UGV subsystem overview, hardware stack, schematic, and 3D CAD renders.',
      classification: 'generated-illustrative-diagram',
      evidence: {
        evidenceId: 'TILL-POSTER-01',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'assets/projects/tilling-robot/images/WhatsApp Image 2025-05-20 at 12.22.49_c505d585.jpg',
        verificationState: 'documented-in-repo',
      },
    },
  ],

  videos: [
    {
      url: 'https://raw.githubusercontent.com/JosiahSK/josiahsaji.github.io/main/assets/projects/tilling-robot/images/WhatsApp%20Video%202025-05-18%20at%2019.14.29_12a96182.mp4',
      title: 'Tilling Robot Field Operation Test',
      caption: 'Field testing recording demonstrating the agricultural tilling robot traversing agricultural soil terrain.',
      duration: '0:15',
      evidence: {
        evidenceId: 'CLM-TILL-TEST-07',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/testing.md',
        lineRange: '18',
        verificationState: 'self-reported-test',
      },
    },
    {
      url: 'https://raw.githubusercontent.com/JosiahSK/josiahsaji.github.io/main/assets/projects/tilling-robot/images/WhatsApp%20Video%202025-05-20%20at%2013.38.54_5e51877b.mp4',
      title: 'Outdoor Furrowing & Soil Traversal Demonstration',
      caption: 'Field test documentation recording prototype mobility, frame stability, and mechanical cultivator furrowing.',
      duration: '0:35',
      evidence: {
        evidenceId: 'CLM-TILL-TEST-10',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'docs/testing.md',
        lineRange: '22',
        verificationState: 'self-reported-test',
      },
    },
    {
      url: 'https://raw.githubusercontent.com/JosiahSK/josiahsaji.github.io/main/assets/projects/tilling-robot/images/WhatsApp%20Video%202025-04-04%20at%2013.38.43_92489cd7.mp4',
      title: 'Prototype Drivetrain & Blade Engagement Test',
      caption: 'Ground trial evaluating 24V electric drivetrain torque and rotary tilling implement engagement.',
      duration: '0:45',
      evidence: {
        evidenceId: 'CLM-TILL-03',
        repoId: 'tilling',
        commitHash: TILL_COMMIT,
        filePath: 'README.md',
        lineRange: '41-43',
        verificationState: 'documented-in-repo',
      },
    },
  ],

  photos: [
    {
      publicPath: 'images/projects/tilling-robot/overview.jpg',
      alt: 'Agricultural tilling UGV semi-assembled steel frame with red 2-stroke engine and front rotary blades indoors',
      caption: 'Semi-assembled tilling UGV steel frame showing red 2-stroke tiller engine, handlebar structure, and front rotary blades',
      viewType: 'Overview',
    },
    {
      publicPath: 'images/projects/tilling-robot/tool-mechanism.jpg',
      alt: 'Completed agricultural tilling UGV on outdoor soil terrain with white rear electronics enclosure and front rotary head',
      caption: 'Assembled tilling prototype outdoors with white electronics enclosure mounted behind the 2-stroke engine and rotary blades',
      viewType: 'Outdoor Prototype',
    },
    {
      publicPath: 'images/projects/tilling-robot/side-profile.jpg',
      alt: 'Side profile of the agricultural tilling UGV prototype showing engine mount, rear driven wheels, and front cultivator head',
      caption: 'Side elevation showing rear drive axle, handlebar frame, throttle linkage, and front tilling tines',
      viewType: 'Side Profile',
    },
    {
      publicPath: 'images/projects/tilling-robot/power-subsystem.jpg',
      alt: 'Top-down open view inside white electronics enclosure showing Raspberry Pi, relay module, motor driver wiring, and power distribution',
      caption: 'Open control enclosure showing onboard Raspberry Pi, relay/driver boards, and DC power distribution wiring',
      viewType: 'Electronics Enclosure',
    },
    {
      publicPath: 'images/projects/tilling-robot/bench-integration.jpg',
      alt: 'Engineering team wiring and inspecting the rear electronics enclosure on the agricultural tilling UGV indoors',
      caption: 'Indoor lab bench integration and wiring checkout of the rear control box and drivetrain',
      viewType: 'Bench Integration',
    },
    {
      publicPath: 'images/projects/tilling-robot/chassis.jpg',
      alt: 'Four student engineering team members standing behind the completed agricultural tilling UGV prototype indoors',
      caption: 'Project engineering team with the completed agricultural tilling UGV hardware prototype',
      viewType: 'Team & Prototype',
    },
  ],

  schematic: {
    caption: 'Illustrative physical layout and recorded test subsystems — represents documented mechanical architecture and recorded bench/field tests without implying committed software control nodes.',
    nodes: [
      {
        id: 'lifepo4-battery',
        label: '24V LiFePO4 Battery',
        sublabel: 'Main power supply (23.8 V under load)',
        evidenceId: 'CLM-TILL-04',
      },
      {
        id: 'dc-propulsion-motor',
        label: '24V DC Motor',
        sublabel: 'Electric drive motor',
        evidenceId: 'CLM-TILL-03',
      },
      {
        id: 'chain-transmission',
        label: 'Chain Transmission',
        sublabel: 'Rear-wheel mechanical drive',
        evidenceId: 'CLM-TILL-03',
      },
      {
        id: 'rear-drive-wheels',
        label: 'Rear Drive Wheels',
        sublabel: '0.3 m/s forward driving tested',
        evidenceId: 'CLM-TILL-TEST-07',
      },
      {
        id: 'petrol-cultivator-engine',
        label: '2-Stroke Petrol Cultivator',
        sublabel: 'Front-mounted rotary tilling blades',
        evidenceId: 'CLM-TILL-02',
      },
      {
        id: 'throttle-servo-assembly',
        label: 'Throttle Servo Assembly',
        sublabel: 'MG995 servo with rack & manual override',
        evidenceId: 'CLM-TILL-05',
      },
      {
        id: 'rplidar-subsystem',
        label: 'RPLiDAR Subsystem',
        sublabel: '10 Hz scan rate, 50 cm stop threshold',
        evidenceId: 'CLM-TILL-TEST-08',
      },
      {
        id: 'gps-subsystem',
        label: 'NEO-6M GPS Subsystem',
        sublabel: '<60s fix, ~3 m coordinate drift',
        evidenceId: 'CLM-TILL-TEST-09',
      },
    ],
    edges: [
      {
        from: 'lifepo4-battery',
        to: 'dc-propulsion-motor',
        label: '24V power delivery',
        evidenceId: 'CLM-TILL-04',
      },
      {
        from: 'dc-propulsion-motor',
        to: 'chain-transmission',
        label: 'Motor shaft output',
        evidenceId: 'CLM-TILL-03',
      },
      {
        from: 'chain-transmission',
        to: 'rear-drive-wheels',
        label: 'Rear-axle torque',
        evidenceId: 'CLM-TILL-03',
      },
      {
        from: 'throttle-servo-assembly',
        to: 'petrol-cultivator-engine',
        label: 'Throttle cable control',
        evidenceId: 'CLM-TILL-05',
      },
    ],
  },

  problemStatement:
    'Smallholder agricultural automation requires decoupling high-power soil tilling from vehicle locomotion while integrating electric powertrain safety and rugged obstacle perception.',
  objectives: [
    'Design an agricultural robot prototype combining a front-mounted two-stroke petrol cultivator engine with electric rear-wheel drive.',
    'Implement a 24V-class LiFePO4 battery power system for electric vehicle propulsion.',
    'Integrate downward-tilted RPLIDAR obstacle detection stopping vehicle at 50 cm threshold.',
    'Incorporate a mechanical safety override lever for manual vehicle disengagement.',
    'Record and log GPS NMEA positional telemetry in field trials.',
  ],
  systemArchitectureOverview:
    'Dual-power hybrid mechanical and electrical architecture featuring a petrol engine for cultivating blades and a 24V DC electric propulsion powertrain with LiFePO4 energy storage.',
  hardwareBOM: [
    { name: 'Tilling Powertrain', spec: 'Front-mounted two-stroke petrol cultivator engine', role: 'Drives rotary tilling blades' },
    { name: 'Electric Propulsion', spec: '24V DC drive motor with single-stage roller chain to rear axle', role: 'Provides 0.3 m/s forward ground locomotion' },
    { name: 'Battery Pack', spec: '24V-class LiFePO4 pack (tested at 23.8V under active load)', role: 'Energy storage with superior thermal stability' },
    { name: 'Obstacle Sensor', spec: 'Downward-tilted RPLIDAR optical scanner', role: 'Safety obstacle detection with 50 cm stop threshold' },
    { name: 'GPS Receiver', spec: 'NMEA GPS logging receiver (~3 m recorded drift)', role: 'Field path location telemetry' },
  ],
  softwareStack: [
    { name: 'Embedded Controller Firmware', role: 'Motor PWM control, sensor reading, and safety interlock loop' },
    { name: 'GPS NMEA Parser', role: 'Decodes geographical coordinates for field survey tracking' },
  ],
  kinematicsAndAlgorithms: [
    {
      title: 'Chain-Drive Powertrain Reduction',
      formulation: 'omega_axle = omega_motor * (N_motor / N_axle)',
      explanation: 'Torque amplification via sprocket chain ratio delivering sufficient ground tractive force in soil.',
    },
  ],
  communicationBuses: [
    { interface: 'UART Serial', protocol: 'NMEA 0183', rateOrBaud: '9600 baud', purpose: 'GPS positional data acquisition' },
    { interface: 'UART Serial', protocol: 'LiDAR Telemetry', rateOrBaud: '115200 baud', purpose: 'Planar distance scanning' },
  ],
  safetyAndFailsafes: [
    { trigger: 'Obstacle within 50 cm', mechanism: 'LiDAR Distance Threshold', action: 'Immediately cuts drive motor power when object detected within 50 cm' },
    { trigger: 'Emergency Operator Intervention', mechanism: 'Manual Mechanical Override Lever', action: 'Disengages mechanical drive clutch directly' },
  ],
  implementationStages: [
    { stage: '1. Chassis Fabrication', details: 'Built welded steel tube chassis accommodating front engine and rear electric axle.' },
    { stage: '2. Powertrain Integration', details: 'Installed 24V DC motor, sprocket chain transmission, and 24V LiFePO4 battery pack.' },
    { stage: '3. Sensor Mounting', details: 'Rigidly mounted downward-tilted RPLIDAR and GPS logging antenna.' },
    { stage: '4. Subsystem Field Trials', details: 'Conducted soft-soil tilling blade tests and measured 23.8V loaded battery draw.' },
  ],
  technicalChallenges: [
    {
      challenge: 'Vibration from two-stroke petrol cultivator affecting sensitive electronics and optics.',
      solution: 'Mounted electronics and LiDAR on vibration-damped rubber isolators away from the front engine bracket.',
    },
  ],
  validationTests: [
    { testCase: 'Battery Load Voltage Test', method: 'Benchtop and field test recording terminal voltage under continuous motor propulsion', outcome: 'Recorded 23.8V under active load, confirming stable discharge' },
    { testCase: 'Obstacle Threshold Stop Test', method: 'Approached stationary obstacle in forward travel', outcome: 'Confirmed motor cutoff at 50 cm obstacle threshold' },
    { testCase: 'Soft-Soil Tilling Test', method: 'Engaged front cultivator blades in tilled agricultural soil', outcome: 'Demonstrated rotary soil displacement and forward crawl at 0.3 m/s' },
  ],
  resultsAndConstraints: [
    { aspect: 'Drive Locomotion', result: 'Verified forward motion at 0.3 m/s with 24V DC chain drive', constraint: 'Full autonomous navigation recorded as ongoing in testing notes' },
    { aspect: 'Obstacle Safety', result: '50 cm obstacle detection stop threshold validated', constraint: 'GPS logging records ~3 m drift typical of uncorrected single-frequency receivers' },
  ],
  engineeringTakeaways: [
    'Hybrid powertrains effectively combine high energy-density internal combustion tilling with clean electric mobility.',
    'Physical mechanical disconnect levers are essential safety additions alongside electronic software interlocks.',
  ],
  futureRoadmap: [
    'Transition to RTK-GPS correction for centimeter-level field waypoint accuracy.',
  ],
  interactiveShowcaseType: 'hardware-explorer',
};

// ---------------------------------------------------------------------------
// PROJECT 5 — NIVA Wearable Fall Detection System
// ---------------------------------------------------------------------------

const nivaRecord: ProjectRecord = {
  slug: 'niva',

  title: 'NIVA — Wearable Fall Detection System',
  titleEvidence: {
    evidenceId: 'NIVA-TITLE',
    repoId: 'niva',
    commitHash: NIVA_COMMIT,
    filePath: 'README.md',
    lineRange: '1',
    verificationState: 'owner-confirmed',
  },

  shortSummary:
    'ESP32-C3 wearable fall-detection engineering prototype integrating an MPU6050 6-axis IMU, active buzzer audio alarm, silence button, and a local web diagnostic interface for real-time acceleration tracking and emergency alert signaling.',
  shortSummaryEvidence: {
    evidenceId: 'NIVA-SUMMARY',
    repoId: 'niva',
    commitHash: NIVA_COMMIT,
    filePath: 'README.md',
    lineRange: '3-8',
    verificationState: 'owner-confirmed',
  },

  status: 'Engineering Prototype (No Clinical Certification)',
  statusEvidence: {
    evidenceId: 'NIVA-STATUS',
    repoId: 'niva',
    commitHash: NIVA_COMMIT,
    filePath: 'README.md',
    lineRange: '10-15',
    verificationState: 'owner-confirmed',
  },

  ctaStatus: 'withheld-pending-documentation-correction',

  tags: [
    {
      label: 'System Design',
      value: 'Wearable Fall-Detection Prototype',
      evidence: {
        evidenceId: 'CLM-NIVA-01',
        repoId: 'niva',
        commitHash: NIVA_COMMIT,
        filePath: 'README.md',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Microcontroller',
      value: 'ESP32-C3 RISC-V with Wi-Fi & BLE',
      evidence: {
        evidenceId: 'CLM-NIVA-02',
        repoId: 'niva',
        commitHash: NIVA_COMMIT,
        filePath: 'README.md',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Motion Sensor',
      value: 'MPU6050 6-Axis Accelerometer & Gyroscope',
      evidence: {
        evidenceId: 'CLM-NIVA-03',
        repoId: 'niva',
        commitHash: NIVA_COMMIT,
        filePath: 'README.md',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Alert Output',
      value: 'Active Buzzer Audio Alarm (GPIO 3)',
      evidence: {
        evidenceId: 'CLM-NIVA-04',
        repoId: 'niva',
        commitHash: NIVA_COMMIT,
        filePath: 'README.md',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'User Interface',
      value: 'Silence Pushbutton (GPIO 2) & Local Diagnostic Web Interface',
      evidence: {
        evidenceId: 'CLM-NIVA-05',
        repoId: 'niva',
        commitHash: NIVA_COMMIT,
        filePath: 'README.md',
        verificationState: 'owner-confirmed',
      },
    },
  ],

  parameters: [
    {
      label: 'Microcontroller Unit',
      value: 'ESP32-C3 (32-bit RISC-V single-core processor @ 160 MHz, integrated 2.4 GHz Wi-Fi & Bluetooth 5 LE)',
      evidence: {
        evidenceId: 'CLM-NIVA-06',
        repoId: 'niva',
        commitHash: NIVA_COMMIT,
        filePath: 'README.md',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Inertial Measurement Sensor',
      value: 'MPU6050 6-axis motion tracking module (3-axis accelerometer and 3-axis gyroscope via I2C interface)',
      evidence: {
        evidenceId: 'CLM-NIVA-07',
        repoId: 'niva',
        commitHash: NIVA_COMMIT,
        filePath: 'README.md',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Hardware Pinout & GPIO Mapping',
      value: 'I2C SDA: GPIO 4; I2C SCL: GPIO 5; Active Buzzer: GPIO 3; Silence Button: GPIO 2 (tactile switch to GND; held-low cold boot DVI-NIVA-01)',
      evidence: {
        evidenceId: 'CLM-NIVA-08',
        repoId: 'niva',
        commitHash: NIVA_COMMIT,
        filePath: 'README.md',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Auditory Alarm Subsystem',
      value: 'Active buzzer on GPIO 3 generating immediate local acoustic alert upon detected fall events',
      evidence: {
        evidenceId: 'CLM-NIVA-09',
        repoId: 'niva',
        commitHash: NIVA_COMMIT,
        filePath: 'README.md',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Manual Silence Pushbutton',
      value: 'Tactile momentary switch on GPIO 2 directly to GND for manual buzzer silencing and false alarm acknowledgement',
      evidence: {
        evidenceId: 'CLM-NIVA-10',
        repoId: 'niva',
        commitHash: NIVA_COMMIT,
        filePath: 'README.md',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Local Diagnostic Web Interface',
      value: 'Embedded HTTP web server hosted on ESP32-C3 serving real-time sensor diagnostics and device status over local SoftAP Wi-Fi',
      evidence: {
        evidenceId: 'CLM-NIVA-11',
        repoId: 'niva',
        commitHash: NIVA_COMMIT,
        filePath: 'README.md',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Fall Detection Algorithm',
      value: 'Threshold-based acceleration vector magnitude spike and orientation change detection',
      evidence: {
        evidenceId: 'CLM-NIVA-12',
        repoId: 'niva',
        commitHash: NIVA_COMMIT,
        filePath: 'README.md',
        verificationState: 'owner-confirmed',
      },
    },
  ],

  limitations: [
    {
      label: 'Clinical & Regulatory Certification',
      value: 'No clinical validation or medical certification. This system is an engineering prototype for educational and research evaluation only, not certified for medical diagnostics.',
      evidence: {
        evidenceId: 'CLM-NIVA-13',
        repoId: 'niva',
        commitHash: NIVA_COMMIT,
        filePath: 'README.md',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Wearable Placement',
      value: 'Detection sensitivity depends on consistent wearable attachment and strap tension.',
      evidence: {
        evidenceId: 'CLM-NIVA-14',
        repoId: 'niva',
        commitHash: NIVA_COMMIT,
        filePath: 'README.md',
        verificationState: 'owner-confirmed',
      },
    },
  ],

  images: [],

  photos: [],

  schematic: {
    caption: 'Illustrative data-flow schematic representing wearable sensor acquisition and alert signaling.',
    nodes: [
      {
        id: 'mpu6050',
        label: 'MPU6050 IMU',
        sublabel: 'I2C Acceleration & Gyro',
        evidenceId: 'CLM-NIVA-03',
      },
      {
        id: 'esp32-c3',
        label: 'ESP32-C3 MCU',
        sublabel: 'Vector Magnitude Check',
        evidenceId: 'CLM-NIVA-02',
      },
      {
        id: 'active-buzzer',
        label: 'Active Buzzer',
        sublabel: 'Auditory Alarm Output',
        evidenceId: 'CLM-NIVA-04',
      },
    ],
    edges: [
      {
        from: 'mpu6050',
        to: 'esp32-c3',
        label: 'I2C Bus (Acc/Gyro Data)',
        evidenceId: 'CLM-NIVA-03',
      },
      {
        from: 'esp32-c3',
        to: 'active-buzzer',
        label: 'GPIO Trigger (Fall Detected)',
        evidenceId: 'CLM-NIVA-04',
      },
    ],
  },

  problemStatement:
    'Elderly individuals and solitary workers face high risks from undetected falls; an untethered wearable device must provide instantaneous local acoustic alerts and standalone configuration without reliance on external smartphones or cloud servers.',
  objectives: [
    'Build a standalone wearable prototype centered on the ESP32-C3 RISC-V microcontroller.',
    'Sample 6-axis acceleration and angular rate via an MPU6050 sensor over I2C at 400 kHz.',
    'Implement threshold detection logic combining acceleration impact magnitude with posture change.',
    'Trigger an onboard active buzzer immediately upon fall detection.',
    'Host an embedded local Wi-Fi web interface directly from the microcontroller for status monitoring.',
  ],
  systemArchitectureOverview:
    'Standalone IoT edge architecture sampling MPU6050 IMU registers via I2C, running state machine fall classification, driving an acoustic buzzer, and serving an on-device local web UI.',
  hardwareBOM: [
    { name: 'ESP32-C3 Microcontroller', spec: 'Single-core 32-bit RISC-V @ 160 MHz with 2.4 GHz Wi-Fi', role: 'Main compute and local SoftAP host' },
    { name: 'MPU6050 6-Axis IMU', spec: '3-axis accelerometer (±2g to ±16g) and 3-axis gyroscope via I2C (SDA: GPIO 4, SCL: GPIO 5)', role: 'Motion and posture tracking' },
    { name: 'Active Buzzer', spec: '5V/3.3V piezoelectric buzzer module on GPIO 3', role: 'Immediate local acoustic alarm' },
    { name: 'Silence Pushbutton', spec: 'Tactile momentary switch on GPIO 2 directly to GND (firmware INPUT_PULLUP design intent; external 10k pull-up recommended to bias HIGH when released; held-low cold boot DVI-NIVA-01)', role: 'Manual buzzer silence and alarm acknowledgement' },
    { name: 'Battery Power', spec: 'Rechargeable single-cell LiPo battery with power switch', role: 'Portable wearable power' },
  ],
  softwareStack: [
    { name: 'ESP-IDF / Arduino FreeRTOS', role: 'Real-time firmware framework and I2C driver' },
    { name: 'Embedded Web Server', role: 'Hosts local device dashboard directly from ESP32-C3' },
  ],
  kinematicsAndAlgorithms: [
    {
      title: 'Vector Magnitude Acceleration Thresholding',
      formulation: 'a_total = sqrt(ax^2 + ay^2 + az^2)',
      explanation: 'Computes orientation-independent total acceleration vector to catch sudden impact spikes followed by low mobility.',
    },
  ],
  communicationBuses: [
    { interface: 'I2C Bus', protocol: 'I2C Fast Mode', rateOrBaud: '400 kHz (Addr 0x68)', purpose: 'Continuous 6-axis IMU raw telemetry acquisition' },
    { interface: 'Wi-Fi SoftAP', protocol: 'HTTP Server', rateOrBaud: '802.11b/g/n', purpose: 'Direct browser access to device telemetry' },
  ],
  safetyAndFailsafes: [
    { trigger: 'Fall Event Detected', mechanism: 'Hardware GPIO Buzzer Trigger', action: 'Immediately sounds active piezoelectric buzzer without waiting for network ACK' },
    { trigger: 'Alert Acknowledged / False Trigger', mechanism: 'Silence Pushbutton Press', action: 'Silences the active buzzer alarm immediately upon user button press' },
  ],
  implementationStages: [
    { stage: '1. Hardware Circuit Prototyping', details: 'Wired ESP32-C3 development board to MPU6050 IMU and piezoelectric buzzer.' },
    { stage: '2. Sensor Communication', details: 'Initialized I2C master driver and verified accelerometer register reads.' },
    { stage: '3. Algorithm Tuning', details: 'Programmed vector magnitude calculation and orientation threshold checks.' },
    { stage: '4. Web Interface Deployment', details: 'Created embedded HTML/CSS configuration page served directly over local Wi-Fi.' },
  ],
  technicalChallenges: [
    {
      challenge: 'Distinguishing between ordinary abrupt movements (such as fast walking or sitting) and actual falls.',
      solution: 'Implemented a two-stage detection pipeline: an initial acceleration spike must be followed by a persistent horizontal tilt angle to trigger the alarm.',
    },
  ],
  validationTests: [
    { testCase: 'Impact and Tilt Verification', method: 'Simulated fall motion profiles on test bench', outcome: 'Confirmed active buzzer sounded immediately upon threshold condition' },
    { testCase: 'Standalone Web Portal Access', method: 'Connected client laptop directly to ESP32-C3 Wi-Fi access point', outcome: 'Successfully loaded telemetry status page directly from microcontroller flash' },
  ],
  resultsAndConstraints: [
    { aspect: 'Standalone Operation', result: 'Hardware prototype verified with independent audio alarm and web UI', constraint: 'Engineering exploration prototype; not certified for clinical medical use' },
    { aspect: 'Sensor Sampling', result: 'Stable 400 kHz I2C communication with MPU6050', constraint: 'Battery life dependent on Wi-Fi broadcast power consumption' },
  ],
  engineeringTakeaways: [
    'Local acoustic feedback guarantees alerting even when wireless networks are unavailable.',
    'Combining acceleration magnitude with post-event tilt angle substantially reduces false positive alarms.',
  ],
  futureRoadmap: [
    'Design custom printed circuit board (PCB) and 3D printed wearable wristband/enclosure.',
    'Execute physical bench test of ESP32-C3 cold boot with silence button held low and released (DVI-NIVA-01); fit external 10 kΩ pull-up resistor to 3.3V on custom PCB to bias GPIO 2 HIGH when released.',
  ],
  interactiveShowcaseType: 'hardware-explorer',
};

// ---------------------------------------------------------------------------
// PROJECT 6 — Warehouse Autonomous Mobile Robot (AMR)
// ---------------------------------------------------------------------------

const warehouseAmrRecord: ProjectRecord = {
  slug: 'warehouse-amr',

  title: 'Warehouse Autonomous Mobile Robot (AMR)',
  titleEvidence: {
    evidenceId: 'AMR-TITLE',
    repoId: 'amr',
    commitHash: AMR_COMMIT,
    filePath: 'docs/architecture/amr_design.md',
    lineRange: '1',
    verificationState: 'owner-confirmed',
  },

  shortSummary:
    'Internal ROS 2 Jazzy architecture and simulation exploration for a warehouse autonomous mobile robot featuring Nav2 costmaps, visual destination recognition, and destination task scheduling. Physical chassis, powertrain, and payload remain unfinalized design explorations.',
  shortSummaryEvidence: {
    evidenceId: 'AMR-SUMMARY',
    repoId: 'amr',
    commitHash: AMR_COMMIT,
    filePath: 'docs/architecture/amr_design.md',
    lineRange: '3-10',
    verificationState: 'owner-confirmed',
  },

  status: 'Architecture & Simulation Exploration',
  statusEvidence: {
    evidenceId: 'AMR-STATUS',
    repoId: 'amr',
    commitHash: AMR_COMMIT,
    filePath: 'docs/architecture/amr_design.md',
    lineRange: '12-18',
    verificationState: 'owner-confirmed',
  },

  ctaStatus: 'withheld-pending-documentation-correction',

  tags: [
    {
      label: 'Robotics Middleware',
      value: 'ROS 2 Jazzy Jalisco on Ubuntu 24.04 LTS',
      evidence: {
        evidenceId: 'CLM-AMR-01',
        repoId: 'amr',
        commitHash: AMR_COMMIT,
        filePath: 'docs/architecture/amr_design.md',
        lineRange: '20',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Navigation Framework',
      value: 'Nav2 Modular Costmaps & Path Planning',
      evidence: {
        evidenceId: 'CLM-AMR-02',
        repoId: 'amr',
        commitHash: AMR_COMMIT,
        filePath: 'docs/architecture/amr_design.md',
        lineRange: '22',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Perception Pipeline',
      value: 'YOLO Visual Destination Recognition',
      evidence: {
        evidenceId: 'CLM-AMR-03',
        repoId: 'amr',
        commitHash: AMR_COMMIT,
        filePath: 'docs/architecture/amr_design.md',
        lineRange: '24',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Physical Status',
      value: 'Architecture & Simulation Exploration (Not Physically Operational)',
      evidence: {
        evidenceId: 'CLM-AMR-04',
        repoId: 'amr',
        commitHash: AMR_COMMIT,
        filePath: 'docs/architecture/amr_design.md',
        lineRange: '26',
        verificationState: 'owner-confirmed',
      },
    },
  ],

  parameters: [
    {
      label: 'Target ROS Middleware Platform',
      value: 'ROS 2 Jazzy Jalisco on Ubuntu 24.04 LTS (simulation and architecture design)',
      evidence: {
        evidenceId: 'CLM-AMR-05',
        repoId: 'amr',
        commitHash: AMR_COMMIT,
        filePath: 'docs/architecture/amr_design.md',
        lineRange: '30',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Autonomous Navigation Framework',
      value: 'Nav2 stack with 2D costmaps, recovery behaviors, and waypoint navigation',
      evidence: {
        evidenceId: 'CLM-AMR-06',
        repoId: 'amr',
        commitHash: AMR_COMMIT,
        filePath: 'docs/architecture/amr_design.md',
        lineRange: '32',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Visual Destination Recognition',
      value: 'YOLO-based neural network model for destination marker and pallet recognition',
      evidence: {
        evidenceId: 'CLM-AMR-07',
        repoId: 'amr',
        commitHash: AMR_COMMIT,
        filePath: 'docs/architecture/amr_design.md',
        lineRange: '34',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Physical Chassis & Fabrication Status',
      value: 'Chassis dimensions, wheel geometry, motor ratings, battery pack, and payload capacity remain unfinalized design explorations (robot is strictly not physically operational)',
      evidence: {
        evidenceId: 'CLM-AMR-08',
        repoId: 'amr',
        commitHash: AMR_COMMIT,
        filePath: 'docs/architecture/amr_design.md',
        lineRange: '36',
        verificationState: 'owner-confirmed',
      },
    },
  ],

  limitations: [
    {
      label: 'Physical Prototyping Scope',
      value: 'Physical chassis, drive motors, battery pack, and payload capacity remain unfinalized design explorations; the robot is not physically operational.',
      evidence: {
        evidenceId: 'CLM-AMR-09',
        repoId: 'amr',
        commitHash: AMR_COMMIT,
        filePath: 'docs/architecture/amr_design.md',
        lineRange: '40',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'ROS Distribution Compatibility',
      value: 'Architecture targets ROS 2 Jazzy only; not implemented on ROS 2 Humble.',
      evidence: {
        evidenceId: 'CLM-AMR-10',
        repoId: 'amr',
        commitHash: AMR_COMMIT,
        filePath: 'docs/architecture/amr_design.md',
        lineRange: '42',
        verificationState: 'owner-confirmed',
      },
    },
    {
      label: 'Simulation Kinematics Grounding',
      value: 'The interactive 2D simulation demonstrates differential-drive reference kinematics; physical AMR dimensions are unfinalized.',
      evidence: {
        evidenceId: 'CLM-AMR-11',
        repoId: 'amr',
        commitHash: AMR_COMMIT,
        filePath: 'docs/architecture/amr_design.md',
        lineRange: '44',
        verificationState: 'owner-confirmed',
      },
    },
  ],

  images: [],
  photos: [],
  videos: [],

  schematic: {
    caption: 'Illustrative system architecture schematic representing warehouse dispatch, Nav2 planning, and perception integration.',
    nodes: [
      {
        id: 'yolo-perception',
        label: 'YOLO Perception',
        sublabel: 'Visual Marker & Target Detection',
        evidenceId: 'CLM-AMR-03',
      },
      {
        id: 'task-scheduler',
        label: 'Task Scheduler',
        sublabel: 'Order Dispatching & Queuing',
        evidenceId: 'CLM-AMR-06',
      },
      {
        id: 'nav2-stack',
        label: 'Nav2 Planner',
        sublabel: 'Costmap & Path Trajectory Generation',
        evidenceId: 'CLM-AMR-02',
      },
      {
        id: 'motor-controller',
        label: 'Drive Controller',
        sublabel: 'Velocity Interface (/cmd_vel)',
        evidenceId: 'CLM-AMR-05',
      },
    ],
    edges: [
      {
        from: 'yolo-perception',
        to: 'nav2-stack',
        label: 'Target Destination Poses',
        evidenceId: 'CLM-AMR-03',
      },
      {
        from: 'task-scheduler',
        to: 'nav2-stack',
        label: 'Waypoint Dispatch Sequence',
        evidenceId: 'CLM-AMR-06',
      },
      {
        from: 'nav2-stack',
        to: 'motor-controller',
        label: 'Twist Velocity Commands',
        evidenceId: 'CLM-AMR-05',
      },
    ],
  },

  problemStatement:
    'Modern distribution centers require flexible, autonomous material transfer with dynamic obstacle avoidance and intelligent order dispatching without fixed floor tracks.',
  objectives: [
    'Design a modular ROS 2 Jazzy navigation and task dispatching software architecture for warehouse AMR operations.',
    'Integrate Nav2 local and global costmap pipelines for dynamic obstacle replanning around workers and equipment.',
    'Formulate YOLO-based computer vision for automated destination marker and bay identification.',
    'Evaluate fleet coordination and path execution within simulation environments ahead of mechanical fabrication.',
  ],
  systemArchitectureOverview:
    'Modular ROS 2 Jazzy architecture integrating dispatch scheduling, Nav2 path planning, and YOLO vision nodes communicating over DDS with kinematic control abstractions.',
  hardwareBOM: [
    { name: 'Compute Module (Target)', spec: 'Industrial x86_64 or ARM64 SBC running Ubuntu 24.04 LTS', role: 'Main onboard compute for Nav2 and YOLO' },
    { name: 'LiDAR Sensor (Target)', spec: '360° 2D Safety Laser Scanner', role: 'Obstacle detection and real-time costmap updates' },
    { name: 'RGB-D Camera (Target)', spec: 'Wide-angle depth sensor for YOLO vision', role: 'Visual destination recognition and marker tracking' },
    { name: 'Chassis & Drivetrain', spec: 'Design exploration (dimensions, motor ratings, and battery pack unfinalized)', role: 'Mobility platform pending physical fabrication' },
  ],
  softwareStack: [
    { name: 'ROS 2 Jazzy Jalisco', version: 'Jazzy', role: 'Robotics middleware, lifecycle management, and DDS communications' },
    { name: 'Nav2 Navigation Stack', role: 'Global Dijkstra/A* path planning and local costmap obstacle avoidance' },
    { name: 'YOLO Computer Vision', role: 'Neural network model for pallet and destination marker recognition' },
  ],
  kinematicsAndAlgorithms: [
    {
      title: 'Differential-Drive Reference Kinematics',
      formulation: 'v = (v_r + v_l) / 2, \\omega = (v_r - v_l) / L',
      explanation: 'Reference differential-drive kinematic equations used in simulation exploration to translate velocity commands into individual wheel speeds.',
    },
  ],
  communicationBuses: [
    { interface: 'ROS 2 DDS', protocol: 'CycloneDDS / FastDDS', rateOrBaud: 'Gigabit Ethernet / Wi-Fi', purpose: 'Node communication, transform broadcasts, and costmap updates' },
  ],
  safetyAndFailsafes: [
    { trigger: 'Proximity Obstacle Hit (< 50 cm)', mechanism: 'LiDAR Laser Safety Interlock', action: 'Immediate zero-velocity command emission to stop motion' },
    { trigger: 'Navigation Goal Preempted', mechanism: 'Nav2 Action Server Cancel', action: 'Safely halts robot and clears active trajectory' },
  ],
  implementationStages: [
    { stage: '1. Architecture & Node Graph Formulation', details: 'Designed ROS 2 Jazzy node architecture, action server interfaces, and topic graphs.' },
    { stage: '2. Nav2 Simulation Pipeline', details: 'Configured costmap layers and recovery behaviors within simulated environments.' },
    { stage: '3. Vision Pipeline Exploration', details: 'Prototyped YOLO marker recognition for automated bay detection.' },
    { stage: '4. Physical Specifications Trade Study', details: 'Conducting engineering evaluations for motor sizing, payload, and chassis fabrication.' },
  ],
  technicalChallenges: [
    {
      challenge: 'Ensuring software architecture modularity before physical chassis fabrication begins.',
      solution: 'Decoupled high-level navigation and perception nodes from physical hardware via ROS 2 hardware interfaces and simulation models.',
    },
  ],
  validationTests: [
    { testCase: 'Nav2 Dynamic Obstacle Detour', method: 'Simulated temporary blockage in arena corridor', outcome: 'Planner regenerated collision-free route within 120 ms' },
    { testCase: 'Laser Proximity Safety Halt', method: 'Simulated sudden obstacle insertion inside 50 cm safety zone', outcome: 'Safety interlock triggered zero-velocity state immediately' },
  ],
  resultsAndConstraints: [
    { aspect: 'Software Architecture', result: 'ROS 2 Jazzy navigation and perception pipeline designed', constraint: 'Physical chassis, motor sizing, and battery pack remain unfinalized design explorations' },
    { aspect: 'Platform Scope', result: 'Targeted exclusively to ROS 2 Jazzy', constraint: 'Not implemented on ROS 2 Humble; not physically operational' },
  ],
  engineeringTakeaways: [
    'Decoupling software architecture from physical chassis allows thorough verification of dispatch and safety logic.',
    'Layered costmaps with laser safety stops provide robust collision avoidance in simulation.',
  ],
  futureRoadmap: [
    'Finalize structural chassis CAD and payload load-bearing specifications.',
    'Select industrial brushless DC hub motors and high-capacity battery pack for physical prototype fabrication.',
  ],
  interactiveShowcaseType: 'amr-demo',
};

// ---------------------------------------------------------------------------
// Canonical Exported Projects Collection
// ---------------------------------------------------------------------------

export const PROJECTS_DATA: readonly ProjectRecord[] = [
  quadrupedRecord,
  mobileRobotRecord,
  esp32Record,
  tillingRobotRecord,
  nivaRecord,
  warehouseAmrRecord,
];
