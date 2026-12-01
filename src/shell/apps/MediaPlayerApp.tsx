import React, { useState, useEffect, useRef, useCallback } from 'react';
import { soundManager } from '../../sound/soundManager';
import { withBasePath } from '../../app/basePath';
import './MediaPlayerApp.css';

export interface MediaTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  durationFormatted: string;
  url: string;
  filename: string;
  fileSize?: string;
  format?: string;
  isLocal?: boolean;
}

export type VizMode = 'Bars and Waves' | 'Cosmic Ambience' | 'Scope';
export type WmpTab = 'nowPlaying' | 'library' | 'skin';
export type MenuDropdown = 'file' | 'view' | 'play' | 'tools' | 'help' | null;

export function formatTime(sec: number): string {
  if (isNaN(sec) || !isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function createSampleTrack(): MediaTrack {
  return {
    id: 'sample-xp-logon',
    title: 'Windows XP Logon Sound',
    artist: 'Microsoft Corporation',
    album: 'Windows XP System Sound Scheme',
    duration: 4.15,
    durationFormatted: '00:04',
    url: withBasePath('sounds/logon.wav'),
    filename: 'Windows XP Logon Sound.wav',
    fileSize: '206 KB',
    format: 'WAV',
    isLocal: false,
  };
}

export function MediaPlayerApp() {
  const [activeTab, setActiveTab] = useState<WmpTab>('nowPlaying');
  const [playlist, setPlaylist] = useState<MediaTrack[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [vizMode, setVizMode] = useState<VizMode>('Bars and Waves');
  const [playbackStatus, setPlaybackStatus] = useState<string>('No File');
  const [hasError, setHasError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [openMenu, setOpenMenu] = useState<MenuDropdown>(null);
  const [selectedSkin, setSelectedSkin] = useState<'luna-blue' | 'classic-silver' | 'royale'>('luna-blue');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Web Audio API refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);

  // Lifecycle & tracking refs
  const isMountedRef = useRef<boolean>(true);
  const isSeekingRef = useRef<boolean>(false);
  const shouldAutoplayRef = useRef<boolean>(false);
  const createdUrlsRef = useRef<string[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const currentTrack: MediaTrack | null =
    currentTrackIndex >= 0 && currentTrackIndex < playlist.length
      ? playlist[currentTrackIndex] ?? null
      : null;

  // Cleanup Object URLs and Web Audio API on unmount
  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;

      // 1. Pause and clear audio element
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
      }

      // 2. Cancel animation frame
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }

      // 3. Close AudioContext
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }

      // 4. Revoke all created Object URLs
      createdUrlsRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore revocation errors
        }
      });
      createdUrlsRef.current = [];
    };
  }, []);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Initialize Web Audio API in response to user interaction
  const initWebAudio = useCallback(() => {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      try {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128; // 64 frequency bins
        analyser.smoothingTimeConstant = 0.82;
        analyserRef.current = analyser;

        if (audioRef.current && !sourceNodeRef.current) {
          const source = ctx.createMediaElementSource(audioRef.current);
          sourceNodeRef.current = source;
          source.connect(analyser);
          analyser.connect(ctx.destination);
        }
      } catch (e) {
        console.warn('Web Audio initialization note:', e);
      }
    }

    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, []);

  // Visualizer Animation Loop (Truthful: renders real frequency data when playing; static idle baseline when paused)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const renderViz = () => {
      const width = canvas.width;
      const height = canvas.height;

      // Clear stage canvas: Windows XP dark navy
      ctx.fillStyle = '#060a14';
      ctx.fillRect(0, 0, width, height);

      const analyser = analyserRef.current;
      const hasActiveAudio = isPlaying && !!analyser && !!currentTrack;

      if (vizMode === 'Bars and Waves') {
        const barCount = 32;
        const barWidth = Math.max(3, Math.floor((width - (barCount - 1) * 2 - 12) / barCount));
        const dataArray = new Uint8Array(analyser ? analyser.frequencyBinCount : 32);

        if (hasActiveAudio) {
          analyser.getByteFrequencyData(dataArray);
        }

        for (let i = 0; i < barCount; i++) {
          let amp = 0;
          if (hasActiveAudio) {
            const binIndex = Math.min(
              Math.floor((i / barCount) * dataArray.length),
              dataArray.length - 1
            );
            amp = (dataArray[binIndex] || 0) / 255;
          }

          const barHeight = hasActiveAudio && amp > 0.02
            ? Math.max(4, Math.floor(amp * (height * 0.76)))
            : 2;

          const x = 6 + i * (barWidth + 2);
          const y = height - barHeight - 12;

          if (hasActiveAudio && barHeight > 2) {
            // Windows XP Luna Cyan-to-Blue Gradient
            const grad = ctx.createLinearGradient(0, y, 0, y + barHeight);
            grad.addColorStop(0, '#38bdf8');
            grad.addColorStop(0.5, '#3b82f6');
            grad.addColorStop(1, '#1e3a8a');

            ctx.fillStyle = grad;
            ctx.fillRect(x, y, barWidth, barHeight);

            // Floating peak cap
            ctx.fillStyle = '#93c5fd';
            ctx.fillRect(x, y - 2, barWidth, 2);
          } else {
            // Truthful idle baseline cap — calm and static, no fake sinusoidal oscillation!
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(x, height - 14, barWidth, 2);
          }
        }
      } else if (vizMode === 'Scope') {
        // Time-domain oscilloscope
        ctx.beginPath();
        ctx.lineWidth = 2;
        ctx.strokeStyle = hasActiveAudio ? '#38bdf8' : '#1e3a5f';

        if (hasActiveAudio) {
          const timeData = new Uint8Array(analyser.fftSize);
          analyser.getByteTimeDomainData(timeData);

          const sliceWidth = width / timeData.length;
          let x = 0;

          for (let i = 0; i < timeData.length; i++) {
            const v = (timeData[i] || 128) / 128.0; // 1.0 is mid-screen
            const y = (v * height) / 2;

            if (i === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
            x += sliceWidth;
          }
        } else {
          // Truthful idle flat centerline
          ctx.moveTo(0, height / 2);
          ctx.lineTo(width, height / 2);
        }
        ctx.stroke();
      } else if (vizMode === 'Cosmic Ambience') {
        // Radial frequency energy rings
        const cx = width / 2;
        const cy = height / 2;
        const rings = 5;

        let energy = 0;
        if (hasActiveAudio) {
          const freqData = new Uint8Array(analyser.frequencyBinCount);
          analyser.getByteFrequencyData(freqData);
          // Sample lower/mid bass energy
          const sampleCount = Math.min(16, freqData.length);
          let sum = 0;
          for (let k = 0; k < sampleCount; k++) sum += freqData[k] || 0;
          energy = sum / sampleCount / 255;
        }

        for (let r = 1; r <= rings; r++) {
          const baseRadius = r * 22;
          const radius = hasActiveAudio ? baseRadius + energy * 26 * r : baseRadius;

          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(5, radius), 0, Math.PI * 2);
          ctx.strokeStyle = hasActiveAudio
            ? `hsla(${(r * 55 + energy * 160) % 360}, 75%, 60%, ${0.25 + energy * 0.7})`
            : 'rgba(30, 58, 95, 0.35)';
          ctx.lineWidth = hasActiveAudio ? 1.5 + energy * 2.5 : 1;
          ctx.stroke();
        }
      }

      animId = requestAnimationFrame(renderViz);
    };

    animId = requestAnimationFrame(renderViz);
    animFrameRef.current = animId;

    return () => {
      cancelAnimationFrame(animId);
      animFrameRef.current = null;
    };
  }, [isPlaying, vizMode, currentTrack]);

  // Handle local audio file selection from file input
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) {
      // User cancelled file selection dialog
      return;
    }

    initWebAudio();

    const newTracks: MediaTrack[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file) continue;

      const objectUrl = URL.createObjectURL(file);
      createdUrlsRef.current.push(objectUrl);

      const title = file.name.replace(/\.[^/.]+$/, '');
      const formatExt = file.type ? file.type.replace(/^audio\//, '').toUpperCase() : file.name.split('.').pop()?.toUpperCase() || 'AUDIO';
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);

      newTracks.push({
        id: `local-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
        title,
        artist: 'Local Audio',
        album: 'Local File',
        duration: 0,
        durationFormatted: '--:--',
        url: objectUrl,
        filename: file.name,
        fileSize: `${sizeMb} MB`,
        format: formatExt,
        isLocal: true,
      });
    }

    // Reset input value to allow selecting same file again
    e.target.value = '';

    setPlaylist((prev) => {
      const updated = [...prev, ...newTracks];
      if (prev.length === 0 && updated.length > 0) {
        // Select and prepare to play the first loaded track
        setCurrentTrackIndex(0);
        setCurrentTime(0);
        setHasError(false);
        setErrorMessage('');
        setPlaybackStatus('Loading...');
        shouldAutoplayRef.current = true;
      }
      return updated;
    });

    soundManager.playSystemSound('menu-command');
  };

  // Add sample audio track
  const handleAddSampleTrack = () => {
    initWebAudio();
    const sample = createSampleTrack();
    setPlaylist((prev) => {
      const exists = prev.some((t) => t.id === sample.id);
      if (exists) {
        const idx = prev.findIndex((t) => t.id === sample.id);
        setCurrentTrackIndex(idx);
        setCurrentTime(0);
        shouldAutoplayRef.current = true;
        return prev;
      }
      const updated = [...prev, sample];
      if (prev.length === 0) {
        setCurrentTrackIndex(0);
        setCurrentTime(0);
        shouldAutoplayRef.current = true;
      }
      return updated;
    });
    setOpenMenu(null);
    soundManager.playSystemSound('menu-command');
  };

  // Clear playlist
  const handleClearPlaylist = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
    // Revoke local object URLs
    createdUrlsRef.current.forEach((url) => {
      try {
        URL.revokeObjectURL(url);
      } catch {}
    });
    createdUrlsRef.current = [];

    setPlaylist([]);
    setCurrentTrackIndex(-1);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setPlaybackStatus('No File');
    setHasError(false);
    setErrorMessage('');
    setOpenMenu(null);
    soundManager.playSystemSound('menu-command');
  };

  // Play a specific track index
  const playTrackAtIndex = (index: number) => {
    if (index < 0 || index >= playlist.length) return;
    initWebAudio();
    setCurrentTrackIndex(index);
    setCurrentTime(0);
    setHasError(false);
    setErrorMessage('');
    setPlaybackStatus('Loading...');
    shouldAutoplayRef.current = true;
    soundManager.playSystemSound('menu-command');
  };

  // Play / Pause toggle
  const togglePlay = () => {
    if (!currentTrack) {
      // If no track is loaded, trigger open file
      fileInputRef.current?.click();
      return;
    }

    initWebAudio();
    soundManager.playSystemSound('menu-command');

    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      try {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              if (isMountedRef.current) {
                setIsPlaying(true);
                setPlaybackStatus('Playing');
              }
            })
            .catch((err: unknown) => {
              if (isMountedRef.current) {
                console.warn('Playback error or policy restriction:', err);
                setIsPlaying(false);
                setPlaybackStatus('Paused');
              }
            });
        } else {
          setIsPlaying(true);
          setPlaybackStatus('Playing');
        }
      } catch (err: unknown) {
        console.warn('Synchronous playback error:', err);
        setIsPlaying(false);
      }
    }
  };

  // Stop playback
  const handleStop = () => {
    soundManager.playSystemSound('menu-command');
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setPlaybackStatus(currentTrack ? 'Stopped' : 'No File');
  };

  // Previous Track
  const handlePrev = () => {
    soundManager.playSystemSound('menu-command');
    if (playlist.length === 0) return;

    // Authentic behavior: if playing > 3 seconds, restart current track
    if (currentTime > 3 && audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    const prevIndex = currentTrackIndex > 0 ? currentTrackIndex - 1 : playlist.length - 1;
    playTrackAtIndex(prevIndex);
  };

  // Next Track
  const handleNext = () => {
    soundManager.playSystemSound('menu-command');
    if (playlist.length === 0) return;
    const nextIndex = (currentTrackIndex + 1) % playlist.length;
    playTrackAtIndex(nextIndex);
  };

  // Seek Scrubber
  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = Number(e.target.value);
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  // Volume Change
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = Number(e.target.value);
    setVolume(newVol);
    setIsMuted(false);
    if (audioRef.current) {
      audioRef.current.volume = newVol;
      audioRef.current.muted = false;
    }
  };

  // Mute / Unmute Toggle
  const toggleMute = () => {
    soundManager.playSystemSound('menu-command');
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
  };

  // Cycle Visualizer Mode
  const cycleVizMode = () => {
    soundManager.playSystemSound('menu-command');
    setVizMode((prev) => {
      if (prev === 'Bars and Waves') return 'Cosmic Ambience';
      if (prev === 'Cosmic Ambience') return 'Scope';
      return 'Bars and Waves';
    });
  };

  // Genuine Audio Element Event Handlers
  const handleLoadedMetadata = () => {
    if (!audioRef.current || !isMountedRef.current) return;
    const dur = audioRef.current.duration;
    if (!isNaN(dur) && isFinite(dur)) {
      setDuration(dur);
      setPlaylist((prev) =>
        prev.map((t, idx) =>
          idx === currentTrackIndex
            ? { ...t, duration: dur, durationFormatted: formatTime(dur) }
            : t
        )
      );
    }
    setHasError(false);
    setErrorMessage('');
    setPlaybackStatus('Ready');

    if (shouldAutoplayRef.current) {
      shouldAutoplayRef.current = false;
      try {
        const p = audioRef.current.play();
        if (p !== undefined && typeof p.then === 'function') {
          p.then(() => {
            if (isMountedRef.current) {
              setIsPlaying(true);
              setPlaybackStatus('Playing');
            }
          }).catch((err) => {
            if (isMountedRef.current) {
              console.warn('Autoplay prevented:', err);
              setIsPlaying(false);
              setPlaybackStatus('Paused');
            }
          });
        } else {
          setIsPlaying(true);
          setPlaybackStatus('Playing');
        }
      } catch (err) {
        console.warn('Autoplay exception:', err);
        setIsPlaying(false);
      }
    }
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current || !isMountedRef.current || isSeekingRef.current) return;
    setCurrentTime(audioRef.current.currentTime);
  };

  const handlePlay = () => {
    if (!isMountedRef.current) return;
    setIsPlaying(true);
    setPlaybackStatus('Playing');
  };

  const handlePause = () => {
    if (!isMountedRef.current) return;
    setIsPlaying(false);
    if (playbackStatus !== 'Completed' && !hasError) {
      setPlaybackStatus('Paused');
    }
  };

  const handleEnded = () => {
    if (!isMountedRef.current) return;
    setIsPlaying(false);
    setCurrentTime(0);

    // If more tracks exist in playlist, advance to next
    if (playlist.length > 1 && currentTrackIndex < playlist.length - 1) {
      playTrackAtIndex(currentTrackIndex + 1);
    } else {
      setPlaybackStatus('Completed');
    }
  };

  const handleVolumeEvent = () => {
    if (!audioRef.current || !isMountedRef.current) return;
    setVolume(audioRef.current.volume);
    setIsMuted(audioRef.current.muted);
  };

  const handleError = () => {
    if (!isMountedRef.current) return;
    const mediaError = audioRef.current?.error;
    let msg = 'Failed to load or decode audio file';
    if (mediaError) {
      if (mediaError.code === 4) {
        msg = 'Unsupported audio format or file inaccessible';
      } else if (mediaError.code === 3) {
        msg = 'Audio decoding error (corrupted media stream)';
      } else if (mediaError.code === 2) {
        msg = 'Network transmission error';
      } else if (mediaError.code === 1) {
        msg = 'Playback aborted by user';
      }
    }
    setHasError(true);
    setErrorMessage(msg);
    setIsPlaying(false);
    setPlaybackStatus('Error');
  };

  const handleWaiting = () => {
    if (!isMountedRef.current) return;
    setPlaybackStatus('Buffering...');
  };

  return (
    <div
      ref={containerRef}
      className={`xp-wmp-container skin-${selectedSkin}`}
      role="application"
      aria-label="Windows Media Player"
    >
      {/* Hidden Native Audio Element */}
      <audio
        ref={audioRef}
        src={currentTrack ? currentTrack.url : undefined}
        preload="metadata"
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onPlay={handlePlay}
        onPause={handlePause}
        onEnded={handleEnded}
        onVolumeChange={handleVolumeEvent}
        onError={handleError}
        onWaiting={handleWaiting}
        style={{ display: 'none' }}
      />

      {/* Hidden Native File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*, .mp3, .wav, .ogg, .m4a, .aac, .flac, .wma"
        multiple
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {/* Top Windows XP Menu Bar */}
      <div className="xp-wmp-menubar" role="menubar">
        <div className="xp-wmp-menu-wrapper">
          <span
            className={`xp-wmp-menu-item ${openMenu === 'file' ? 'active' : ''}`}
            role="menuitem"
            tabIndex={0}
            onClick={() => setOpenMenu((prev) => (prev === 'file' ? null : 'file'))}
          >
            File
          </span>
          {openMenu === 'file' && (
            <div className="xp-wmp-dropdown-menu" role="menu">
              <button
                type="button"
                className="xp-wmp-dropdown-item"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  fileInputRef.current?.click();
                }}
              >
                <span>Open Audio File...</span>
                <span className="xp-wmp-shortcut">Ctrl+O</span>
              </button>
              <button
                type="button"
                className="xp-wmp-dropdown-item"
                role="menuitem"
                onClick={handleAddSampleTrack}
              >
                <span>Load Windows XP Sample Sound</span>
              </button>
              <div className="xp-wmp-dropdown-divider" />
              <button
                type="button"
                className="xp-wmp-dropdown-item"
                role="menuitem"
                disabled={playlist.length === 0}
                onClick={handleClearPlaylist}
              >
                <span>Clear Playlist</span>
              </button>
            </div>
          )}
        </div>

        <div className="xp-wmp-menu-wrapper">
          <span
            className={`xp-wmp-menu-item ${openMenu === 'view' ? 'active' : ''}`}
            role="menuitem"
            tabIndex={0}
            onClick={() => setOpenMenu((prev) => (prev === 'view' ? null : 'view'))}
          >
            View
          </span>
          {openMenu === 'view' && (
            <div className="xp-wmp-dropdown-menu" role="menu">
              <button
                type="button"
                className={`xp-wmp-dropdown-item ${activeTab === 'nowPlaying' ? 'checked' : ''}`}
                role="menuitem"
                onClick={() => {
                  setActiveTab('nowPlaying');
                  setOpenMenu(null);
                }}
              >
                <span>Now Playing</span>
              </button>
              <button
                type="button"
                className={`xp-wmp-dropdown-item ${activeTab === 'library' ? 'checked' : ''}`}
                role="menuitem"
                onClick={() => {
                  setActiveTab('library');
                  setOpenMenu(null);
                }}
              >
                <span>Media Library</span>
              </button>
              <button
                type="button"
                className={`xp-wmp-dropdown-item ${activeTab === 'skin' ? 'checked' : ''}`}
                role="menuitem"
                onClick={() => {
                  setActiveTab('skin');
                  setOpenMenu(null);
                }}
              >
                <span>Skin Chooser</span>
              </button>
              <div className="xp-wmp-dropdown-divider" />
              <div className="xp-wmp-dropdown-header">Visualizations</div>
              {(['Bars and Waves', 'Cosmic Ambience', 'Scope'] as VizMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`xp-wmp-dropdown-item ${vizMode === mode ? 'checked' : ''}`}
                  role="menuitem"
                  onClick={() => {
                    setVizMode(mode);
                    setOpenMenu(null);
                  }}
                >
                  <span>{mode}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="xp-wmp-menu-wrapper">
          <span
            className={`xp-wmp-menu-item ${openMenu === 'play' ? 'active' : ''}`}
            role="menuitem"
            tabIndex={0}
            onClick={() => setOpenMenu((prev) => (prev === 'play' ? null : 'play'))}
          >
            Play
          </span>
          {openMenu === 'play' && (
            <div className="xp-wmp-dropdown-menu" role="menu">
              <button
                type="button"
                className="xp-wmp-dropdown-item"
                role="menuitem"
                disabled={!currentTrack}
                onClick={() => {
                  setOpenMenu(null);
                  togglePlay();
                }}
              >
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
                <span className="xp-wmp-shortcut">Space</span>
              </button>
              <button
                type="button"
                className="xp-wmp-dropdown-item"
                role="menuitem"
                disabled={!currentTrack}
                onClick={() => {
                  setOpenMenu(null);
                  handleStop();
                }}
              >
                <span>Stop</span>
              </button>
              <button
                type="button"
                className="xp-wmp-dropdown-item"
                role="menuitem"
                disabled={playlist.length <= 1}
                onClick={() => {
                  setOpenMenu(null);
                  handlePrev();
                }}
              >
                <span>Previous Track</span>
              </button>
              <button
                type="button"
                className="xp-wmp-dropdown-item"
                role="menuitem"
                disabled={playlist.length <= 1}
                onClick={() => {
                  setOpenMenu(null);
                  handleNext();
                }}
              >
                <span>Next Track</span>
              </button>
              <div className="xp-wmp-dropdown-divider" />
              <button
                type="button"
                className="xp-wmp-dropdown-item"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  toggleMute();
                }}
              >
                <span>{isMuted ? 'Unmute' : 'Mute'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="xp-wmp-menu-wrapper">
          <span
            className={`xp-wmp-menu-item ${openMenu === 'tools' ? 'active' : ''}`}
            role="menuitem"
            tabIndex={0}
            onClick={() => setOpenMenu((prev) => (prev === 'tools' ? null : 'tools'))}
          >
            Tools
          </span>
          {openMenu === 'tools' && (
            <div className="xp-wmp-dropdown-menu" role="menu">
              <button
                type="button"
                className="xp-wmp-dropdown-item"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  cycleVizMode();
                }}
              >
                <span>Cycle Visualization</span>
              </button>
              <button
                type="button"
                className="xp-wmp-dropdown-item"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  fileInputRef.current?.click();
                }}
              >
                <span>Add Local Media...</span>
              </button>
            </div>
          )}
        </div>

        <div className="xp-wmp-menu-wrapper">
          <span
            className={`xp-wmp-menu-item ${openMenu === 'help' ? 'active' : ''}`}
            role="menuitem"
            tabIndex={0}
            onClick={() => setOpenMenu((prev) => (prev === 'help' ? null : 'help'))}
          >
            Help
          </span>
          {openMenu === 'help' && (
            <div className="xp-wmp-dropdown-menu" role="menu">
              <button
                type="button"
                className="xp-wmp-dropdown-item"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  alert(
                    'Windows Media Player 9 Series for Windows XP (Luna Blue)\n\n' +
                      'Features:\n' +
                      '• Native HTMLAudioElement playback engine\n' +
                      '• Local audio file selection (MP3, WAV, OGG, M4A, FLAC)\n' +
                      '• Real-time Web Audio API AnalyserNode frequency visualization\n' +
                      '• Zero server uploads — 100% private in-browser decoding'
                  );
                }}
              >
                <span>About Windows Media Player</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Body */}
      <div className="xp-wmp-body">
        {/* Left Navigation Tabs */}
        <div className="xp-wmp-nav-tabs" role="tablist" aria-label="Media Player Navigation">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'nowPlaying'}
            className={`xp-wmp-nav-btn ${activeTab === 'nowPlaying' ? 'active' : ''}`}
            onClick={() => setActiveTab('nowPlaying')}
          >
            ▶ Now Playing
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'library'}
            className={`xp-wmp-nav-btn ${activeTab === 'library' ? 'active' : ''}`}
            onClick={() => setActiveTab('library')}
          >
            ♫ Media Library
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'skin'}
            className={`xp-wmp-nav-btn ${activeTab === 'skin' ? 'active' : ''}`}
            onClick={() => setActiveTab('skin')}
          >
            🎨 Skin Chooser
          </button>

          {/* Quick File Action in Nav Sidebar */}
          <div className="xp-wmp-nav-quick-actions">
            <button
              type="button"
              className="xp-wmp-quick-open-btn"
              onClick={() => fileInputRef.current?.click()}
              title="Open local audio file"
            >
              📂 Open File...
            </button>
            <button
              type="button"
              className="xp-wmp-quick-sample-btn"
              onClick={handleAddSampleTrack}
              title="Load Windows XP sample audio"
            >
              🎵 Load Sample
            </button>
          </div>
        </div>

        {/* Center Stage Area */}
        <div className="xp-wmp-stage">
          {activeTab === 'nowPlaying' && (
            <>
              <div className="xp-wmp-stage-header">
                <div className="xp-wmp-header-info">
                  <div className="xp-wmp-track-title">
                    {currentTrack ? currentTrack.title : 'Windows Media Player'}
                  </div>
                  <div className="xp-wmp-track-meta">
                    {currentTrack
                      ? `${currentTrack.artist} — ${currentTrack.album} (${currentTrack.filename})`
                      : 'No media file loaded • Click "Open File" to load audio from your computer'}
                  </div>
                </div>
                {currentTrack && (
                  <button
                    type="button"
                    className="xp-wmp-viz-mode-badge"
                    onClick={cycleVizMode}
                    title="Click to switch visualization mode"
                  >
                    Mode: {vizMode}
                  </button>
                )}
              </div>

              {hasError && (
                <div className="xp-wmp-error-banner" role="alert">
                  <span className="xp-wmp-error-icon">⚠️</span>
                  <span className="xp-wmp-error-text">{errorMessage}</span>
                  <button
                    type="button"
                    className="xp-wmp-error-dismiss"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Open Another File...
                  </button>
                </div>
              )}

              <div className="xp-wmp-visualizer-area">
                {currentTrack ? (
                  <canvas
                    ref={canvasRef}
                    className="xp-wmp-viz-canvas"
                    width={440}
                    height={260}
                  />
                ) : (
                  <div className="xp-wmp-welcome-stage">
                    <div className="xp-wmp-welcome-logo">
                      <div className="xp-wmp-logo-circle">
                        <span className="xp-wmp-logo-play">▶</span>
                      </div>
                    </div>
                    <div className="xp-wmp-welcome-title">Windows Media Player 9 Series</div>
                    <div className="xp-wmp-welcome-desc">
                      Select local audio files from your computer for instant native in-browser playback with real-time frequency visualization.
                    </div>
                    <div className="xp-wmp-welcome-buttons">
                      <button
                        type="button"
                        className="xp-wmp-welcome-btn primary"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        📂 Open Local Audio File...
                      </button>
                      <button
                        type="button"
                        className="xp-wmp-welcome-btn secondary"
                        onClick={handleAddSampleTrack}
                      >
                        🎵 Load XP System Audio Sample
                      </button>
                    </div>
                    <div className="xp-wmp-welcome-formats">
                      Supported formats: MP3, WAV, OGG, M4A, FLAC, AAC
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'library' && (
            <div className="xp-wmp-library-pane">
              <div className="xp-wmp-library-toolbar">
                <button
                  type="button"
                  className="xp-wmp-lib-tool-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  📂 Open File...
                </button>
                <button
                  type="button"
                  className="xp-wmp-lib-tool-btn"
                  onClick={handleAddSampleTrack}
                >
                  ➕ Add Sample
                </button>
                <button
                  type="button"
                  className="xp-wmp-lib-tool-btn"
                  disabled={playlist.length === 0}
                  onClick={handleClearPlaylist}
                >
                  🗑 Clear All
                </button>
                <span className="xp-wmp-lib-stats">
                  {playlist.length} {playlist.length === 1 ? 'item' : 'items'} in library
                </span>
              </div>

              <div className="xp-wmp-library-table-wrapper">
                <table className="xp-wmp-library-table">
                  <thead>
                    <tr>
                      <th style={{ width: 30 }}>#</th>
                      <th>Title</th>
                      <th style={{ width: 80 }}>Duration</th>
                      <th>Filename</th>
                      <th style={{ width: 70 }}>Size</th>
                      <th style={{ width: 60 }}>Format</th>
                    </tr>
                  </thead>
                  <tbody>
                    {playlist.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="xp-wmp-empty-table-cell">
                          No audio files in library. Click &quot;Open File...&quot; or &quot;Add Sample&quot; above.
                        </td>
                      </tr>
                    ) : (
                      playlist.map((track, idx) => {
                        const isCurrent = idx === currentTrackIndex;
                        return (
                          <tr
                            key={track.id}
                            className={`xp-wmp-library-row ${isCurrent ? 'active' : ''}`}
                            onDoubleClick={() => {
                              playTrackAtIndex(idx);
                              setActiveTab('nowPlaying');
                            }}
                          >
                            <td>{isCurrent && isPlaying ? '▶' : idx + 1}</td>
                            <td className="xp-wmp-table-title" title={track.title}>
                              {track.title}
                            </td>
                            <td>{track.durationFormatted}</td>
                            <td className="xp-wmp-table-filename" title={track.filename}>
                              {track.filename}
                            </td>
                            <td>{track.fileSize || '--'}</td>
                            <td>{track.format || 'AUDIO'}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'skin' && (
            <div className="xp-wmp-skin-pane">
              <div className="xp-wmp-skin-title">Windows Media Player Skin Chooser</div>
              <div className="xp-wmp-skin-list">
                <div
                  className={`xp-wmp-skin-card ${selectedSkin === 'luna-blue' ? 'active' : ''}`}
                  onClick={() => setSelectedSkin('luna-blue')}
                >
                  <div className="xp-wmp-skin-preview luna-blue" />
                  <div className="xp-wmp-skin-name">Windows XP Luna Blue (Default)</div>
                  <div className="xp-wmp-skin-desc">Authentic Windows XP Professional Luna Blue theme with curved brushed metallic transport bar.</div>
                </div>

                <div
                  className={`xp-wmp-skin-card ${selectedSkin === 'classic-silver' ? 'active' : ''}`}
                  onClick={() => setSelectedSkin('classic-silver')}
                >
                  <div className="xp-wmp-skin-preview classic-silver" />
                  <div className="xp-wmp-skin-name">Corporate Silver</div>
                  <div className="xp-wmp-skin-desc">Classic executive metallic silver palette matching Windows XP Silver color scheme.</div>
                </div>

                <div
                  className={`xp-wmp-skin-card ${selectedSkin === 'royale' ? 'active' : ''}`}
                  onClick={() => setSelectedSkin('royale')}
                >
                  <div className="xp-wmp-skin-preview royale" />
                  <div className="xp-wmp-skin-name">Royale / Energy Blue</div>
                  <div className="xp-wmp-skin-desc">Windows XP Media Center Edition high-contrast cobalt blue aesthetic.</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Playlist Pane (Visible in Now Playing tab) */}
        {activeTab === 'nowPlaying' && (
          <div className="xp-wmp-playlist-pane">
            <div className="xp-wmp-playlist-header">
              <span>Playlist ({playlist.length})</span>
              <div className="xp-wmp-playlist-header-actions">
                <button
                  type="button"
                  className="xp-wmp-pl-action-btn"
                  onClick={() => fileInputRef.current?.click()}
                  title="Add audio files to playlist"
                >
                  + Add
                </button>
                <button
                  type="button"
                  className="xp-wmp-pl-action-btn"
                  onClick={handleClearPlaylist}
                  disabled={playlist.length === 0}
                  title="Clear playlist"
                >
                  Clear
                </button>
              </div>
            </div>
            <ul className="xp-wmp-playlist-list" role="listbox" aria-label="Playlist items">
              {playlist.length === 0 ? (
                <li className="xp-wmp-playlist-empty">
                  No files loaded.<br />
                  Click <strong>+ Add</strong> or <strong>Open File...</strong> to select audio.
                </li>
              ) : (
                playlist.map((track, idx) => {
                  const isSelected = idx === currentTrackIndex;
                  return (
                    <li
                      key={track.id}
                      role="option"
                      aria-selected={isSelected}
                      className={`xp-wmp-playlist-item ${isSelected ? 'active' : ''}`}
                      onClick={() => playTrackAtIndex(idx)}
                    >
                      <span className="xp-wmp-item-name" title={track.filename || track.title}>
                        {isSelected && isPlaying ? '▶ ' : `${idx + 1}. `}
                        {track.title}
                      </span>
                      <span className="xp-wmp-item-dur">{track.durationFormatted}</span>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}
      </div>

      {/* Bottom Transport Controls Bar */}
      <div className="xp-wmp-bottom-bar">
        {/* Scrubber / Progress Bar Row */}
        <div className="xp-wmp-scrubber-row">
          <span className="xp-wmp-time-text">
            {formatTime(currentTime)} / {currentTrack ? formatTime(duration) : '00:00'}
          </span>
          <input
            type="range"
            className="xp-wmp-slider"
            min={0}
            max={duration > 0 ? duration : 100}
            step={0.1}
            value={currentTime}
            disabled={!currentTrack || duration <= 0}
            onChange={handleSeekChange}
            onMouseDown={() => {
              isSeekingRef.current = true;
            }}
            onMouseUp={() => {
              isSeekingRef.current = false;
            }}
            onTouchStart={() => {
              isSeekingRef.current = true;
            }}
            onTouchEnd={() => {
              isSeekingRef.current = false;
            }}
            aria-label="Seek track position"
          />
        </div>

        {/* Control Buttons & Indicators Row */}
        <div className="xp-wmp-controls-row">
          <div className="xp-wmp-transport-group">
            <button
              type="button"
              className="xp-wmp-ctrl-btn"
              onClick={handlePrev}
              disabled={playlist.length === 0}
              title="Previous Track"
              aria-label="Previous Track"
            >
              ⏮
            </button>
            <button
              type="button"
              className="xp-wmp-ctrl-btn play-btn"
              onClick={togglePlay}
              title={isPlaying ? 'Pause' : 'Play'}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? '⏸' : '▶'}
            </button>
            <button
              type="button"
              className="xp-wmp-ctrl-btn"
              onClick={handleStop}
              disabled={!currentTrack && currentTime === 0}
              title="Stop"
              aria-label="Stop"
            >
              ⏹
            </button>
            <button
              type="button"
              className="xp-wmp-ctrl-btn"
              onClick={handleNext}
              disabled={playlist.length <= 1}
              title="Next Track"
              aria-label="Next Track"
            >
              ⏭
            </button>
          </div>

          <div className="xp-wmp-status-badge">
            <span
              className={`xp-wmp-status-dot ${
                hasError
                  ? 'error'
                  : isPlaying
                  ? 'playing'
                  : playbackStatus === 'Paused' || playbackStatus === 'Buffering...'
                  ? 'paused'
                  : ''
              }`}
            />
            <span className="xp-wmp-status-label">{playbackStatus}</span>
          </div>

          <div className="xp-wmp-volume-group">
            <button
              type="button"
              className="xp-wmp-ctrl-btn"
              style={{ width: 26, height: 24, fontSize: 11 }}
              onClick={toggleMute}
              title={isMuted ? 'Unmute' : 'Mute'}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? '🔇' : '🔊'}
            </button>
            <input
              type="range"
              className="xp-wmp-vol-slider"
              min={0}
              max={1}
              step={0.02}
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              aria-label="Volume slider"
              title={`Volume: ${Math.round(isMuted ? 0 : volume * 100)}%`}
            />
          </div>
        </div>

        <div className="xp-wmp-engine-disclaimer">
          Windows Media Player 9 Series • Native Web Audio &amp; HTMLAudioElement Engine • Decoded locally in browser
        </div>
      </div>
    </div>
  );
}
