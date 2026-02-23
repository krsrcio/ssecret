export type ApiUser = {
  id: number
  username: string
  display_name: string
  email: string
  pronouns: string
  avatar: string
  bio: string
  followers_count: number
  following_count: number
  posts_count: number
}

export type ApiComment = {
  id: number
  post: number
  author_name: string
  author_image: string
  author_username: string
  content: string
  created_at: string
}

export type ApiPost = {
  id: number
  author_name: string
  author_image: string
  author_username: string
  content: string
  created_at: string
  comments: ApiComment[]
}

export type ApiDiscoverTrend = {
  tag: string
  posts: number
}

export type ApiUserSummary = {
  id: number
  username: string
  display_name: string
  avatar: string
  followers_count: number
  following_count: number
  posts_count: number
}

export type ApiDiscoverData = {
  trends: ApiDiscoverTrend[]
  suggestions: ApiUserSummary[]
}

export type ApiNotification = {
  id: string
  type: 'post' | 'comment'
  username: string
  name: string
  avatar: string
  message: string
  created_at: string
  link: string
}

export type ApiLegacyProfileResponse = {
  followed: boolean
  profile: ApiUser
}

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://127.0.0.1:8000/api').replace(/\/+$/, '')

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(text || `Request failed with status ${response.status}`)
  }

  return response.json() as Promise<T>
}

export async function fetchPosts(): Promise<ApiPost[]> {
  return request<ApiPost[]>('/posts/')
}

export async function createPost(payload: { content: string; author_name?: string; author_username?: string }): Promise<ApiPost> {
  return request<ApiPost>('/posts/', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function createComment(postId: number, payload: { content: string; author_name?: string; author_username?: string }): Promise<ApiComment> {
  return request<ApiComment>(`/posts/${postId}/comments/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function registerUser(payload: {
  username: string
  email: string
  password: string
  pronouns?: string
}): Promise<ApiUser> {
  return request<ApiUser>('/auth/register/', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function loginUser(payload: { username: string; password: string }): Promise<{ message: string; user: ApiUser }> {
  return request<{ message: string; user: ApiUser }>('/auth/login/', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function updateUserSettings(
  username: string,
  payload: { email?: string; password?: string; pronouns?: string; bio?: string; display_name?: string },
): Promise<ApiUser> {
  return request<ApiUser>(`/users/${encodeURIComponent(username)}/settings/`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export async function fetchDiscover(): Promise<ApiDiscoverData> {
  return request<ApiDiscoverData>('/discover/')
}

export async function fetchNotifications(username?: string): Promise<ApiNotification[]> {
  const query = username ? `?username=${encodeURIComponent(username)}` : ''
  return request<ApiNotification[]>(`/notifications/${query}`)
}

export async function fetchUsers(limit = 20): Promise<ApiUserSummary[]> {
  return request<ApiUserSummary[]>(`/users/?limit=${limit}`)
}

export async function fetchUser(username: string): Promise<ApiUser> {
  return request<ApiUser>(`/users/${encodeURIComponent(username)}/`)
}

export async function fetchLegacyProfile(handle: string): Promise<ApiLegacyProfileResponse> {
  return request<ApiLegacyProfileResponse>(`/profiles/legacy/${encodeURIComponent(handle)}/`)
}

export async function fetchRecentComments(limit = 20): Promise<ApiComment[]> {
  return request<ApiComment[]>(`/comments/recent/?limit=${limit}`)
}
