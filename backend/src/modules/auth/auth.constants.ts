export const ACCESS_TOKEN_EXPIRES_IN = '15m';
export const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000;

export const ACCESS_COOKIE_NAME = 'taskflow_access_token';
export const REFRESH_COOKIE_NAME = 'taskflow_refresh_token';
export const REFRESH_COOKIE_PATH = '/api/auth';
export const AUTH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
export const REFRESH_GRACE_MS = 20 * 1000;

export const OAUTH_STATE_COOKIE_NAME = 'taskflow_oauth_state';
export const OAUTH_STATE_COOKIE_PATH = '/api/auth/google';
export const OAUTH_STATE_MAX_AGE_MS = 10 * 60 * 1000;

export const MAX_VERIFY_ATTEMPTS = 5;