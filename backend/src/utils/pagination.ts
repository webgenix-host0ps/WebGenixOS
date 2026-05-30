export interface PaginationParams {
  page: number;
  limit: number;
  sort: string;
  order: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export function parsePaginationParams(query: Record<string, unknown>): PaginationParams {
  const page = Math.max(1, parseInt(query.page as string, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit as string, 10) || 20));
  const sort = (query.sort as string) || 'createdAt';
  const order = (query.order as 'asc' | 'desc') || 'desc';

  return { page, limit, sort, order };
}

export function getPaginationOptions(params: PaginationParams) {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const sort = params.sort ?? 'createdAt';
  const order = params.order ?? 'desc';
  const skip = (page - 1) * limit;

  return {
    page,
    limit,
    skip,
    sort: { [sort]: order === 'asc' ? 1 : -1 } as Record<string, 1 | -1>,
  };
}

export function createPaginatedResult<T>(
  data: T[],
  total: number,
  params: PaginationParams
): PaginatedResult<T> {
  const page = params.page || 1;
  const limit = params.limit || 20;
  const totalPages = Math.ceil(total / limit);

  return {
    data,
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}
