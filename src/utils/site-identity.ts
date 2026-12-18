/** Resolved media reference from getSiteSettings() */
export interface MediaReference {
  mediaId: string;
  alt?: string;
  url?: string;
}

export interface SiteIdentitySettings {
  title?: string;
  tagline?: string;
  logo?: MediaReference;
  favicon?: MediaReference;
}

const DEFAULT_SITE_TITLE = "八戸クリエイターズクラブ";
const DEFAULT_SITE_TAGLINE = "八戸圏域を中心に活動するクリエイタークラブです。";

export function resolveSiteIdentity(settings?: SiteIdentitySettings) {
  return {
    siteTitle: settings?.title || DEFAULT_SITE_TITLE,
    siteTagline: settings?.tagline || DEFAULT_SITE_TAGLINE,
    siteLogo: settings?.logo?.url ? settings.logo : null,
  };
}
