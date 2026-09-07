import { UserProfile } from '../types';

export type SyncEventType = 
  | 'PROFILE_UPDATED'
  | 'GOAL_MUTATED'
  | 'TRANSACTION_ADDED'
  | 'CALCULATOR_APPLIED'
  | 'MEMORY_UPDATED'
  | 'VAULT_UPDATED'
  | 'SYSTEM_PULSE';

export interface SyncPayload {
  type: SyncEventType;
  timestamp: number;
  profileId?: string;
  data?: any;
  source?: string;
}

const CHANNEL_NAME = 'pca_realtime_sync_v1';
const EVENT_NAME = 'pca_realtime_custom_event';

class RealtimeSyncService {
  private channel: BroadcastChannel | null = null;
  private listeners: Map<string, Set<(payload: SyncPayload) => void>> = new Map();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        if ('BroadcastChannel' in window) {
          this.channel = new BroadcastChannel(CHANNEL_NAME);
          this.channel.onmessage = (event) => {
            if (event && event.data) {
              this.notifyListeners(event.data);
            }
          };
        }
      } catch (e) {
        console.warn('BroadcastChannel not available, using DOM events fallback.');
      }

      window.addEventListener(EVENT_NAME, (e: any) => {
        if (e && e.detail) {
          this.notifyListeners(e.detail);
        }
      });
    }
  }

  public publish(type: SyncEventType, data?: any, source: string = 'client') {
    const payload: SyncPayload = {
      type,
      timestamp: Date.now(),
      data,
      source
    };

    // Broadcast across tabs
    if (this.channel) {
      try {
        this.channel.postMessage(payload);
      } catch (err) {
        console.warn('BroadcastChannel postMessage failed:', err);
      }
    }

    // Broadcast within current tab window
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: payload }));
    }

    // Optional server pulse sync trigger
    this.notifyServerSync(payload);
  }

  public subscribe(type: SyncEventType | 'ALL', callback: (payload: SyncPayload) => void): () => void {
    const key = type;
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set());
    }
    this.listeners.get(key)!.add(callback);

    return () => {
      const set = this.listeners.get(key);
      if (set) {
        set.delete(callback);
      }
    };
  }

  private notifyListeners(payload: SyncPayload) {
    // Notify specific type listeners
    const specific = this.listeners.get(payload.type);
    if (specific) {
      specific.forEach(cb => {
        try { cb(payload); } catch (e) { console.error('Error in sync listener', e); }
      });
    }

    // Notify ALL listeners
    const all = this.listeners.get('ALL');
    if (all) {
      all.forEach(cb => {
        try { cb(payload); } catch (e) { console.error('Error in ALL sync listener', e); }
      });
    }
  }

  private async notifyServerSync(payload: SyncPayload) {
    try {
      if (payload.type === 'PROFILE_UPDATED' || payload.type === 'CALCULATOR_APPLIED') {
        fetch('/api/sync/realtime', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).catch(() => {});
      }
    } catch (e) {
      // Non-blocking background notification
    }
  }
}

export const syncService = new RealtimeSyncService();
