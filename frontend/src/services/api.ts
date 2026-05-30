import { createApi, fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { RootState } from '@/store';
import { Mutex } from 'async-mutex';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const mutex = new Mutex();

function setLocalTokens(accessToken: string, refreshToken: string, user?: any) {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
  if (user) localStorage.setItem('user', JSON.stringify(user));
}

function clearLocalTokens() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
}

const baseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    headers.set('Content-Type', 'application/json');
    return headers;
  },
});

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  await mutex.waitForUnlock();
  let result = await baseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    if (!mutex.isLocked()) {
      const release = await mutex.acquire();
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const refreshResult = await baseQuery(
            {
              url: '/auth/refresh-token',
              method: 'POST',
              body: { refreshToken },
            },
            api,
            extraOptions
          );

          if (refreshResult.data) {
            const { accessToken, refreshToken: newRefreshToken } = (refreshResult.data as any).data;
            const userData = localStorage.getItem('user');
            if (userData) {
              const user = JSON.parse(userData);
              setLocalTokens(accessToken, newRefreshToken, user);
              api.dispatch({ type: 'auth/setCredentials', payload: { user, accessToken, refreshToken: newRefreshToken } });
            } else {
              setLocalTokens(accessToken, newRefreshToken);
              api.dispatch({ type: 'auth/setAccessToken', payload: accessToken });
            }

            result = await baseQuery(args, api, extraOptions);
          } else {
            clearLocalTokens();
            api.dispatch({ type: 'auth/logout' });
          }
        } else {
          clearLocalTokens();
          api.dispatch({ type: 'auth/logout' });
        }
      } finally {
        release();
      }
    } else {
      await mutex.waitForUnlock();
      result = await baseQuery(args, api, extraOptions);
    }
  }

  return result;
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'Auth', 'Users', 'Projects', 'Tasks', 'Reports',
    'Notes', 'KnowledgeBase', 'Notifications', 'Analytics',
    'Sprints', 'Workflows', 'Webhooks', 'Attachments',
  ],
  endpoints: () => ({}),
});
