import { getMenuWithCacheHint } from "emdash";

export interface NavItem {
  label: string;
  url: string;
  target?: string | null;
}

/** 管理画面でメニューが未作成・空のときに使う既定の項目 */
const FALLBACKS: Record<string, NavItem[]> = {
  primary: [
    { label: "当クラブについて", url: "/about" },
    { label: "メンバー", url: "/#members" },
    { label: "イベント", url: "/events" },
    { label: "相談する", url: "/about#consult" },
  ],
  footer: [
    { label: "トップ", url: "/" },
    { label: "当クラブについて", url: "/about" },
    { label: "メンバー", url: "/#members" },
    { label: "イベント", url: "/events" },
    { label: "相談する", url: "/about#consult" },
    { label: "プライバシーポリシー", url: "/privacy" },
  ],
};

export async function loadMenu(
  name: "primary" | "footer",
  astro: { cache?: { enabled?: boolean; set: (hint: never) => void } },
): Promise<NavItem[]> {
  const result = await getMenuWithCacheHint(name);
  if (astro.cache?.enabled) astro.cache.set(result.cacheHint as never);
  const items = result.data?.items ?? [];
  return items.length > 0 ? items : FALLBACKS[name];
}

/** 今いるページへのリンクか（ハッシュ付きリンクは対象外） */
export function isCurrent(url: string, pathname: string): boolean {
  if (url.includes("#")) return false;
  const norm = (p: string) => p.replace(/\/+$/, "") || "/";
  const target = norm(url.split("?")[0]);
  const here = norm(pathname);
  return target === here || (target !== "/" && here.startsWith(`${target}/`));
}
