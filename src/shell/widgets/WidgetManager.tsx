import type { WidgetVisibilitySettings } from './widgetTypes';

export interface WidgetManagerProps {
  isOpen: boolean;
  onClose: () => void;
  settings: WidgetVisibilitySettings;
  onUpdateSettings: (newSettings: WidgetVisibilitySettings) => void;
  onResetDefaults: () => void;
}

export function WidgetManager({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetDefaults,
}: WidgetManagerProps) {
  if (!isOpen) return null;

  const handleToggle = (key: keyof WidgetVisibilitySettings) => {
    onUpdateSettings({
      ...settings,
      [key]: !settings[key],
    });
  };

  return (
    <div
      className="xp-widget-mgr-backdrop"
      role="dialog"
      aria-label="Desktop Gadgets Settings"
      onClick={onClose}
    >
      <div
        className="xp-widget-mgr-window window"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="title-bar">
          <div className="title-bar-text">Desktop Gadgets &amp; Tools — Windows XP</div>
          <div className="title-bar-controls">
            <button aria-label="Close" onClick={onClose} />
          </div>
        </div>

        <div className="window-body xp-widget-mgr-body">
          <p className="xp-widget-mgr-intro">
            Customize which gadgets appear on your Windows XP desktop:
          </p>

          <div className="xp-widget-toggle-list">
            <label className="xp-widget-toggle-item">
              <input
                type="checkbox"
                checked={settings.clock}
                onChange={() => handleToggle('clock')}
              />
              <span className="toggle-label">
                <strong>Classic Analog Clock</strong>
                <small>Upper-right dial with metallic bezel and local system time</small>
              </span>
            </label>

            <label className="xp-widget-toggle-item">
              <input
                type="checkbox"
                checked={settings.calendar}
                onChange={() => handleToggle('calendar')}
              />
              <span className="toggle-label">
                <strong>Orange Tear-Off Calendar</strong>
                <small>Interactive daily pad with spiral comb binding and notes</small>
              </span>
            </label>

            <label className="xp-widget-toggle-item">
              <input
                type="checkbox"
                checked={settings.photoFrame}
                onChange={() => handleToggle('photoFrame')}
              />
              <span className="toggle-label">
                <strong>Personal &amp; Robotics Photo Frame</strong>
                <small>Slideshow frame with robotics diagrams and personal memories</small>
              </span>
            </label>

            <label className="xp-widget-toggle-item">
              <input
                type="checkbox"
                checked={settings.stickyNotes}
                onChange={() => handleToggle('stickyNotes')}
              />
              <span className="toggle-label">
                <strong>Yellow Desktop Sticky Notes</strong>
                <small>Profile-isolated notepad with editable notes</small>
              </span>
            </label>

            <label className="xp-widget-toggle-item">
              <input
                type="checkbox"
                checked={settings.projectSpotlight}
                onChange={() => handleToggle('projectSpotlight')}
              />
              <span className="toggle-label">
                <strong>Robotics Project Spotlight</strong>
                <small>Quick showcase card cycling through engineering implementations</small>
              </span>
            </label>
          </div>

          <div className="xp-widget-mgr-footer">
            <button
              type="button"
              className="xp-btn-default"
              onClick={onResetDefaults}
            >
              Reset Defaults
            </button>
            <button
              type="button"
              className="xp-btn-primary"
              onClick={onClose}
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
