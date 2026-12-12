import 'server-only';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import {
  apiUrl,
  getArticle,
  getArticleCategories,
  getArticlePage,
  getArticles,
  getPopularArticles,
  getSiteSettings,
  hasArticleApi,
  type ApiFetch,
} from '@/lib/api';
import type { Section } from '@/lib/content';

type ArticleApiService = {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
};

function articleApiFetcher(): ApiFetch {
  if (!hasArticleApi) return fetch;
  const hostname = new URL(apiUrl('/')).hostname;
  if (['localhost', '127.0.0.1', '[::1]'].includes(hostname)) return fetch;

  const service = (getCloudflareContext().env as CloudflareEnv & { ARTICLE_API?: ArticleApiService }).ARTICLE_API;
  if (!service) throw new Error('The ARTICLE_API service binding is not configured.');
  return (input, init) => service.fetch(input, init);
}

export function getServerSiteSettings() {
  return getSiteSettings(articleApiFetcher());
}

export function getServerArticles(options: { type?: Section; category?: string; limit?: number; search?: string } = {}) {
  return getArticles(options, articleApiFetcher());
}

export function getServerArticlePage(options: { type?: Section; category?: string; limit?: number; search?: string; cursor?: string }) {
  return getArticlePage(options, articleApiFetcher());
}

export function getServerArticleCategories(type: Section) {
  return getArticleCategories(type, articleApiFetcher());
}

export function getServerPopularArticles(limit = 5) {
  return getPopularArticles(limit, articleApiFetcher());
}

export function getServerArticle(type: Section, slug: string) {
  return getArticle(type, slug, articleApiFetcher());
}
