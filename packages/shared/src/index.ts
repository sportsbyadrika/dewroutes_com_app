export * from './enums.js';
export * from './providers.js';
export * from './schemas.js';

/** API error envelope used across the platform. */
export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/** Standard paginated list response. */
export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
