import { useState } from 'react';
import type { Persona } from '../../app/appState';
import { getProfileItem, setProfileItem } from '../../os/profiles/profileStorage';
import { XpAppIcon } from '../icons/XpAppIcon';
import { AnalogClockWidget } from './AnalogClockWidget';
import { CalendarWidget } from './CalendarWidget';
import { PhotoFrameWidget } from './PhotoFrameWidget';
import { ProjectSpotlightWidget } from './ProjectSpotlightWidget';
import { StickyNotesWidget } from './StickyNotesWidget';
import { WidgetManager } from './WidgetManager';
import { DEFAULT_WIDGET_VISIBILITY } from './widgetTypes';
import type { WidgetVisibilitySettings } from './widgetTypes';
import './widgets.css';

export interface DesktopWidgetLayerProps {
  persona: Persona;
  onOpenProject?: (slug: string) => void;
}

export function DesktopWidgetLayer({ persona, onOpenProject }: DesktopWidgetLayerProps) {
  const [settings, setSettings] = useState<WidgetVisibilitySettings>(() =>
    getProfileItem<WidgetVisibilitySettings>(persona, 'widget_settings', DEFAULT_WIDGET_VISIBILITY)
  );
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  const updateSettings = (newSettings: WidgetVisibilitySettings) => {
    setSettings(newSettings);
    setProfileItem(persona, 'widget_settings', newSettings);
  };

  const resetDefaults = () => {
    updateSettings(DEFAULT_WIDGET_VISIBILITY);
  };

  return (
    <div className="xp-desktop-widgets-layer" role="region" aria-label="Desktop Gadgets">
      {/* Mobile / Tablet Toggle Pill */}
      <div className="xp-mobile-gadget-bar">
        <button
          type="button"
          className="xp-mobile-gadget-btn"
          onClick={() => setIsMobileDrawerOpen((prev) => !prev)}
          aria-expanded={isMobileDrawerOpen}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            {isMobileDrawerOpen ? '▲ Hide Gadgets' : <><XpAppIcon id="gear" size={12} /> Gadgets</>}
          </span>
        </button>
      </div>

      {/* Main Desktop Gadget Column (Docked Upper-Right following reference) */}
      <div className={`xp-desktop-widgets-column${isMobileDrawerOpen ? ' mobile-open' : ''}`}>
        {/* Top Gadget Row: Clock & Calendar aligned as in reference */}
        <div className="xp-gadget-top-stack">
          {settings.clock && (
            <div className="xp-gadget-slot slot-clock">
              <AnalogClockWidget
                size={150}
                onHide={() => updateSettings({ ...settings, clock: false })}
                onOpenSettings={() => setIsManagerOpen(true)}
              />
            </div>
          )}

          {settings.calendar && (
            <div className="xp-gadget-slot slot-calendar">
              <CalendarWidget
                persona={persona}
                onHide={() => updateSettings({ ...settings, calendar: false })}
                onOpenSettings={() => setIsManagerOpen(true)}
              />
            </div>
          )}
        </div>

        {/* Second Row: Photo Frame */}
        {settings.photoFrame && (
          <div className="xp-gadget-slot slot-photo">
            <PhotoFrameWidget
              onHide={() => updateSettings({ ...settings, photoFrame: false })}
              onOpenSettings={() => setIsManagerOpen(true)}
            />
          </div>
        )}

        {/* Third Row: Project Spotlight */}
        {settings.projectSpotlight && (
          <div className="xp-gadget-slot slot-spotlight">
            <ProjectSpotlightWidget
              onOpenProject={onOpenProject}
              onHide={() => updateSettings({ ...settings, projectSpotlight: false })}
              onOpenSettings={() => setIsManagerOpen(true)}
            />
          </div>
        )}

        {/* Fourth Row: Sticky Notes */}
        {settings.stickyNotes && (
          <div className="xp-gadget-slot slot-stickies">
            <StickyNotesWidget
              persona={persona}
              onHide={() => updateSettings({ ...settings, stickyNotes: false })}
              onOpenSettings={() => setIsManagerOpen(true)}
            />
          </div>
        )}

        {/* Bottom Small Gadget Settings Button */}
        <div className="xp-gadget-footer-tools">
          <button
            type="button"
            className="xp-gadget-settings-pill"
            onClick={() => setIsManagerOpen(true)}
            title="Configure Desktop Gadgets"
            aria-label="Configure Desktop Gadgets"
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <XpAppIcon id="gear" size={12} /> Gadget Settings
            </span>
          </button>
        </div>
      </div>

      {/* Gadget Manager Dialog */}
      <WidgetManager
        isOpen={isManagerOpen}
        onClose={() => setIsManagerOpen(false)}
        settings={settings}
        onUpdateSettings={updateSettings}
        onResetDefaults={resetDefaults}
      />
    </div>
  );
}
