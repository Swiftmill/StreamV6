const VIEW_TTL_MS = 24 * 60 * 60 * 1000;

export function ensureViewTracker(session) {
  if (!session.views) {
    session.views = {};
  }
  return session.views;
}

export function canRegisterView(session, contentId) {
  const views = ensureViewTracker(session);
  const record = views[contentId];
  if (!record) {
    return true;
  }
  return Date.now() - record.timestamp > VIEW_TTL_MS;
}

export function registerView(session, contentId) {
  const views = ensureViewTracker(session);
  views[contentId] = { timestamp: Date.now() };
}
