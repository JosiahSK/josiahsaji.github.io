import {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { WindowContext } from '../../../os/Window';
import { PinballAudio } from './PinballAudio';
import {
  PinballGame,
  SPACE_CADET_MISSIONS,
  SPACE_CADET_RANKS,
  TABLE_HEIGHT,
  TABLE_WIDTH,
} from './PinballGame';
import { renderPinballScene } from './PinballRenderer';
import type { FlipperSide, PinballHudSnapshot } from './types';
import './PinballApp.css';

function usePageVisible(): boolean {
  const [visible, setVisible] = useState<boolean>(() =>
    typeof document !== 'undefined' ? !document.hidden : true,
  );

  useEffect(() => {
    const onVisibilityChange = (): void => {
      setVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  return visible;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
}

export function PinballApp() {
  const windowCtx = useContext(WindowContext);
  const isFocused = windowCtx?.isFocused ?? true;
  const isMinimized = windowCtx?.isMinimized ?? false;
  const pageVisible = usePageVisible();
  const active = isFocused && !isMinimized && pageVisible;

  const audioRef = useRef<PinballAudio | null>(null);
  if (!audioRef.current) {
    audioRef.current = new PinballAudio();
  }

  const gameRef = useRef<PinballGame | null>(null);
  if (!gameRef.current) {
    gameRef.current = new PinballGame({
      onSound: (evt: import('./types').PinballSoundEvent) => audioRef.current?.play(evt),
    });
  }

  const [hud, setHud] = useState<PinballHudSnapshot>(() => gameRef.current!.getHudSnapshot());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [confirmRestart, setConfirmRestart] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasPxSizeRef = useRef<{ width: number; height: number }>({
    width: TABLE_WIDTH,
    height: TABLE_HEIGHT,
  });

  const leftPointersRef = useRef<Set<number>>(new Set());
  const rightPointersRef = useRef<Set<number>>(new Set());
  const launchPointersRef = useRef<Set<number>>(new Set());
  const leftKeysRef = useRef<Set<string>>(new Set());
  const rightKeysRef = useRef<Set<string>>(new Set());
  const lastHudSyncRef = useRef<number>(0);

  const syncHudNow = useCallback((): void => {
    setHud(gameRef.current!.getHudSnapshot());
  }, []);

  const drawNow = useCallback((): void => {
    const canvas = canvasRef.current;
    const game = gameRef.current;
    if (!canvas || !game) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvasPxSizeRef.current;
    if (width <= 0 || height <= 0) return;
    renderPinballScene(ctx, game, width, height);
  }, []);

  const syncFlipperInputState = useCallback((): void => {
    const game = gameRef.current;
    if (!game) return;
    const leftActive = leftPointersRef.current.size > 0 || leftKeysRef.current.size > 0;
    const rightActive = rightPointersRef.current.size > 0 || rightKeysRef.current.size > 0;
    game.setFlipperPressed('left', leftActive);
    game.setFlipperPressed('right', rightActive);
    syncHudNow();
  }, [syncHudNow]);

  const releaseAllInputs = useCallback((): void => {
    leftPointersRef.current.clear();
    rightPointersRef.current.clear();
    launchPointersRef.current.clear();
    leftKeysRef.current.clear();
    rightKeysRef.current.clear();
    gameRef.current?.releaseAllControls();
  }, []);

  // Size canvas sharply for active stage dimensions + devicePixelRatio
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const updateCanvasSize = (): void => {
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const scale = Math.min(rect.width / TABLE_WIDTH, rect.height / TABLE_HEIGHT);
      const cssWidth = Math.max(120, Math.floor(TABLE_WIDTH * scale));
      const cssHeight = Math.max(194, Math.floor(TABLE_HEIGHT * scale));
      const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2.5) : 1;
      const backingWidth = Math.max(1, Math.round(cssWidth * dpr));
      const backingHeight = Math.max(1, Math.round(cssHeight * dpr));

      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
      if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
        canvas.width = backingWidth;
        canvas.height = backingHeight;
      }
      canvasPxSizeRef.current = { width: backingWidth, height: backingHeight };
      drawNow();
    };

    updateCanvasSize();
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver(() => updateCanvasSize());
    observer.observe(stage);
    return () => observer.disconnect();
  }, [drawNow]);

  // Pause safely and release stuck controls when window blurs, minimizes, or tab hides
  useEffect(() => {
    if (!active) {
      releaseAllInputs();
      const game = gameRef.current;
      if (game && (game.phase === 'playing' || game.phase === 'launching')) {
        game.pause();
        syncHudNow();
        drawNow();
      }
    }
  }, [active, drawNow, releaseAllInputs, syncHudNow]);

  // Dispose audio context cleanly on unmount
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      releaseAllInputs();
      audio?.dispose();
    };
  }, [releaseAllInputs]);

  // Main requestAnimationFrame simulation & render loop
  useEffect(() => {
    const game = gameRef.current;
    if (!game) return;

    drawNow();
    if (!active || showHelp || confirmRestart) {
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();

    const frame = (now: number): void => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const prevPhase = game.phase;
      const prevScore = game.score;
      const prevBalls = game.ballsRemaining;
      const prevMult = game.multiplier;
      const prevMission = game.missionIndex;
      const prevProgress = game.missionProgress;

      game.update(dt);
      drawNow();

      const criticalChanged =
        game.phase !== prevPhase ||
        game.score !== prevScore ||
        game.ballsRemaining !== prevBalls ||
        game.multiplier !== prevMult ||
        game.missionIndex !== prevMission ||
        game.missionProgress !== prevProgress;

      if (criticalChanged || now - lastHudSyncRef.current > 80) {
        lastHudSyncRef.current = now;
        setHud(game.getHudSnapshot());
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [active, confirmRestart, drawNow, showHelp]);

  const handleStartOrNewGame = useCallback((): void => {
    audioRef.current?.unlock();
    setConfirmRestart(false);
    setShowHelp(false);
    releaseAllInputs();
    gameRef.current?.startNewGame();
    syncHudNow();
    drawNow();
  }, [drawNow, releaseAllInputs, syncHudNow]);

  const handleRequestRestart = useCallback((): void => {
    const game = gameRef.current;
    if (!game) return;
    if (game.phase === 'ready' || game.phase === 'game-over') {
      handleStartOrNewGame();
      return;
    }
    if (game.phase === 'playing' || game.phase === 'launching' || game.phase === 'ball-lost') {
      game.pause();
    }
    releaseAllInputs();
    setConfirmRestart(true);
    syncHudNow();
    drawNow();
  }, [drawNow, handleStartOrNewGame, releaseAllInputs, syncHudNow]);

  const handleTogglePause = useCallback((): void => {
    const game = gameRef.current;
    if (!game) return;
    audioRef.current?.unlock();
    releaseAllInputs();
    game.togglePause();
    syncHudNow();
    drawNow();
  }, [drawNow, releaseAllInputs, syncHudNow]);

  const handleToggleSound = useCallback((): void => {
    setSoundEnabled((prev) => {
      const next = !prev;
      audioRef.current?.setEnabled(next);
      if (next) audioRef.current?.unlock();
      return next;
    });
  }, []);

  const handleToggleHelp = useCallback((): void => {
    const game = gameRef.current;
    setShowHelp((prev) => {
      const next = !prev;
      if (next && game && (game.phase === 'playing' || game.phase === 'launching')) {
        game.pause();
        releaseAllInputs();
        syncHudNow();
        drawNow();
      }
      return next;
    });
  }, [drawNow, releaseAllInputs, syncHudNow]);

  // Global keyboard bindings strictly scoped to active focused window
  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (isEditableElement(e.target)) return;
      const game = gameRef.current;
      if (!game) return;

      const lower = e.key.toLowerCase();

      if (e.key === 'Escape') {
        if (confirmRestart) {
          e.preventDefault();
          setConfirmRestart(false);
          return;
        }
        if (showHelp) {
          e.preventDefault();
          setShowHelp(false);
          return;
        }
      }

      if (showHelp || confirmRestart) return;

      if (e.key === 'ArrowLeft' || lower === 'a' || lower === 'z') {
        e.preventDefault();
        audioRef.current?.unlock();
        if (!leftKeysRef.current.has(lower)) {
          leftKeysRef.current.add(lower);
          syncFlipperInputState();
        }
        return;
      }

      if (e.key === 'ArrowRight' || lower === 'd' || e.key === '/') {
        e.preventDefault();
        audioRef.current?.unlock();
        if (!rightKeysRef.current.has(lower)) {
          rightKeysRef.current.add(lower);
          syncFlipperInputState();
        }
        return;
      }

      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        if (e.repeat) return;
        audioRef.current?.unlock();
        if (game.phase === 'ready' || game.phase === 'game-over') {
          game.startNewGame();
          game.setPlungerHeld(true);
        } else if (game.phase === 'launching') {
          game.setPlungerHeld(true);
        }
        syncHudNow();
        drawNow();
        return;
      }

      if (lower === 'p' || e.key === 'Escape') {
        e.preventDefault();
        if (!e.repeat) {
          handleTogglePause();
        }
        return;
      }

      if (lower === 'r' && !e.repeat) {
        e.preventDefault();
        handleRequestRestart();
      }
    };

    const handleKeyUp = (e: KeyboardEvent): void => {
      const lower = e.key.toLowerCase();
      const game = gameRef.current;
      if (!game) return;

      if (e.key === 'ArrowLeft' || lower === 'a' || lower === 'z') {
        leftKeysRef.current.delete(lower);
        syncFlipperInputState();
        return;
      }

      if (e.key === 'ArrowRight' || lower === 'd' || e.key === '/') {
        rightKeysRef.current.delete(lower);
        syncFlipperInputState();
        return;
      }

      if (e.key === ' ' || e.code === 'Space') {
        if (game.phase === 'launching') {
          game.setPlungerHeld(false);
          syncHudNow();
          drawNow();
        }
      }
    };

    const handleWindowBlur = (): void => {
      releaseAllInputs();
      const game = gameRef.current;
      if (game && (game.phase === 'playing' || game.phase === 'launching')) {
        game.pause();
      }
      syncHudNow();
      drawNow();
    };

    const handleWindowPointerCancel = (): void => {
      releaseAllInputs();
      syncHudNow();
      drawNow();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('pointercancel', handleWindowPointerCancel);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('pointercancel', handleWindowPointerCancel);
    };
  }, [
    active,
    confirmRestart,
    drawNow,
    handleRequestRestart,
    handleTogglePause,
    releaseAllInputs,
    showHelp,
    syncFlipperInputState,
    syncHudNow,
  ]);

  const onFlipperPointerDown =
    (side: FlipperSide) =>
    (e: ReactPointerEvent<HTMLButtonElement>): void => {
      e.preventDefault();
      audioRef.current?.unlock();
      try {
        e.currentTarget.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore synthetic events
      }
      const set = side === 'left' ? leftPointersRef.current : rightPointersRef.current;
      set.add(e.pointerId);
      syncFlipperInputState();
    };

  const onFlipperPointerEnd =
    (side: FlipperSide) =>
    (e: ReactPointerEvent<HTMLButtonElement>): void => {
      const set = side === 'left' ? leftPointersRef.current : rightPointersRef.current;
      if (set.delete(e.pointerId)) {
        syncFlipperInputState();
      }
    };

  const onCenterActionPointerDown = (e: ReactPointerEvent<HTMLButtonElement>): void => {
    e.preventDefault();
    audioRef.current?.unlock();
    const game = gameRef.current;
    if (!game) return;

    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic events
    }

    if (game.phase === 'ready' || game.phase === 'game-over') {
      launchPointersRef.current.add(e.pointerId);
      game.startNewGame();
      game.setPlungerHeld(true);
      syncHudNow();
      drawNow();
      return;
    }

    if (game.phase === 'launching') {
      launchPointersRef.current.add(e.pointerId);
      game.setPlungerHeld(true);
      syncHudNow();
      drawNow();
      return;
    }

    if (game.phase === 'playing' || game.phase === 'paused') {
      handleTogglePause();
    }
  };

  const onCenterActionPointerEnd = (e: ReactPointerEvent<HTMLButtonElement>): void => {
    if (!launchPointersRef.current.delete(e.pointerId)) return;
    const game = gameRef.current;
    if (game && game.phase === 'launching' && launchPointersRef.current.size === 0) {
      game.setPlungerHeld(false);
      syncHudNow();
      drawNow();
    }
  };

  const onRootKeyDownCapture = (e: ReactKeyboardEvent<HTMLDivElement>): void => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.stopPropagation();
    }
  };

  const canPause = hud.phase === 'playing' || hud.phase === 'paused' || hud.phase === 'launching';
  const nextRank = SPACE_CADET_RANKS[hud.rankIndex + 1] ?? null;

  const centerDeckLabel =
    hud.phase === 'ready' || hud.phase === 'launching'
      ? 'LAUNCH'
      : hud.phase === 'game-over'
        ? 'PLAY AGAIN'
        : hud.phase === 'paused'
          ? 'RESUME'
          : 'PAUSE';

  return (
    <div
      className="pinball-app"
      data-phase={hud.phase}
      data-score={hud.score}
      data-highscore={hud.highScore}
      data-balls={hud.ballsRemaining}
      data-rank={hud.rankTitle}
      data-mission={hud.missionId}
      onKeyDownCapture={onRootKeyDownCapture}
    >
      <header className="pinball-hud" aria-label="Pinball Scoreboard and Controls">
        <div className="pinball-stats-group">
          <div className="pinball-marquee-plaque">
            <span className="pinball-marquee-title">3D PINBALL</span>
            <span className="pinball-marquee-sub">SPACE CADET</span>
          </div>

          <div className="pinball-led-grid">
            <div className="pinball-stat-box pinball-stat-primary">
              <span className="pinball-stat-label">Score</span>
              <span className="pinball-stat-value" data-testid="pinball-score">
                {hud.score.toLocaleString('en-US')}
              </span>
            </div>

            <div className="pinball-stat-box">
              <span className="pinball-stat-label">Best</span>
              <span className="pinball-stat-value" data-testid="pinball-highscore">
                {hud.highScore.toLocaleString('en-US')}
              </span>
            </div>

            <div className="pinball-stat-box">
              <span className="pinball-stat-label">Mult</span>
              <span className="pinball-stat-value">{hud.multiplier}x</span>
            </div>

            <div
              className="pinball-stat-box"
              aria-label={`Balls remaining: ${hud.ballsRemaining} of ${hud.totalBalls}`}
            >
              <span className="pinball-stat-label">Ball</span>
              <span className="pinball-balls-row" aria-hidden="true">
                {Array.from({ length: hud.totalBalls }, (_, idx) => (
                  <span
                    key={idx}
                    className={`pinball-ball-pip${idx >= hud.ballsRemaining ? ' spent' : ''}`}
                  />
                ))}
              </span>
            </div>

            <div className="pinball-stat-box pinball-shield-cell">
              <span className="pinball-stat-label">Shield</span>
              <span
                className={`pinball-stat-value ${hud.reEntryShieldActive ? 'pinball-shield-on' : 'pinball-shield-off'}`}
              >
                {hud.reEntryShieldActive ? 'ON' : 'OFF'}
              </span>
            </div>
          </div>

          <div className="pinball-mission-computer" aria-label="Rank and Mission Computer">
            <div className="pinball-rank-row">
              <span className="pinball-stat-label">Rank</span>
              <span className="pinball-rank-value" data-testid="pinball-rank">
                {hud.rankTitle}
              </span>
            </div>
            <div className="pinball-mission-row">
              <span className="pinball-mission-name">{hud.missionTitle}</span>
              <span className="pinball-mission-count">
                {hud.missionProgress}/{hud.missionTarget}
              </span>
            </div>
            <div className="pinball-mission-objective">{hud.missionObjective}</div>
            <div className="pinball-mission-leds" aria-label="Mission indicator lights">
              {SPACE_CADET_MISSIONS.map((m) => {
                const done = hud.completedMissions.includes(m.id);
                const current = hud.missionId === m.id;
                return (
                  <span
                    key={m.id}
                    className={`pinball-mission-led${done ? ' done' : current ? ' current' : ''}`}
                    title={m.title}
                  >
                    {m.shortLabel}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="pinball-desktop-telemetry" aria-label="Cadet Flight Telemetry">
            <div className="pinball-telemetry-row">
              <span className="pinball-stat-label">Next Rank</span>
              <span className="pinball-telemetry-val">
                {nextRank
                  ? `${nextRank.title} (${nextRank.minScore.toLocaleString('en-US')})`
                  : 'MAX RANK'}
              </span>
            </div>
            <div className="pinball-plunger-meter-wrap">
              <span className="pinball-stat-label">Booster Charge</span>
              <div className="pinball-plunger-bar">
                <div
                  className="pinball-plunger-fill"
                  style={{ width: `${Math.round(hud.plungerCharge * 100)}%` }}
                />
              </div>
            </div>
            <div className="pinball-key-legend">
              <div><span>Left Flipper</span><span>Z / A / ◀</span></div>
              <div><span>Right Flipper</span><span>/ / D / ▶</span></div>
              <div><span>Launch Ball</span><span>Space</span></div>
              <div><span>Pause / Reset</span><span>P / R</span></div>
            </div>
          </div>
        </div>

        <div className="pinball-toolbar-actions">
          <button
            type="button"
            className="pinball-tool-btn"
            onClick={handleTogglePause}
            disabled={!canPause}
          >
            {hud.phase === 'paused' ? 'Resume' : 'Pause'}
          </button>
          <button type="button" className="pinball-tool-btn" onClick={handleRequestRestart}>
            Restart
          </button>
          <button
            type="button"
            className="pinball-tool-btn"
            aria-pressed={soundEnabled}
            onClick={handleToggleSound}
          >
            {soundEnabled ? 'Sound On' : 'Sound Off'}
          </button>
          <button
            type="button"
            className="pinball-tool-btn"
            aria-pressed={showHelp}
            onClick={handleToggleHelp}
          >
            Help
          </button>
        </div>
      </header>

      <div className="pinball-status-strip" role="status" aria-live="polite">
        {hud.statusBanner}
      </div>

      <div className="pinball-stage" ref={stageRef}>
        <canvas
          ref={canvasRef}
          className="pinball-canvas"
          tabIndex={0}
          aria-label="Windows XP Space Cadet Pinball playfield canvas"
        />

        {hud.phase === 'ready' && !showHelp && !confirmRestart && (
          <div className="pinball-overlay" role="dialog" aria-label="Windows XP Pinball Start Screen">
            <div className="pinball-modal-card">
              <div className="pinball-modal-crest">3D PINBALL FOR WINDOWS</div>
              <h2 className="pinball-modal-title">Windows XP Pinball: Space Cadet</h2>
              <p className="pinball-modal-subtitle">
                Complete space missions, advance from Cadet to Fleet Admiral, and defend the galaxy!
              </p>
              <div className="pinball-help-panel pinball-classic-keys">
                <div>Left Flipper: <strong>ArrowLeft / A / Z</strong></div>
                <div>Right Flipper: <strong>ArrowRight / D / /</strong></div>
                <div>Plunger: <strong>Hold Space</strong> or <strong>LAUNCH</strong></div>
              </div>
              {hud.highScore > 0 && (
                <div className="pinball-modal-score">
                  High Score: {hud.highScore.toLocaleString('en-US')}
                </div>
              )}
              <div className="pinball-modal-actions">
                <button
                  type="button"
                  className="pinball-primary-btn"
                  onClick={handleStartOrNewGame}
                >
                  Start Game
                </button>
              </div>
            </div>
          </div>
        )}

        {hud.phase === 'paused' && !showHelp && !confirmRestart && (
          <div className="pinball-overlay" role="dialog" aria-label="Game Paused">
            <div className="pinball-modal-card">
              <h2 className="pinball-modal-title">Game Paused</h2>
              <p className="pinball-modal-subtitle">
                Current Rank: <strong>{hud.rankTitle}</strong> — {hud.score.toLocaleString('en-US')} pts
              </p>
              <div className="pinball-modal-actions">
                <button
                  type="button"
                  className="pinball-primary-btn"
                  onClick={handleTogglePause}
                >
                  Resume
                </button>
                <button
                  type="button"
                  className="pinball-secondary-btn"
                  onClick={handleRequestRestart}
                >
                  Restart
                </button>
              </div>
            </div>
          </div>
        )}

        {hud.phase === 'game-over' && !showHelp && !confirmRestart && (
          <div className="pinball-overlay" role="dialog" aria-label="Game Over">
            <div className="pinball-modal-card">
              <h2 className="pinball-modal-title">Game Over</h2>
              {hud.isNewHighScore && (
                <span className="pinball-new-record-badge">NEW HIGH SCORE!</span>
              )}
              <div className="pinball-modal-score">
                Final Score: {hud.score.toLocaleString('en-US')}
              </div>
              <p className="pinball-modal-subtitle">
                Rank Achieved: <strong>{hud.rankTitle}</strong> · Best Score:{' '}
                {hud.highScore.toLocaleString('en-US')}
              </p>
              <div className="pinball-modal-actions">
                <button
                  type="button"
                  className="pinball-primary-btn"
                  onClick={handleStartOrNewGame}
                >
                  Play Again
                </button>
              </div>
            </div>
          </div>
        )}

        {confirmRestart && (
          <div className="pinball-overlay" role="dialog" aria-label="Confirm Restart">
            <div className="pinball-modal-card">
              <h2 className="pinball-modal-title">Restart Game?</h2>
              <p className="pinball-modal-subtitle">
                Your current score ({hud.score.toLocaleString('en-US')}) will reset for a fresh 3
                balls.
              </p>
              <div className="pinball-modal-actions">
                <button
                  type="button"
                  className="pinball-primary-btn"
                  onClick={handleStartOrNewGame}
                >
                  Yes, Restart
                </button>
                <button
                  type="button"
                  className="pinball-secondary-btn"
                  onClick={() => setConfirmRestart(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {showHelp && (
          <div className="pinball-overlay" role="dialog" aria-label="Pinball Controls and Scoring">
            <div className="pinball-modal-card">
              <h2 className="pinball-modal-title">Controls &amp; Scoring</h2>
              <div className="pinball-help-panel">
                <strong>Keyboard:</strong>
                <ul>
                  <li>Left Flipper: ArrowLeft, A, or Z</li>
                  <li>Right Flipper: ArrowRight, D, or /</li>
                  <li>Launch Plunger: Hold &amp; release Space</li>
                  <li>Pause / Resume: P or Esc · Restart: R</li>
                </ul>
                <strong>Space Cadet Features &amp; Missions:</strong>
                <ul>
                  <li>Launch Ramp (Upper Left) &amp; Hyperspace (Upper Right)</li>
                  <li>Black Hole Wormhole (Mid Left) &amp; Re-Entry Outlane Shield</li>
                  <li>Pop Bumpers (100–150 pts), Fuel &amp; Satellite Banks (+1x Mult)</li>
                  <li>Top A-B-C Lanes (flippers rotate lights!) &amp; 6 Officer Missions</li>
                </ul>
              </div>
              <div className="pinball-modal-actions">
                <button
                  type="button"
                  className="pinball-primary-btn"
                  onClick={() => setShowHelp(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="pinball-controls-deck" aria-label="Touch Flipper and Plunger Controls">
        <button
          type="button"
          className={`pinball-flipper-btn${hud.leftFlipperPressed ? ' pressed' : ''}`}
          data-flipper="left"
          aria-pressed={hud.leftFlipperPressed}
          onPointerDown={onFlipperPointerDown('left')}
          onPointerUp={onFlipperPointerEnd('left')}
          onPointerCancel={onFlipperPointerEnd('left')}
          onLostPointerCapture={onFlipperPointerEnd('left')}
        >
          ◀ Left Flipper
        </button>

        <button
          type="button"
          className={`pinball-launch-btn${hud.plungerCharge > 0 ? ' pressed' : ''}`}
          onPointerDown={onCenterActionPointerDown}
          onPointerUp={onCenterActionPointerEnd}
          onPointerCancel={onCenterActionPointerEnd}
          onLostPointerCapture={onCenterActionPointerEnd}
        >
          {centerDeckLabel}
        </button>

        <button
          type="button"
          className={`pinball-flipper-btn${hud.rightFlipperPressed ? ' pressed' : ''}`}
          data-flipper="right"
          aria-pressed={hud.rightFlipperPressed}
          onPointerDown={onFlipperPointerDown('right')}
          onPointerUp={onFlipperPointerEnd('right')}
          onPointerCancel={onFlipperPointerEnd('right')}
          onLostPointerCapture={onFlipperPointerEnd('right')}
        >
          Right Flipper ▶
        </button>
      </div>
    </div>
  );
}

export default PinballApp;
