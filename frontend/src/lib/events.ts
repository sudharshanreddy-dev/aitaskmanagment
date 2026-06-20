/**
 * Simple event emitter for app-wide events
 * Used to trigger refetches across components
 */

type EventCallback = () => void;

class AppEvents {
  private listeners: Map<string, Set<EventCallback>> = new Map();

  on(event: string, callback: EventCallback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  emit(event: string) {
    this.listeners.get(event)?.forEach((callback) => callback());
  }
}

export const appEvents = new AppEvents();

// Event names
export const EVENTS = {
  PROJECTS_UPDATED: 'projects:updated',
  TASKS_UPDATED: 'tasks:updated',
};
