const listeners = new Set();
let socket = null;
let reconnectTimer = null;
let status = 'connecting';

function wsUrl() {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}

function emitStatus(next) {
  status = next;
  for (const fn of listeners) fn({ type: 'ws_status', payload: { status: next } });
}

function connect() {
  if (typeof window === 'undefined' || socket) return;
  try {
    emitStatus('connecting');
    socket = new WebSocket(wsUrl());
    socket.onopen = () => {
      emitStatus('connected');
    };
    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        for (const fn of listeners) fn(msg);
      } catch {
        // Ignore malformed frames
      }
    };
    socket.onclose = () => {
      socket = null;
      emitStatus('reconnecting');
      if (listeners.size && !reconnectTimer) {
        reconnectTimer = setTimeout(() => {
          reconnectTimer = null;
          connect();
        }, 4000);
      }
    };
    socket.onerror = () => {
      socket?.close();
    };
  } catch {
    socket = null;
    emitStatus('offline');
  }
}

export function getRealtimeStatus() {
  return status;
}

export function subscribeRealtime(handler) {
  listeners.add(handler);
  connect();
  return () => {
    listeners.delete(handler);
    if (!listeners.size && socket) {
      socket.close();
      socket = null;
    }
  };
}
