import { XpAppIcon } from '../icons/XpAppIcon';
import './GitHubApp.css';

interface RepoItem {
  id: string;
  name: string;
  description: string;
  stars: string;
  language: string;
  visibility: 'Public' | 'Private / Withheld';
  url?: string;
  badge?: string;
}

const REPOS: RepoItem[] = [
  {
    id: '2wd',
    name: 'ros2_jazzy_2wd_robot',
    description: 'Educational ROS 2 Jazzy 2WD differential-drive teaching repository covering URDF, teleoperation, RViz, and Gazebo Classic diff-drive plugin simulation.',
    stars: 'Public Course Repo',
    language: 'C++ / Python / URDF',
    visibility: 'Public',
    url: 'https://github.com/JosiahSK/ros2_jazzy_2wd_robot',
    badge: 'Teaching Platform',
  },
  {
    id: 'esp32',
    name: 'esp32-microros-robot',
    description: 'ESP32 micro-ROS Wi-Fi differential-drive mobile robot firmware communicating via micro-ROS Agent with watchdog failsafes.',
    stars: 'Open Firmware',
    language: 'C / C++ (FreeRTOS)',
    visibility: 'Public',
    badge: 'Embedded Firmware',
  },
  {
    id: 'portfolio',
    name: 'josiahsaji.github.io',
    description: 'Interactive Windows XP operating system inspired personal robotics engineering portfolio built with React 18, TypeScript, and Vite.',
    stars: 'Active Portfolio',
    language: 'TypeScript / React',
    visibility: 'Public',
    url: 'https://github.com/JosiahSK/josiahsaji.github.io',
    badge: 'Interactive Web',
  },
  {
    id: 'tilling',
    name: 'agricultural-tilling-robot',
    description: 'Hardware prototype documentation, 24V chain drivetrain design, 24V LiFePO4 power distribution, and GPS NMEA telemetry logging.',
    stars: 'Prototype Docs',
    language: 'C++ / Python',
    visibility: 'Public',
    badge: 'Agricultural Robotics',
  },
  {
    id: 'quadruped',
    name: 'ROS 2 Quadruped Locomotion Framework',
    description: 'Modular ROS 2 quadruped framework featuring closed-form analytical 3-DOF leg kinematics, cycloidal foot trajectories, and 5 gait presets.',
    stars: 'Research Framework',
    language: 'C++ / ROS 2',
    visibility: 'Private / Withheld',
    badge: 'Active Research',
  },
];

export function GitHubApp() {
  return (
    <div className="github-app-container">
      {/* Explorer Address Bar */}
      <div className="explorer-address-bar">
        <span className="address-label">Address:</span>
        <div className="address-field">
          <span className="folder-icon" aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center' }}>
            <XpAppIcon id="projects" size={16} />
          </span>
          <span>https://github.com/JosiahSK</span>
        </div>
        <a
          href="https://github.com/JosiahSK"
          target="_blank"
          rel="noopener noreferrer"
          className="explorer-go-btn"
        >
          Go &rarr;
        </a>
      </div>

      {/* Explorer Body: Sidebar + Main Content */}
      <div className="explorer-body">
        {/* Left Sidebar */}
        <aside className="explorer-sidebar">
          <div className="sidebar-group">
            <div className="sidebar-header">
              <span>GitHub Tasks</span>
            </div>
            <div className="sidebar-content">
              <a
                href="https://github.com/JosiahSK"
                target="_blank"
                rel="noopener noreferrer"
                className="sidebar-link"
              >
                <XpAppIcon id="globe" size={16} />
                <span>Open Profile in Browser</span>
              </a>
              <div className="sidebar-link static">
                <XpAppIcon id="star" size={16} />
                <span>Total Public Repos: 4</span>
              </div>
            </div>
          </div>

          <div className="sidebar-group">
            <div className="sidebar-header">
              <span>Author Details</span>
            </div>
            <div className="sidebar-content">
              <strong>Josiah Saji</strong>
              <p style={{ margin: '4px 0 0', fontSize: '10.5px', color: '#555555' }}>
                Robotics Systems Engineer focusing on mathematically grounded kinematics and real-time middleware.
              </p>
            </div>
          </div>
        </aside>

        {/* Main Repositories Grid */}
        <main className="explorer-main">
          <div className="repos-header-row">
            <h2 className="repos-title">Pinned &amp; Open-Source Repositories</h2>
            <span className="repos-subtitle">Showing {REPOS.length} repositories</span>
          </div>

          <div className="repos-list">
            {REPOS.map((repo) => (
              <div key={repo.id} className="repo-card">
                <div className="repo-card-top">
                  <div className="repo-name-group">
                    <span className="repo-glyph" aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center' }}>
                      <XpAppIcon id={repo.visibility === 'Public' ? 'projects' : 'padlock'} size={16} />
                    </span>
                    {repo.url ? (
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="repo-name-link"
                      >
                        {repo.name}
                      </a>
                    ) : (
                      <span className="repo-name-text">{repo.name}</span>
                    )}
                  </div>
                  <span className={`repo-pill ${repo.visibility === 'Public' ? 'pill-public' : 'pill-withheld'}`}>
                    {repo.visibility}
                  </span>
                </div>

                <p className="repo-desc">{repo.description}</p>

                <div className="repo-footer">
                  <span className="repo-lang">{repo.language}</span>
                  <span className="repo-badge">{repo.badge}</span>
                  <span className="repo-stars">{repo.stars}</span>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
