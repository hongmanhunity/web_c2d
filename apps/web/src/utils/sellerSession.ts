import { PRODUCT_API_URL } from '../config/api';

export interface SellerSessionContext {
  isSeller: boolean;
  shop: {
    id: number;
    name: string | null;
    slug: string | null;
    logo_url: string | null;
    rating: unknown;
    status: string | null;
  } | null;
  pendingShop: {
    id: number;
    name: string | null;
    slug: string | null;
    logo_url: string | null;
    rating: unknown;
    status: string | null;
  } | null;
}

export function readSessionUser(): Record<string, unknown> | null {
  try {
    const raw = localStorage.getItem('c2c_user');
    if (!raw) return null;
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** Fetches seller/pending shop from API and merges into `c2c_user`. */
export async function mergeSellerContextIntoSession(): Promise<SellerSessionContext | null> {
  const token = localStorage.getItem('c2c_token');
  if (!token) return null;

  const res = await fetch(`${PRODUCT_API_URL}/seller/context`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) return null;

  const ctx = (await res.json()) as SellerSessionContext;
  const user = readSessionUser();
  if (!user) return ctx;

  localStorage.setItem(
    'c2c_user',
    JSON.stringify({
      ...user,
      shop: ctx.shop ?? null,
      pendingShop: ctx.pendingShop ?? null,
    })
  );
  return ctx;
}
