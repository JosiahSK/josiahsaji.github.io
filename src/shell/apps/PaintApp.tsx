import React, { useEffect, useRef, useState } from 'react';
import { useWindowContext } from '../../os/Window';
import { useWindowStore } from '../../os/windowStore';
import { soundManager } from '../../sound/soundManager';
import './PaintApp.css';

export type PaintTool =
  | 'free-select'
  | 'rect-select'
  | 'eraser'
  | 'bucket'
  | 'eyedropper'
  | 'magnifier'
  | 'pencil'
  | 'brush'
  | 'airbrush'
  | 'text'
  | 'line'
  | 'curve'
  | 'rectangle'
  | 'polygon'
  | 'ellipse'
  | 'rounded-rect';

export type ShapeMode = 'outline' | 'outline-fill' | 'fill';

const PALETTE_COLORS: string[] = [
  // Row 1
  '#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080',
  '#808040', '#004040', '#0080ff', '#004080', '#8000ff', '#804000',
  // Row 2
  '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff',
  '#ffff80', '#00ff80', '#80ffff', '#7f7fff', '#ff0080', '#ff8040',
];

const TOOL_HELP: Record<PaintTool, string> = {
  'free-select': 'Selects a free-form part of the picture to move, copy, or edit.',
  'rect-select': 'Selects a rectangular part of the picture to move, copy, or edit.',
  'eraser': 'Erases a portion of the picture, using the selected eraser shape.',
  'bucket': 'Fills an area with the current drawing color.',
  'eyedropper': 'Picks up a color from the picture for drawing.',
  'magnifier': 'Changes the magnification.',
  'pencil': 'Draws a free-form line one pixel wide.',
  'brush': 'Draws using a brush with the selected shape and size.',
  'airbrush': 'Draws using an airbrush of the selected spray size.',
  'text': 'Inserts text into the picture.',
  'line': 'Draws a straight line with the selected line width.',
  'curve': 'Draws a curved line with the selected line width.',
  'rectangle': 'Draws a rectangle with the selected fill style.',
  'polygon': 'Draws a polygon with the selected fill style.',
  'ellipse': 'Draws an ellipse with the selected fill style.',
  'rounded-rect': 'Draws a rounded rectangle with the selected fill style.',
};

