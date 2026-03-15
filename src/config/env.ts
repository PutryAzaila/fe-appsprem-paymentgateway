const DEFAULT_API_BASE_URL = 'http://app-prem.test/api';

function stripTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

export const env = {
  apiBaseUrl: stripTrailingSlash(import.meta.env.PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL),
  appName: import.meta.env.PUBLIC_APP_NAME || 'PremiumStore',
};

export function toApiUrl(path: string): string {
  return `${env.apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;
}
