import React from 'react';

const HistoryContext = React.createContext(null);

const STORAGE_KEY = 'streamv6-history';

function loadHistory(username) {
  if (typeof window === 'undefined') return {};
  const raw = window.localStorage.getItem(`${STORAGE_KEY}:${username}`);
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed to parse history', err);
    return {};
  }
}

function saveHistory(username, history) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(`${STORAGE_KEY}:${username}`, JSON.stringify(history));
}

export function PlaybackHistoryProvider({ user, children }) {
  const [history, setHistory] = React.useState(() => (user ? loadHistory(user.username) : {}));

  React.useEffect(() => {
    if (user) {
      setHistory(loadHistory(user.username));
    }
  }, [user]);

  const updateHistory = React.useCallback(
    (entry) => {
      if (!user) return;
      setHistory((prev) => {
        const next = {
          ...prev,
          [entry.id]: {
            ...entry,
            updatedAt: new Date().toISOString(),
            createdAt: prev[entry.id]?.createdAt || new Date().toISOString()
          }
        };
        saveHistory(user.username, next);
        return next;
      });
    },
    [user]
  );

  const removeHistory = React.useCallback(
    (id) => {
      if (!user) return;
      setHistory((prev) => {
        const next = { ...prev };
        delete next[id];
        saveHistory(user.username, next);
        return next;
      });
    },
    [user]
  );

  const value = React.useMemo(
    () => ({ history, updateHistory, removeHistory }),
    [history, updateHistory, removeHistory]
  );

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
}

export function usePlaybackHistory() {
  const ctx = React.useContext(HistoryContext);
  if (!ctx) {
    throw new Error('usePlaybackHistory must be used within PlaybackHistoryProvider');
  }
  return ctx;
}