function renderToolSvg(id: PaintTool) {
  switch (id) {
    case 'free-select':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <polygon points="8,1 10,6 15,4 12,9 15,14 9,12 5,15 6,9 1,7 6,5" stroke="#000000" strokeWidth="1" strokeDasharray="2,1" fill="none" />
        </svg>
      );
    case 'rect-select':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <rect x="2" y="2" width="12" height="12" stroke="#000000" strokeWidth="1" strokeDasharray="2,1" fill="none" />
        </svg>
      );
    case 'eraser':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <polygon points="10,2 14,6 7,13 3,9" fill="#ffb6c1" stroke="#000000" strokeWidth="1" />
          <polygon points="3,9 7,13 4,14 1,11" fill="#ffffff" stroke="#000000" strokeWidth="1" />
        </svg>
      );
    case 'bucket':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <path d="M4 8 L8 3 L12 7 L8 12 Z" fill="#b0b0b0" stroke="#000000" strokeWidth="1" />
          <path d="M7 5 L9 3" stroke="#000000" strokeWidth="1" />
          <circle cx="12" cy="12" r="2" fill="#0000ff" />
          <path d="M12 9 L12 12" stroke="#0000ff" strokeWidth="1.5" />
        </svg>
      );
    case 'eyedropper':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <path d="M11 2 L14 5 L10 9 L8 7 Z" fill="#444444" stroke="#000000" strokeWidth="1" />
          <path d="M8 7 L4 11 L2 14 L5 12 L9 8 Z" fill="#ffffff" stroke="#000000" strokeWidth="1" />
          <circle cx="2" cy="14" r="1" fill="#000000" />
        </svg>
      );
    case 'magnifier':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <circle cx="6" cy="6" r="4.5" stroke="#000000" strokeWidth="1.5" fill="#e8f4f8" />
          <line x1="9.5" y1="9.5" x2="14" y2="14" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'pencil':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <polygon points="11,2 14,5 6,13 3,13 3,10" fill="#ffd700" stroke="#000000" strokeWidth="1" />
          <polygon points="3,13 1,15 3,13" fill="#000000" stroke="#000000" />
          <line x1="5" y1="11" x2="13" y2="3" stroke="#ff8c00" strokeWidth="1" />
        </svg>
      );
    case 'brush':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <path d="M13 2 L14 3 L9 8 L8 7 Z" fill="#8b4513" stroke="#000000" strokeWidth="1" />
          <path d="M8 7 L5 10 C3 12 2 14 3 15 C4 15 6 13 8 11 Z" fill="#0055ea" stroke="#000000" strokeWidth="1" />
        </svg>
      );
    case 'airbrush':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <rect x="7" y="5" width="6" height="9" fill="#008080" stroke="#000000" strokeWidth="1" />
          <rect x="9" y="3" width="2" height="2" fill="#888888" stroke="#000000" strokeWidth="1" />
          <circle cx="3" cy="3" r="0.8" fill="#000000" />
          <circle cx="5" cy="2" r="0.8" fill="#000000" />
          <circle cx="4" cy="5" r="0.8" fill="#000000" />
          <circle cx="2" cy="5" r="0.8" fill="#000000" />
        </svg>
      );
    case 'text':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <text x="3" y="13" fontFamily="Times New Roman, serif" fontSize="14" fontWeight="bold" fill="#000000">A</text>
        </svg>
      );
    case 'line':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <line x1="2" y1="14" x2="14" y2="2" stroke="#000000" strokeWidth="1.5" />
        </svg>
      );
    case 'curve':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <path d="M2 13 C 5 2, 10 14, 14 3" stroke="#000000" strokeWidth="1.5" fill="none" />
        </svg>
      );
    case 'rectangle':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <rect x="2" y="3" width="12" height="10" stroke="#000000" strokeWidth="1.5" fill="none" />
        </svg>
      );
    case 'polygon':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <polygon points="8,2 14,6 11,14 4,14 2,7" stroke="#000000" strokeWidth="1.5" fill="none" />
        </svg>
      );
    case 'ellipse':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <ellipse cx="8" cy="8" rx="6" ry="5" stroke="#000000" strokeWidth="1.5" fill="none" />
        </svg>
      );
    case 'rounded-rect':
      return (
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
          <rect x="2" y="3" width="12" height="10" rx="3" stroke="#000000" strokeWidth="1.5" fill="none" />
        </svg>
      );
  }
}

