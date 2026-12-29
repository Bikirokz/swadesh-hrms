import createClient from 'openapi-fetch';
import type { paths } from './schema.js';

export type { paths };

export function createHrmsApiClient(baseUrl: string) {
  return createClient<paths>({ baseUrl });
}
