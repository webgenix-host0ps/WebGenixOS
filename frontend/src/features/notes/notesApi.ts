import { api } from '@/services/api';
import type { ApiResponse, Note } from '@/types';

export const notesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getNotes: builder.query<ApiResponse<Note[]>, Record<string, string> | void>({
      query: (params) => ({
        url: '/notes',
        params: params || undefined,
      }),
      providesTags: ['Notes'],
    }),

    getNoteById: builder.query<ApiResponse<Note>, string>({
      query: (id) => `/notes/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Notes', id }],
    }),

    createNote: builder.mutation<ApiResponse<Note>, Partial<Note>>({
      query: (data) => ({
        url: '/notes',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Notes'],
    }),

    updateNote: builder.mutation<ApiResponse<Note>, { id: string; data: Partial<Note> }>({
      query: ({ id, data }) => ({
        url: `/notes/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Notes', id }, 'Notes'],
    }),

    deleteNote: builder.mutation<ApiResponse<null>, string>({
      query: (id) => ({
        url: `/notes/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Notes'],
    }),

    getNoteVersions: builder.query<ApiResponse<unknown[]>, string>({
      query: (id) => `/notes/${id}/versions`,
    }),
  }),
});

export const {
  useGetNotesQuery,
  useGetNoteByIdQuery,
  useCreateNoteMutation,
  useUpdateNoteMutation,
  useDeleteNoteMutation,
  useGetNoteVersionsQuery,
} = notesApi;