export function PaintApp() {
  const { windowId } = useWindowContext();
  const closeWindow = useWindowStore((state) => state.closeWindow);

  // Canvas State
  const [canvasWidth, setCanvasWidth] = useState(560);
  const [canvasHeight, setCanvasHeight] = useState(380);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  // Drawing settings
  const [activeTool, setActiveTool] = useState<PaintTool>('pencil');
  const [fgColor, setFgColor] = useState<string>('#000000');
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [brushSize, setBrushSize] = useState<number>(4);
  const [brushShape, setBrushShape] = useState<'round' | 'square'>('round');
  const [eraserSize, setEraserSize] = useState<number>(8);
  const [lineWidth, setLineWidth] = useState<number>(2);
  const [shapeMode, setShapeMode] = useState<ShapeMode>('outline');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [showStatusBar, setShowStatusBar] = useState<boolean>(true);

  // Coordinates & Status
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('For Help, click Help Topics on the Help Menu.');

  // Undo / Redo history stack
  const historyRef = useRef<ImageData[]>([]);
  const historyIndexRef = useRef<number>(-1);

  // Menu bar state
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  // Drawing Interaction State
  const isDrawingRef = useRef(false);
  const startPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Text Tool State
  const [textActive, setTextActive] = useState(false);
  const [textPos, setTextPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [textContent, setTextContent] = useState('');

  // Initialize Canvas to clean white
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const initialData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    historyRef.current = [initialData];
    historyIndexRef.current = 0;
  }, []);

  const pushHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const nextHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
    nextHistory.push(data);
    if (nextHistory.length > 25) nextHistory.shift();
    historyRef.current = nextHistory;
    historyIndexRef.current = nextHistory.length - 1;
  };

  const handleUndo = () => {
    if (historyIndexRef.current > 0) {
      historyIndexRef.current -= 1;
      const data = historyRef.current[historyIndexRef.current];
      const canvas = canvasRef.current;
      if (canvas && data) {
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx?.putImageData(data, 0, 0);
      }
    }
  };

  const handleRedo = () => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current += 1;
      const data = historyRef.current[historyIndexRef.current];
      const canvas = canvasRef.current;
      if (canvas && data) {
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx?.putImageData(data, 0, 0);
      }
    }
  };

  // Keyboard Shortcuts (Ctrl+Z, Ctrl+Y, Ctrl+S, Ctrl+N, Ctrl+O, etc.)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Do not trigger if typing in a normal text input (except paint text input)
      if (e.target instanceof HTMLInputElement && e.target.type === 'text') return;
      if (e.target instanceof HTMLTextAreaElement) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleNew();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        fileInputRef.current?.click();
      } else if (e.key === 'Delete') {
        handleClearImage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Dismiss menus on outside click
  useEffect(() => {
    const handleOutsideClick = () => setOpenMenu(null);
    if (openMenu) {
      window.addEventListener('pointerdown', handleOutsideClick);
      return () => window.removeEventListener('pointerdown', handleOutsideClick);
    }
  }, [openMenu]);

  // File Actions
  const handleNew = () => {
    if (window.confirm('Save changes to untitled?')) {
      handleSave();
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    pushHistory();
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'untitled.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleOpenImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setCanvasWidth(Math.max(300, img.width));
        setCanvasHeight(Math.max(200, img.height));
        setTimeout(() => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) return;
          ctx.drawImage(img, 0, 0);
          pushHistory();
        }, 50);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePrint = () => {
    window.print();
  };

  const handleClearImage = () => {
    soundManager.playSystemSound('recycle');
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    pushHistory();
  };

  const handleInvertColors = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      d[i] = 255 - d[i]!;     // R
      d[i + 1] = 255 - d[i + 1]!; // G
      d[i + 2] = 255 - d[i + 2]!; // B
    }
    ctx.putImageData(imgData, 0, 0);
    pushHistory();
  };

  const handleFlipHorizontal = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const temp = document.createElement('canvas');
    temp.width = canvas.width;
    temp.height = canvas.height;
    const tCtx = temp.getContext('2d')!;
    tCtx.drawImage(canvas, 0, 0);

    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(temp, 0, 0);
    ctx.restore();
    pushHistory();
  };

  const handleFlipVertical = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const temp = document.createElement('canvas');
    temp.width = canvas.width;
    temp.height = canvas.height;
    const tCtx = temp.getContext('2d')!;
    tCtx.drawImage(canvas, 0, 0);

    ctx.save();
    ctx.translate(0, canvas.height);
    ctx.scale(1, -1);
    ctx.drawImage(temp, 0, 0);
    ctx.restore();
    pushHistory();
  };

  // Flood Fill Algorithm (BFS on canvas ImageData)
  const floodFill = (startX: number, startY: number, fillColor: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const { width, height, data } = imgData;

    // Convert hex fillColor to RGB
    const tempEl = document.createElement('div');
    tempEl.style.color = fillColor;
    document.body.appendChild(tempEl);
    const rgbStr = window.getComputedStyle(tempEl).color;
    document.body.removeChild(tempEl);
    const match = rgbStr.match(/\d+/g);
    if (!match) return;
    const fillR = parseInt(match[0]!, 10);
    const fillG = parseInt(match[1]!, 10);
    const fillB = parseInt(match[2]!, 10);

    const startIdx = (startY * width + startX) * 4;
    const targetR = data[startIdx]!;
    const targetG = data[startIdx + 1]!;
    const targetB = data[startIdx + 2]!;

    if (targetR === fillR && targetG === fillG && targetB === fillB) return;

    const queue: [number, number][] = [[startX, startY]];
    const seen = new Uint8Array(width * height);

    while (queue.length > 0) {
      const [cx, cy] = queue.pop()!;
      if (cx < 0 || cx >= width || cy < 0 || cy >= height) continue;

      const idx = (cy * width + cx) * 4;
      const seenIdx = cy * width + cx;
      if (seen[seenIdx]) continue;
      seen[seenIdx] = 1;

      if (
        data[idx] === targetR &&
        data[idx + 1] === targetG &&
        data[idx + 2] === targetB
      ) {
        data[idx] = fillR;
        data[idx + 1] = fillG;
        data[idx + 2] = fillB;
        data[idx + 3] = 255;

        queue.push([cx + 1, cy]);
        queue.push([cx - 1, cy]);
        queue.push([cx, cy + 1]);
        queue.push([cx, cy - 1]);
      }
    }

    ctx.putImageData(imgData, 0, 0);
    pushHistory();
  };

  // Color Eyedropper
  const pickColor = (x: number, y: number, isRightClick: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    const hex = `#${((1 << 24) + (pixel[0]! << 16) + (pixel[1]! << 8) + pixel[2]!).toString(16).slice(1)}`;
    if (isRightClick) {
      setBgColor(hex);
    } else {
      setFgColor(hex);
    }
  };

  // Pointer position relative to canvas
  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / zoomLevel);
    const y = Math.floor((e.clientY - rect.top) / zoomLevel);
    return {
      x: Math.max(0, Math.min(canvas.width - 1, x)),
      y: Math.max(0, Math.min(canvas.height - 1, y)),
    };
  };

  // Drawing Pointer Event Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    const isRight = e.button === 2;
    const drawColor = isRight ? bgColor : fgColor;
    const coords = getCanvasCoords(e);
    startPosRef.current = coords;
    isDrawingRef.current = true;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    if (activeTool === 'eyedropper') {
      pickColor(coords.x, coords.y, isRight);
      isDrawingRef.current = false;
      return;
    }

    if (activeTool === 'bucket') {
      floodFill(coords.x, coords.y, drawColor);
      isDrawingRef.current = false;
      return;
    }

    if (activeTool === 'text') {
      setTextPos(coords);
      setTextActive(true);
      setTextContent('');
      isDrawingRef.current = false;
      return;
    }

    if (activeTool === 'magnifier') {
      setZoomLevel((prev) => (prev >= 4 ? 1 : prev * 2));
      isDrawingRef.current = false;
      return;
    }

    if (activeTool === 'pencil') {
      ctx.fillStyle = drawColor;
      ctx.fillRect(coords.x, coords.y, 1, 1);
    } else if (activeTool === 'brush') {
      ctx.fillStyle = drawColor;
      ctx.beginPath();
      if (brushShape === 'round') {
        ctx.arc(coords.x, coords.y, brushSize / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(coords.x - brushSize / 2, coords.y - brushSize / 2, brushSize, brushSize);
      }
    } else if (activeTool === 'eraser') {
      ctx.fillStyle = bgColor;
      ctx.fillRect(coords.x - eraserSize / 2, coords.y - eraserSize / 2, eraserSize, eraserSize);
    } else if (activeTool === 'airbrush') {
      sprayAirbrush(ctx, coords.x, coords.y, drawColor);
    }
  };

  const sprayAirbrush = (ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string) => {
    ctx.fillStyle = color;
    const density = 20;
    const radius = 12;
    for (let i = 0; i < density; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * radius;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      ctx.fillRect(x, y, 1, 1);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoords(e);
    setCoords(coords);

    if (!isDrawingRef.current) return;
    const isRight = e.buttons === 2;
    const drawColor = isRight ? bgColor : fgColor;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    if (activeTool === 'pencil') {
      ctx.strokeStyle = drawColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(startPosRef.current.x, startPosRef.current.y);
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
      startPosRef.current = coords;
    } else if (activeTool === 'brush') {
      ctx.fillStyle = drawColor;
      ctx.strokeStyle = drawColor;
      ctx.lineWidth = brushSize;
      ctx.lineCap = brushShape === 'round' ? 'round' : 'square';
      ctx.beginPath();
      ctx.moveTo(startPosRef.current.x, startPosRef.current.y);
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
      startPosRef.current = coords;
    } else if (activeTool === 'eraser') {
      ctx.fillStyle = bgColor;
      ctx.fillRect(coords.x - eraserSize / 2, coords.y - eraserSize / 2, eraserSize, eraserSize);
      startPosRef.current = coords;
    } else if (activeTool === 'airbrush') {
      sprayAirbrush(ctx, coords.x, coords.y, drawColor);
      startPosRef.current = coords;
    } else {
      // Shape Preview on overlay previewCanvas
      const previewCanvas = previewCanvasRef.current;
      if (!previewCanvas) return;
      const pCtx = previewCanvas.getContext('2d');
      if (!pCtx) return;

      pCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      pCtx.lineWidth = lineWidth;
      pCtx.strokeStyle = drawColor;
      pCtx.fillStyle = bgColor;

      const sx = startPosRef.current.x;
      const sy = startPosRef.current.y;
      const ex = coords.x;
      const ey = coords.y;

      if (activeTool === 'line') {
        pCtx.beginPath();
        pCtx.moveTo(sx, sy);
        pCtx.lineTo(ex, ey);
        pCtx.stroke();
      } else if (activeTool === 'rectangle') {
        const x = Math.min(sx, ex);
        const y = Math.min(sy, ey);
        const w = Math.abs(ex - sx);
        const h = Math.abs(ey - sy);

        if (shapeMode === 'outline-fill') {
          pCtx.fillRect(x, y, w, h);
          pCtx.strokeRect(x, y, w, h);
        } else if (shapeMode === 'fill') {
          pCtx.fillStyle = drawColor;
          pCtx.fillRect(x, y, w, h);
        } else {
          pCtx.strokeRect(x, y, w, h);
        }
      } else if (activeTool === 'ellipse') {
        const rx = Math.abs(ex - sx) / 2;
        const ry = Math.abs(ey - sy) / 2;
        const cx = Math.min(sx, ex) + rx;
        const cy = Math.min(sy, ey) + ry;

        pCtx.beginPath();
        pCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        if (shapeMode === 'outline-fill') {
          pCtx.fill();
          pCtx.stroke();
        } else if (shapeMode === 'fill') {
          pCtx.fillStyle = drawColor;
          pCtx.fill();
        } else {
          pCtx.stroke();
        }
      } else if (activeTool === 'rounded-rect') {
        const x = Math.min(sx, ex);
        const y = Math.min(sy, ey);
        const w = Math.abs(ex - sx);
        const h = Math.abs(ey - sy);
        const radius = Math.min(12, w / 4, h / 4);

        pCtx.beginPath();
        pCtx.roundRect(x, y, w, h, radius);
        if (shapeMode === 'outline-fill') {
          pCtx.fill();
          pCtx.stroke();
        } else if (shapeMode === 'fill') {
          pCtx.fillStyle = drawColor;
          pCtx.fill();
        } else {
          pCtx.stroke();
        }
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    const canvas = canvasRef.current;
    const previewCanvas = previewCanvasRef.current;
    if (!canvas || !previewCanvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const pCtx = previewCanvas.getContext('2d');
    if (!ctx || !pCtx) return;

    // Commit any shape preview to main canvas
    if (['line', 'rectangle', 'ellipse', 'rounded-rect'].includes(activeTool)) {
      ctx.drawImage(previewCanvas, 0, 0);
      pCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    }

    pushHistory();
  };

  const handleCommitText = () => {
    if (!textActive || !textContent.trim()) {
      setTextActive(false);
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.font = '14px Arial, sans-serif';
    ctx.fillStyle = fgColor;
    ctx.fillText(textContent, textPos.x, textPos.y + 12);
    setTextActive(false);
    setTextContent('');
    pushHistory();
  };

  // Color palette pickers
  const handleColorClick = (color: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (e.button === 2) {
      setBgColor(color);
    } else {
      setFgColor(color);
    }
  };

  return (
    <div
      className="xp-paint-root"
      tabIndex={0}
      onContextMenu={(e) => e.preventDefault()}
    >
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        accept="image/png,image/jpeg,image/webp"
        onChange={handleOpenImage}
      />

      {/* Classic Menu Bar */}
      <div className="xp-paint-menubar" role="menubar">
        {/* File Menu */}
        <div className="xp-paint-menu-item-group">
          <button
            type="button"
            className={`xp-paint-menu-btn${openMenu === 'file' ? ' active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenu(openMenu === 'file' ? null : 'file');
            }}
          >
            File
          </button>
          {openMenu === 'file' && (
            <div className="xp-paint-dropdown-menu" role="menu">
              <button type="button" className="xp-paint-dd-item" onClick={handleNew}>
                <span>New</span>
                <span className="shortcut">Ctrl+N</span>
              </button>
              <button
                type="button"
                className="xp-paint-dd-item"
                onClick={() => fileInputRef.current?.click()}
              >
                <span>Open...</span>
                <span className="shortcut">Ctrl+O</span>
              </button>
              <button type="button" className="xp-paint-dd-item" onClick={handleSave}>
                <span>Save</span>
                <span className="shortcut">Ctrl+S</span>
              </button>
              <button type="button" className="xp-paint-dd-item" onClick={handleSave}>
                <span>Save As...</span>
              </button>
              <div className="xp-paint-dd-sep" />
              <button type="button" className="xp-paint-dd-item" onClick={handlePrint}>
                <span>Print...</span>
                <span className="shortcut">Ctrl+P</span>
              </button>
              <div className="xp-paint-dd-sep" />
              <button
                type="button"
                className="xp-paint-dd-item"
                onClick={() => closeWindow(windowId)}
              >
                <span>Exit</span>
              </button>
            </div>
          )}
        </div>

        {/* Edit Menu */}
        <div className="xp-paint-menu-item-group">
          <button
            type="button"
            className={`xp-paint-menu-btn${openMenu === 'edit' ? ' active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenu(openMenu === 'edit' ? null : 'edit');
            }}
          >
            Edit
          </button>
          {openMenu === 'edit' && (
            <div className="xp-paint-dropdown-menu" role="menu">
              <button
                type="button"
                className="xp-paint-dd-item"
                disabled={historyIndexRef.current <= 0}
                onClick={handleUndo}
              >
                <span>Undo</span>
                <span className="shortcut">Ctrl+Z</span>
              </button>
              <button
                type="button"
                className="xp-paint-dd-item"
                disabled={historyIndexRef.current >= historyRef.current.length - 1}
                onClick={handleRedo}
              >
                <span>Redo</span>
                <span className="shortcut">Ctrl+Y</span>
              </button>
              <div className="xp-paint-dd-sep" />
              <button type="button" className="xp-paint-dd-item" onClick={handleClearImage}>
                <span>Clear Selection</span>
                <span className="shortcut">Del</span>
              </button>
              <button type="button" className="xp-paint-dd-item" onClick={() => {}}>
                <span>Select All</span>
                <span className="shortcut">Ctrl+A</span>
              </button>
            </div>
          )}
        </div>

        {/* View Menu */}
        <div className="xp-paint-menu-item-group">
          <button
            type="button"
            className={`xp-paint-menu-btn${openMenu === 'view' ? ' active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenu(openMenu === 'view' ? null : 'view');
            }}
          >
            View
          </button>
          {openMenu === 'view' && (
            <div className="xp-paint-dropdown-menu" role="menu">
              <button type="button" className="xp-paint-dd-item" onClick={() => setZoomLevel(1)}>
                <span>Normal Size (100%)</span>
              </button>
              <button type="button" className="xp-paint-dd-item" onClick={() => setZoomLevel(2)}>
                <span>Large Size (200%)</span>
              </button>
              <button type="button" className="xp-paint-dd-item" onClick={() => setZoomLevel(4)}>
                <span>Custom (400%)</span>
              </button>
              <div className="xp-paint-dd-sep" />
              <button
                type="button"
                className="xp-paint-dd-item"
                onClick={() => setShowStatusBar((p) => !p)}
              >
                <span>{showStatusBar ? '✓ Status Bar' : '  Status Bar'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Image Menu */}
        <div className="xp-paint-menu-item-group">
          <button
            type="button"
            className={`xp-paint-menu-btn${openMenu === 'image' ? ' active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenu(openMenu === 'image' ? null : 'image');
            }}
          >
            Image
          </button>
          {openMenu === 'image' && (
            <div className="xp-paint-dropdown-menu" role="menu">
              <button type="button" className="xp-paint-dd-item" onClick={handleFlipHorizontal}>
                <span>Flip Horizontal</span>
              </button>
              <button type="button" className="xp-paint-dd-item" onClick={handleFlipVertical}>
                <span>Flip Vertical</span>
              </button>
              <button type="button" className="xp-paint-dd-item" onClick={handleInvertColors}>
                <span>Invert Colors</span>
              </button>
              <button type="button" className="xp-paint-dd-item" onClick={handleClearImage}>
                <span>Clear Image</span>
              </button>
            </div>
          )}
        </div>

        {/* Colors Menu */}
        <div className="xp-paint-menu-item-group">
          <button
            type="button"
            className={`xp-paint-menu-btn${openMenu === 'colors' ? ' active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenu(openMenu === 'colors' ? null : 'colors');
            }}
          >
            Colors
          </button>
          {openMenu === 'colors' && (
            <div className="xp-paint-dropdown-menu" role="menu">
              <label className="xp-paint-dd-item color-picker-label">
                <span>Edit Custom Color...</span>
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          )}
        </div>

        {/* Help Menu */}
        <div className="xp-paint-menu-item-group">
          <button
            type="button"
            className={`xp-paint-menu-btn${openMenu === 'help' ? ' active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenu(openMenu === 'help' ? null : 'help');
            }}
          >
            Help
          </button>
          {openMenu === 'help' && (
            <div className="xp-paint-dropdown-menu" role="menu">
              <button
                type="button"
                className="xp-paint-dd-item"
                onClick={() =>
                  alert('Microsoft Paint\nWindows XP Professional Recreation\nReact + Canvas 2D')
                }
              >
                <span>About Paint</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Paint Workspace */}
      <div className="xp-paint-body">
        {/* Left Toolbox */}
        <div className="xp-paint-toolbox" role="toolbar" aria-label="Tools">
          <div className="xp-paint-tools-grid">
            {(
              [
                { id: 'free-select', label: 'Free-Form Select' },
                { id: 'rect-select', label: 'Select' },
                { id: 'eraser', label: 'Eraser/Color Eraser' },
                { id: 'bucket', label: 'Fill With Color' },
                { id: 'eyedropper', label: 'Pick Color' },
                { id: 'magnifier', label: 'Magnifier' },
                { id: 'pencil', label: 'Pencil' },
                { id: 'brush', label: 'Brush' },
                { id: 'airbrush', label: 'Airbrush' },
                { id: 'text', label: 'Text' },
                { id: 'line', label: 'Line' },
                { id: 'curve', label: 'Curve' },
                { id: 'rectangle', label: 'Rectangle' },
                { id: 'polygon', label: 'Polygon' },
                { id: 'ellipse', label: 'Ellipse' },
                { id: 'rounded-rect', label: 'Rounded Rectangle' },
              ] as { id: PaintTool; label: string }[]
            ).map((tool) => (
              <button
                key={tool.id}
                type="button"
                className={`xp-tool-btn${activeTool === tool.id ? ' active' : ''}`}
                onClick={() => {
                  soundManager.playSystemSound('paint-tool');
                  setActiveTool(tool.id);
                  setStatusMessage(TOOL_HELP[tool.id]);
                }}
                onMouseEnter={() => setStatusMessage(TOOL_HELP[tool.id])}
                onMouseLeave={() => setStatusMessage('For Help, click Help Topics on the Help Menu.')}
                title={tool.label}
                aria-label={tool.label}
              >
                <span className="tool-icon">{renderToolSvg(tool.id)}</span>
              </button>
            ))}
          </div>

          {/* Subpanel for active tool options */}
          <div className="xp-paint-suboptions">
            {activeTool === 'brush' && (
              <div className="xp-brush-options">
                {[
                  { shape: 'round', size: 4 },
                  { shape: 'round', size: 8 },
                  { shape: 'square', size: 4 },
                  { shape: 'square', size: 8 },
                ].map((b, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`xp-brush-choice${brushSize === b.size && brushShape === b.shape ? ' active' : ''}`}
                    onClick={() => {
                      setBrushSize(b.size);
                      setBrushShape(b.shape as 'round' | 'square');
                    }}
                  >
                    <div
                      style={{
                        width: b.size,
                        height: b.size,
                        borderRadius: b.shape === 'round' ? '50%' : '0',
                        backgroundColor: '#000',
                      }}
                    />
                  </button>
                ))}
              </div>
            )}

            {activeTool === 'eraser' && (
              <div className="xp-eraser-options">
                {[4, 8, 12, 16].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`xp-eraser-choice${eraserSize === sz ? ' active' : ''}`}
                    onClick={() => setEraserSize(sz)}
                  >
                    <div style={{ width: sz, height: sz, border: '1px solid #000' }} />
                  </button>
                ))}
              </div>
            )}

            {(activeTool === 'line' || activeTool === 'curve') && (
              <div className="xp-line-options">
                {[1, 2, 3, 5].map((w) => (
                  <button
                    key={w}
                    type="button"
                    className={`xp-line-choice${lineWidth === w ? ' active' : ''}`}
                    onClick={() => setLineWidth(w)}
                  >
                    <div style={{ width: '80%', height: w, backgroundColor: '#000' }} />
                  </button>
                ))}
              </div>
            )}

            {['rectangle', 'ellipse', 'rounded-rect'].includes(activeTool) && (
              <div className="xp-shape-options">
                {[
                  { mode: 'outline', label: 'Outline only' },
                  { mode: 'outline-fill', label: 'Outline and fill' },
                  { mode: 'fill', label: 'Solid fill' },
                ].map((m) => (
                  <button
                    key={m.mode}
                    type="button"
                    className={`xp-shape-mode-btn${shapeMode === m.mode ? ' active' : ''}`}
                    onClick={() => setShapeMode(m.mode as ShapeMode)}
                    title={m.label}
                  >
                    <div className={`shape-preview-box ${m.mode}`} />
                  </button>
                ))}
              </div>
            )}

            {activeTool === 'magnifier' && (
              <div className="xp-zoom-options">
                {[1, 2, 4, 8].map((z) => (
                  <button
                    key={z}
                    type="button"
                    className={`xp-zoom-choice${zoomLevel === z ? ' active' : ''}`}
                    onClick={() => setZoomLevel(z)}
                  >
                    {z}x
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Central Canvas Workspace */}
        <div className="xp-paint-canvas-scroller">
          <div
            className="xp-paint-canvas-container"
            style={{
              width: canvasWidth * zoomLevel,
              height: canvasHeight * zoomLevel,
            }}
          >
            {/* Primary Drawing Canvas */}
            <canvas
              ref={canvasRef}
              width={canvasWidth}
              height={canvasHeight}
              className="xp-paint-canvas"
              style={{
                transform: `scale(${zoomLevel})`,
                transformOrigin: 'top left',
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={() => setCoords(null)}
            />

            {/* Shape Drag Preview Canvas Overlay */}
            <canvas
              ref={previewCanvasRef}
              width={canvasWidth}
              height={canvasHeight}
              className="xp-paint-canvas preview-overlay"
              style={{
                transform: `scale(${zoomLevel})`,
                transformOrigin: 'top left',
                pointerEvents: 'none',
              }}
            />

            {/* Inline Text Tool Overlay */}
            {textActive && (
              <div
                className="xp-paint-text-box"
                style={{
                  left: textPos.x * zoomLevel,
                  top: textPos.y * zoomLevel,
                }}
              >
                <input
                  type="text"
                  autoFocus
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCommitText();
                    if (e.key === 'Escape') setTextActive(false);
                  }}
                  onBlur={handleCommitText}
                  placeholder="Type text..."
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Color Palette */}
      <div className="xp-paint-palette-bar">
        {/* Dual Color Swatch Display */}
        <div className="xp-paint-swatches" title="Left-click: Foreground | Right-click: Background">
          <div className="xp-swatch-box bg" style={{ backgroundColor: bgColor }} />
          <div className="xp-swatch-box fg" style={{ backgroundColor: fgColor }} />
        </div>

        {/* 28 Classic Palette Colors */}
        <div className="xp-paint-palette-grid">
          {PALETTE_COLORS.map((col, idx) => (
            <button
              key={idx}
              type="button"
              className="xp-palette-cell"
              style={{ backgroundColor: col }}
              onClick={(e) => handleColorClick(col, e)}
              onContextMenu={(e) => handleColorClick(col, e)}
              title={`${col} (Left-click: FG, Right-click: BG)`}
            >
              <span className="xp-palette-cell-inner" style={{ backgroundColor: col }} />
            </button>
          ))}
        </div>
      </div>

      {/* Classic Windows XP Status Bar */}
      {showStatusBar && (
        <div className="xp-paint-statusbar" role="status">
          <div className="status-pane help-pane">{statusMessage}</div>
          <div className="status-pane coords-pane">
            {coords ? `${coords.x}, ${coords.y}px` : ''}
          </div>
          <div className="status-pane size-pane">
            {canvasWidth} × {canvasHeight}px
          </div>
        </div>
      )}
    </div>
  );
}
