import { cookies } from 'next/headers';
import { backendUrl } from './backendUrl';

/** Reads from the backend as the person who opened the page. Empty if they are not logged in or the backend is off. */
export async function readFromBackend<T>(path: string): Promise<T | null> {
  const cookie = (await cookies()).toString();

  try {
    const response = await fetch(`${backendUrl}${path}`, { headers: { cookie }, cache: 'no-store' });
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}
