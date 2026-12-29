import { createHrmsApiClient } from '@hrms/shared/generated/ts';

const PUBLIC_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001/api/v1';

// Browser client strips trailing /api/v1 because OpenAPI paths already start with /api/v1
function stripApiSuffix(url: string): string {
  return url.replace(/\/api\/v1\/?$/, '');
}

export function getServerApiBaseUrl(): string {
  return process.env.INTERNAL_API_BASE_URL ?? PUBLIC_BASE_URL;
}

export const apiClient = createHrmsApiClient(stripApiSuffix(PUBLIC_BASE_URL));
