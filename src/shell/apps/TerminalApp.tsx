import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import './TerminalApp.css';

interface OutputLine {
  id: number;
  text: string;
  type?: 'command' | 'output' | 'error' | 'header';
}

const INITIAL_LINES: OutputLine[] = [
  { id: 1, text: 'Microsoft Windows XP [Version 5.1.2600]', type: 'header' },
  { id: 2, text: '(C) Copyright 1985-2001 Microsoft Corp.', type: 'header' },
  { id: 3, text: 'Josiah Saji Robotics Engineering Workstation — Command Interpreter', type: 'header' },
  { id: 4, text: 'Type "help" to display available robotics commands.', type: 'output' },
  { id: 5, text: '', type: 'output' },
];

export function TerminalApp() {
  const [history, setHistory] = useState<OutputLine[]>(INITIAL_LINES);
  const [inputVal, setInputVal] = useState('');
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [commandList, setCommandList] = useState<string[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleContainerClick = () => {
    inputRef.current?.focus();
  };

  const processCommand = (cmdText: string) => {
    const trimmed = cmdText.trim().toLowerCase();
    const newLines: OutputLine[] = [
      { id: Date.now(), text: `C:\\Documents and Settings\\Josiah> ${cmdText}`, type: 'command' },
    ];

    if (!trimmed) {
      setHistory((prev) => [...prev, ...newLines]);
      return;
    }

    setCommandList((prev) => [cmdText, ...prev]);

    switch (trimmed) {
      case 'help':
      case '?':
        newLines.push(
          { id: Date.now() + 1, text: 'Available commands:', type: 'output' },
          { id: Date.now() + 2, text: '  PROJECTS   - Summary of the 4 core robotics projects', type: 'output' },
          { id: Date.now() + 3, text: '  SKILLS     - List technical stack and competencies', type: 'output' },
          { id: Date.now() + 4, text: '  WHOAMI     - Biography of Josiah Saji', type: 'output' },
          { id: Date.now() + 5, text: '  CONTACT    - Reach out to Josiah', type: 'output' },
          { id: Date.now() + 6, text: '  VER        - Print operating system & portfolio version', type: 'output' },
          { id: Date.now() + 7, text: '  CLS/CLEAR  - Clear the terminal screen', type: 'output' },
          { id: Date.now() + 8, text: '  EXIT       - Close command prompt window', type: 'output' },
        );
        break;

      case 'projects':
      case 'dir':
      case 'ls':
        newLines.push(
          { id: Date.now() + 1, text: 'Core Robotics Engineering Implementations:', type: 'output' },
          { id: Date.now() + 2, text: '  [1] ROS 2 Quadruped Locomotion Framework (12-DOF Analytical IK, Cycloidal Gait)', type: 'output' },
          { id: Date.now() + 3, text: '  [2] ROS 2 Jazzy 2WD Differential-Drive Teaching Platform (Gazebo Plugin Sim)', type: 'output' },
          { id: Date.now() + 4, text: '  [3] ESP32 micro-ROS Wi-Fi Differential-Drive Robot (Real-Time Motor Watchdog)', type: 'output' },
          { id: Date.now() + 5, text: '  [4] Agricultural Tilling Robot Prototype (24V Chain Drivetrain & GPS Telemetry)', type: 'output' },
        );
        break;

      case 'skills':
        newLines.push(
          { id: Date.now() + 1, text: 'Technical Skills Matrix:', type: 'output' },
          { id: Date.now() + 2, text: '  Middleware: ROS 2 (Jazzy/Humble), micro-ROS, FreeRTOS', type: 'output' },
          { id: Date.now() + 3, text: '  Simulation: Gazebo Classic 11, Gazebo Sim Harmonic, URDF/Xacro, RViz2', type: 'output' },
          { id: Date.now() + 4, text: '  Languages:  C++ (17/20), Python (3.10+), Embedded C, Bash', type: 'output' },
          { id: Date.now() + 5, text: '  Hardware:   ESP32-WROOM-32, 24V LiFePO4, PWM drivers, I2C/SPI/UART', type: 'output' },
        );
        break;

      case 'whoami':
        newLines.push(
          { id: Date.now() + 1, text: 'Josiah Saji — Robotics Systems Engineer & Course Instructor', type: 'output' },
          { id: Date.now() + 2, text: 'Specializing in mathematically grounded quadruped kinematics, differential-drive dynamics,', type: 'output' },
          { id: Date.now() + 3, text: 'and micro-ROS real-time embedded control systems.', type: 'output' },
        );
        break;

      case 'contact':
        newLines.push(
          { id: Date.now() + 1, text: 'Contact Information:', type: 'output' },
          { id: Date.now() + 2, text: '  Email:   josiah.saji@example.com', type: 'output' },
          { id: Date.now() + 3, text: '  GitHub:  https://github.com/JosiahSK', type: 'output' },
          { id: Date.now() + 4, text: '  Location: Kerala, India', type: 'output' },
        );
        break;

      case 'ver':
        newLines.push({
          id: Date.now() + 1,
          text: 'Microsoft Windows XP [Version 5.1.2600.Portfolio-V5.3]',
          type: 'output',
        });
        break;

      case 'cls':
      case 'clear':
        setHistory([]);
        return;

      case 'exit': {
        const closeBtn = document.querySelector<HTMLButtonElement>('.window.focused .title-bar-controls button[aria-label="Close"]');
        closeBtn?.click();
        return;
      }

      default:
        newLines.push({
          id: Date.now() + 1,
          text: `'${cmdText}' is not recognized as an internal or external command, operable program or batch file. Type "help" for a list of commands.`,
          type: 'error',
        });
        break;
    }

    setHistory((prev) => [...prev, ...newLines]);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      processCommand(inputVal);
      setInputVal('');
      setHistoryIdx(-1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandList.length > 0 && historyIdx + 1 < commandList.length) {
        const nextIdx = historyIdx + 1;
        setHistoryIdx(nextIdx);
        setInputVal(commandList[nextIdx] ?? '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx > 0) {
        const prevIdx = historyIdx - 1;
        setHistoryIdx(prevIdx);
        setInputVal(commandList[prevIdx] ?? '');
      } else if (historyIdx === 0) {
        setHistoryIdx(-1);
        setInputVal('');
      }
    }
  };

  return (
    <div className="terminal-app-container" onClick={handleContainerClick}>
      <div className="terminal-scroll-area">
        {history.map((line) => (
          <div key={line.id} className={`terminal-line terminal-${line.type || 'output'}`}>
            {line.text}
          </div>
        ))}

        <div className="terminal-input-row">
          <span className="terminal-prompt" aria-hidden="true">
            C:\Documents and Settings\Josiah&gt;&nbsp;
          </span>
          <input
            ref={inputRef}
            type="text"
            className="terminal-input"
            autoFocus
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Terminal command prompt input"
          />
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
