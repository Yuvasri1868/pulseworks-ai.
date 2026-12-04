module.exports = {
  ROLES: ['member', 'admin'],
  STATUSES: ['To do', 'Doing', 'Done'],
  PRIORITIES: ['Low', 'Medium', 'High', 'Urgent'],
  MAX_FILE_SIZE: 5 * 1024 * 1024,
  ALLOWED_MIME: ['image/png', 'image/jpeg'],
  COOKIE_OPTS: { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 3600 * 1000 },
};
