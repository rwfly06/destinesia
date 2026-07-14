import { adminApi, authStore, type AuthSession } from '@/lib/api';
import type {
  ApiEnvelope,
  Article,
  Category,
  DashboardStats,
  Destination,
  GalleryImage,
  PaginationMeta,
  Province,
  User,
} from '@/types';

export async function login(email: string, password: string): Promise<AuthSession> {
  const res = await adminApi.post<ApiEnvelope<{ user: User; accessToken: string; refreshToken: string }>>(
    '/auth/login',
    { email, password }
  );
  const { user, accessToken, refreshToken } = res.data.data;
  const session: AuthSession = { user, accessToken, refreshToken };
  authStore.set(session);
  return session;
}

export function logout() {
  authStore.clear();
}

export async function getProfile(): Promise<User> {
  const res = await adminApi.get<ApiEnvelope<User>>('/auth/profile');
  return res.data.data;
}

export async function getDashboard(): Promise<DashboardStats> {
  const res = await adminApi.get<ApiEnvelope<DashboardStats>>('/stats/dashboard');
  return res.data.data;
}

/* ---------- Destinasi ---------- */
export async function adminListDestinations(params: Record<string, unknown>) {
  const res = await adminApi.get<ApiEnvelope<Destination[]>>('/destinations', {
    params: { status: 'all', ...params },
  });
  return { items: res.data.data, meta: res.data.meta as PaginationMeta };
}

export async function adminGetDestination(slug: string) {
  const res = await adminApi.get<ApiEnvelope<Destination>>(`/destinations/${slug}`);
  return res.data.data;
}

export async function createDestination(body: Record<string, unknown>) {
  const res = await adminApi.post<ApiEnvelope<Destination>>('/destinations', body);
  return res.data.data;
}

export async function updateDestination(slug: string, body: Record<string, unknown>) {
  const res = await adminApi.put<ApiEnvelope<Destination>>(`/destinations/${slug}`, body);
  return res.data.data;
}

export async function deleteDestination(slug: string) {
  await adminApi.delete(`/destinations/${slug}`);
}

/* ---------- Artikel ---------- */
export async function createArticle(body: Record<string, unknown>) {
  const res = await adminApi.post<ApiEnvelope<Article>>('/articles', body);
  return res.data.data;
}

export async function updateArticle(slug: string, body: Record<string, unknown>) {
  const res = await adminApi.put<ApiEnvelope<Article>>(`/articles/${slug}`, body);
  return res.data.data;
}

export async function deleteArticle(slug: string) {
  await adminApi.delete(`/articles/${slug}`);
}

/* ---------- Master data ---------- */
export async function createCategory(body: Record<string, unknown>) {
  const res = await adminApi.post<ApiEnvelope<Category>>('/categories', body);
  return res.data.data;
}

export async function updateCategory(slug: string, body: Record<string, unknown>) {
  const res = await adminApi.put<ApiEnvelope<Category>>(`/categories/${slug}`, body);
  return res.data.data;
}

export async function deleteCategory(slug: string) {
  await adminApi.delete(`/categories/${slug}`);
}

export async function createProvince(body: Record<string, unknown>) {
  const res = await adminApi.post<ApiEnvelope<Province>>('/provinces', body);
  return res.data.data;
}

export async function updateProvince(slug: string, body: Record<string, unknown>) {
  const res = await adminApi.put<ApiEnvelope<Province>>(`/provinces/${slug}`, body);
  return res.data.data;
}

export async function deleteProvince(slug: string) {
  await adminApi.delete(`/provinces/${slug}`);
}

/* ---------- Galeri & upload ---------- */
export async function getGalleryByDestination(destination: string) {
  const res = await adminApi.get<ApiEnvelope<GalleryImage[]>>('/galleries', {
    params: { destination },
  });
  return res.data.data;
}

export async function uploadGalleryImages(destination: string, files: File[]) {
  const form = new FormData();
  form.append('destination', destination);
  for (const file of files) form.append('images', file);
  const res = await adminApi.post<ApiEnvelope<GalleryImage[]>>('/galleries', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}

export async function deleteGalleryImage(id: string) {
  await adminApi.delete(`/galleries/${id}`);
}

export async function uploadImage(file: File, folder = 'misc') {
  const form = new FormData();
  form.append('image', file);
  const res = await adminApi.post<ApiEnvelope<{ url: string; objectKey: string }>>(
    `/uploads?folder=${folder}`,
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return res.data.data;
}

/** Ambil pesan error API yang ramah pengguna. */
export function apiErrorMessage(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'response' in err) {
    const res = (err as { response?: { data?: { message?: string; errors?: { path: string; message: string }[] } } }).response;
    const data = res?.data;
    if (data?.errors?.length) return data.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
    if (data?.message) return data.message;
  }
  return 'Terjadi kesalahan. Coba lagi.';
}
