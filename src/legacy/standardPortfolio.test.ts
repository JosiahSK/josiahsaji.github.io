// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { afterEach, describe, expect, it, vi } from 'vitest';

type CyberneticFXNamespace = {
  ASCII_GLYPHS: string[];
  mapClientToCanvas: (
    clientX: number,
    clientY: number,
    rect: { left: number; top: number; width: number; height: number },
  ) => { x: number; y: number; nx: number; ny: number; inside: boolean };
  createAsciiFieldController: (opts: Record<string, unknown>) => {
    getState: () => {
      width: number;
      height: number;
      dpr: number;
      cols: number;
      rows: number;
      pointerX: number;
      pointerY: number;
      pointerStrength: number;
      displacedCount: number;
      rippleCount: number;
      running: boolean;
      reducedMotion: boolean;
      destroyed: boolean;
    };
    setPointerClient: (x: number, y: number) => void;
    clearPointer: () => void;
    step: (dt?: number) => void;
    resize: () => void;
    destroy: () => void;
  };
  createPointCloudController: (opts: Record<string, unknown>) => {
    getState: () => {
      width: number;
      height: number;
      dpr: number;
      rotX: number;
      rotY: number;
      normX: number;
      normY: number;
      smoothNormX: number;
      smoothNormY: number;
      proximity: number;
      nodeCount: number;
      edgeCount: number;
      displacedVertices: number;
      mode: string;
      running: boolean;
      reducedMotion: boolean;
      destroyed: boolean;
    };
    setPointerClient: (x: number, y: number) => void;
    clearPointer: () => void;
    setMode: (mode: 'neural' | 'orbital' | 'field') => void;
    recenter: () => void;
    step: (dt?: number) => void;
    resize: () => void;
    destroy: () => void;
  };
};

function loadCyberneticFx(): CyberneticFXNamespace {
  const srcPath = path.resolve(__dirname, '../../public/legacy/cybernetic-fx.js');
  const code = fs.readFileSync(srcPath, 'utf8');
  const mod: { exports: unknown } = { exports: {} };
  const sandbox = {
    module: mod,
    exports: mod.exports,
    Math,
    Array,
    Number,
    Boolean,
    String,
    Object,
  };
  vm.runInNewContext(code, sandbox);
  return mod.exports as CyberneticFXNamespace;
}

const CyberneticFX = loadCyberneticFx();

