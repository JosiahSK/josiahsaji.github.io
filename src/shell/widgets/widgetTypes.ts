import type { Persona } from '../../app/appState';

export interface WidgetVisibilitySettings {
  clock: boolean;
  calendar: boolean;
  photoFrame: boolean;
  stickyNotes: boolean;
  projectSpotlight: boolean;
}

export const DEFAULT_WIDGET_VISIBILITY: WidgetVisibilitySettings = {
  clock: true,
  calendar: true,
  photoFrame: true,
  stickyNotes: true,
  projectSpotlight: true,
};

export interface StickyNoteItem {
  id: string;
  text: string;
  color?: 'yellow' | 'blue' | 'green' | 'pink';
  collapsed?: boolean;
  createdAt: number;
}

export interface CalendarNoteItem {
  dateKey: string; // YYYY-MM-DD
  text: string;
}

export interface PhotoItem {
  id: string;
  title: string;
  category: string;
  src: string;
  caption: string;
  type: 'photo' | 'diagram' | 'cad' | 'schematic';
}
