export function getViewFromPath(path) {
  if (path === '/dashboard') return 'dashboard';
  if (path === '/members') return 'members';
  if (path === '/challenge' || path === '/club') return 'club';
  if (path === '/activity' || path === '/practice') return 'activity';
  if (path === '/account' || path === '/progress') return 'progress';
  if (path === '/points') return 'points';
  if (path === '/reset-password') return 'reset-password';
  if (path === '/announcements') return 'announcements';
  if (path === '/credits') return 'credits';
  return 'general';
}

export function getPathFromView(v) {
  if (v === 'dashboard') return '/dashboard';
  if (v === 'members') return '/members';
  if (v === 'club') return '/challenge';
  if (v === 'activity') return '/activity';
  if (v === 'progress') return '/account';
  if (v === 'points') return '/points';
  if (v === 'reset-password') return '/reset-password';
  if (v === 'announcements') return '/announcements';
  if (v === 'credits') return '/credits';
  return '/';
}