function makeMockCanvas(width: number, height: number) {
  const calls: string[] = [];
  const ctx = {
    save: () => calls.push('save'),
    restore: () => calls.push('restore'),
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    createRadialGradient: () => ({
      addColorStop: vi.fn(),
    }),
    font: '',
    textAlign: 'center',
    textBaseline: 'middle',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
  };

  let curW = width;
  let curH = height;
  const host = document.createElement('div');
  host.getBoundingClientRect = () =>
    ({
      left: 0,
      top: 0,
      right: curW,
      bottom: curH,
      width: curW,
      height: curH,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;

  const canvas = document.createElement('canvas');
  canvas.getContext = (() => ctx) as unknown as typeof canvas.getContext;
  canvas.getBoundingClientRect = () => host.getBoundingClientRect();
  host.appendChild(canvas);
  document.body.appendChild(host);

  return {
    host,
    canvas,
    ctx,
    setSize: (w: number, h: number) => {
      curW = w;
      curH = h;
    },
  };
}

describe('Cybernetic Standard Portfolio — ASCII Field & 3D Point Cloud', () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) {
      cleanups.pop()?.();
    }
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('maps pointer client coordinates accurately to normalized canvas space', () => {
    const rect = { left: 100, top: 50, width: 400, height: 200 };
    const center = CyberneticFX.mapClientToCanvas(300, 150, rect);
    expect(center).toEqual({ x: 200, y: 100, nx: 0, ny: 0, inside: true });

    const topLeft = CyberneticFX.mapClientToCanvas(100, 50, rect);
    expect(topLeft).toEqual({ x: 0, y: 0, nx: -1, ny: -1, inside: true });

    const outside = CyberneticFX.mapClientToCanvas(550, 300, rect);
    expect(outside.inside).toBe(false);
    expect(outside.nx).toBe(1);
    expect(outside.ny).toBe(1);
  });

  it('initializes, resizes responsively, caps DPR, reacts to pointer, and cleans up ASCII field', () => {
    const { host, canvas, ctx, setSize } = makeMockCanvas(1280, 720);
    const rafMock = vi.fn().mockReturnValue(42);
    const cancelRafMock = vi.fn();
    const fakeWin = {
      devicePixelRatio: 3, // Should cap to <= 2
      requestAnimationFrame: rafMock,
      cancelAnimationFrame: cancelRafMock,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      matchMedia: () => ({ matches: false }),
    };

    const ctrl = CyberneticFX.createAsciiFieldController({
      canvas,
      host,
      windowObj: fakeWin,
      documentObj: document,
    });
    cleanups.push(() => ctrl.destroy());

    const init = ctrl.getState();
    expect(init.width).toBe(1280);
    expect(init.height).toBe(720);
    expect(init.dpr).toBe(2);
    expect(init.cols).toBeGreaterThan(50);
    expect(init.running).toBe(true);
    expect(ctx.fillText).toHaveBeenCalled();

    // Pointer interaction displaces glyphs and generates ripple wave
    ctrl.setPointerClient(640, 360);
    ctrl.setPointerClient(700, 380);
    for (let i = 0; i < 6; i++) ctrl.step(0.016);

    const active = ctrl.getState();
    expect(active.pointerStrength).toBeGreaterThan(0.3);
    expect(active.displacedCount).toBeGreaterThan(0);
    expect(active.rippleCount).toBeGreaterThan(0);

    // Smooth recovery after pointer leaves
    ctrl.clearPointer();
    for (let i = 0; i < 30; i++) ctrl.step(0.03);
    expect(ctrl.getState().pointerStrength).toBeLessThan(0.1);

    // Mobile responsive resize lowers grid density smoothly
    setSize(375, 600);
    ctrl.resize();
    expect(ctrl.getState().width).toBe(375);
    expect(ctrl.getState().cols).toBeLessThan(20);

    ctrl.destroy();
    expect(ctrl.getState().destroyed).toBe(true);
    expect(cancelRafMock).toHaveBeenCalledWith(42);
  });

  it('respects prefers-reduced-motion for both ASCII field and 3D point cloud', () => {
    const asciiSetup = makeMockCanvas(1024, 600);
    const pcSetup = makeMockCanvas(400, 400);
    const rafMock = vi.fn().mockReturnValue(1);

    const asciiCtrl = CyberneticFX.createAsciiFieldController({
      canvas: asciiSetup.canvas,
      host: asciiSetup.host,
      windowObj: {
        devicePixelRatio: 1,
        requestAnimationFrame: rafMock,
        cancelAnimationFrame: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        matchMedia: () => ({ matches: true }),
      },
      documentObj: document,
    });
    cleanups.push(() => asciiCtrl.destroy());

    const pcCtrl = CyberneticFX.createPointCloudController({
      canvas: pcSetup.canvas,
      host: pcSetup.host,
      windowObj: {
        devicePixelRatio: 1,
        requestAnimationFrame: rafMock,
        cancelAnimationFrame: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        matchMedia: () => ({ matches: true }),
      },
      documentObj: document,
    });
    cleanups.push(() => pcCtrl.destroy());

    expect(asciiCtrl.getState().reducedMotion).toBe(true);
    expect(asciiCtrl.getState().running).toBe(false);
    expect(pcCtrl.getState().reducedMotion).toBe(true);
    expect(pcCtrl.getState().running).toBe(false);
    expect(rafMock).not.toHaveBeenCalled();
  });

  it('steers 3D point cloud orientation & displaces nearby vertices on pointer input and recovers smoothly', () => {
    const { host, canvas, ctx, setSize } = makeMockCanvas(440, 400);
    const cancelRafMock = vi.fn();
    const fakeWin = {
      devicePixelRatio: 1.5,
      requestAnimationFrame: vi.fn().mockReturnValue(77),
      cancelAnimationFrame: cancelRafMock,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      matchMedia: () => ({ matches: false }),
    };

    const ctrl = CyberneticFX.createPointCloudController({
      canvas,
      host,
      windowObj: fakeWin,
      documentObj: document,
    });
    cleanups.push(() => ctrl.destroy());

    const base = ctrl.getState();
    expect(base.nodeCount).toBeGreaterThan(250);
    expect(base.edgeCount).toBeGreaterThan(100);
    expect(ctx.arc).toHaveBeenCalled();

    // Move pointer toward upper-right corner -> steers rotY positive and shifts rotX negative
    ctrl.setPointerClient(400, 60);
    for (let i = 0; i < 15; i++) ctrl.step(0.02);
    const steered = ctrl.getState();
    expect(steered.normX).toBeGreaterThan(0.6);
    expect(steered.normY).toBeLessThan(-0.5);
    expect(steered.smoothNormX).toBeGreaterThan(0.4);
    expect(steered.rotY).toBeGreaterThan(base.rotY);

    // Move pointer directly to sphere center -> excites and displaces nearby vertices
    ctrl.setPointerClient(220, 200);
    for (let i = 0; i < 10; i++) ctrl.step(0.02);
    expect(ctrl.getState().displacedVertices).toBeGreaterThan(0);

    // Clear pointer -> smooth decay back toward natural state
    ctrl.clearPointer();
    for (let i = 0; i < 35; i++) ctrl.step(0.03);
    expect(Math.abs(ctrl.getState().smoothNormX)).toBeLessThan(0.08);
    expect(ctrl.getState().proximity).toBeLessThan(0.08);

    // Compact mobile viewport lowers point density cleanly
    setSize(320, 280);
    ctrl.resize();
    expect(ctrl.getState().nodeCount).toBeLessThan(base.nodeCount);

    ctrl.setMode('orbital');
    expect(ctrl.getState().mode).toBe('orbital');
    ctrl.recenter();
    expect(ctrl.getState().rotX).toBeCloseTo(0.22, 2);

    ctrl.destroy();
    expect(ctrl.getState().destroyed).toBe(true);
    expect(cancelRafMock).toHaveBeenCalledWith(77);
  });

  it('preserves Standard Portfolio navigation anchors, case studies, project media, resume, and contact form', () => {
    const legacyDir = path.resolve(__dirname, '../../public/legacy');
    const html = fs.readFileSync(path.join(legacyDir, 'index.html'), 'utf8');
    const css = fs.readFileSync(path.join(legacyDir, 'styles.css'), 'utf8');

    expect(html).toContain('id="asciiCanvas"');
    expect(html).toContain('id="pointCloudCanvas"');
    expect(html).toContain('cybernetic-fx.js');
    expect(html).toContain('ROBOTICS &amp; AUTOMATION ENGINEER');
    expect(html).toContain('Building Intelligent Systems at the Intersection of');

    // Navigation & CTA anchors
    for (const anchor of ['#about', '#projects', '#skills', '#experience', '#media', '#contact']) {
      expect(html).toContain(`href="${anchor}"`);
    }
    expect(html).toContain('../assets/resume/resume.pdf');

    // All 4 case studies & factual project assets preserved
    for (const page of [
      'tilling-robot.html',
      'quadruped-locomotion.html',
      'ros2-mobile-robot.html',
      'esp32-microros-robot.html',
    ]) {
      expect(html).toContain(`href="${page}"`);
      expect(fs.existsSync(path.join(legacyDir, page))).toBe(true);
    }

    expect(html).toContain('../assets/projects/quadruped-robot/control_architecture_diagram.png');
    expect(html).toContain('id="contactForm"');
    expect(html).toContain('josiahsaji2k03@gmail.com');

    // Cybernetic lab color tokens applied in stylesheet
    expect(css).toContain('--bg: #050816;');
    expect(css).toContain('--bg2: #0A1020;');
    expect(css).toContain('--surface: #101A2E;');
    expect(css).toContain('--cyan: #54F6FF;');
    expect(css).toContain('--violet: #8B5CF6;');
    expect(css).toContain('--magenta: #E879F9;');
  });
});
