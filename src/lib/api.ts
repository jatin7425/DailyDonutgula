import type { Article, Section, Status } from '@/lib/content';
import { defaultSiteSettings, mergeSiteSettings, type SiteSettings } from '@/lib/site-settings';

export type ModerationCheck = { id:string; status:'clear'|'flag'|'uncertain'; explanation:string };
export type ArticleRecord = Article & { status: Status; coverImageUrl?: string; coverImageAlt?: string; publishedAt?: string; createdAt?: string; updatedAt?: string; viewCount?: number; authorId?: string; moderationStatus?:'Approved'|'Rejected'|'Unavailable'; moderationBypassed?:boolean; moderationReview?:string; moderationViolations?:string[]; moderationChecks?:ModerationCheck[]; moderationModel?:string; moderationReviewedAt?:string };
export type ApiFetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');
export const hasArticleApi = Boolean(API_URL);
export function apiUrl(path: string) { return `${API_URL || 'http://localhost:8787'}${path}`; }

export async function getSiteSettings(fetcher: ApiFetch = fetch): Promise<SiteSettings> {
  if (!API_URL) return defaultSiteSettings;
  try {
    const response = await fetcher(apiUrl('/api/settings'), { cache:'no-store' });
    if (!response.ok) return defaultSiteSettings;
    const result = await response.json() as { data?: Partial<SiteSettings> };
    return mergeSiteSettings(result.data);
  } catch { return defaultSiteSettings; }
}

export function normalizeArticle(raw: any): ArticleRecord {
  const body = typeof raw.content === 'string' ? raw.content.split(/\n\s*\n/).filter(Boolean) : Array.isArray(raw.content) ? raw.content : [];
  const date = raw.publishedAt || raw.updatedAt || raw.createdAt || raw.date || '';
  return { ...raw, image: raw.coverImageUrl || raw.image || '', imageAlt: raw.coverImageAlt || raw.imageAlt || '', content: body, date: date ? new Date(date).toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric', timeZone:'UTC' }) : '', views: Number(raw.viewCount ?? raw.views ?? 0), type: raw.type as Section, status: raw.status || 'Published' };
}

export async function getArticles(options: { type?: Section; category?: string; limit?: number; search?: string } = {}, fetcher: ApiFetch = fetch): Promise<ArticleRecord[]> {
  return (await getArticlePage(options, fetcher)).data;
}

export async function getPopularArticles(limit = 5, fetcher: ApiFetch = fetch): Promise<ArticleRecord[]> {
  if (!API_URL) return [];
  try {
    const params = new URLSearchParams({popular:'true',limit:String(limit)});
    const response = await fetcher(apiUrl(`/api/articles?${params}`), { cache:'no-store' });
    if (!response.ok) return [];
    const result = await response.json() as {data?:any[]};
    return (result.data || []).map(normalizeArticle);
  } catch { return []; }
}

export async function getArticleCategories(type: Section, fetcher: ApiFetch = fetch): Promise<string[]> {
  const categories = new Set<string>();
  let cursor: string | undefined;
  for (let page = 0; page < 100; page++) {
    const result = await getArticlePage({ type, limit: 50, cursor }, fetcher);
    for (const article of result.data) if (article.category?.trim()) categories.add(article.category.trim());
    if (!result.nextCursor) break;
    cursor = result.nextCursor;
  }
  return [...categories].sort((a, b) => a.localeCompare(b));
}

export async function getArticlePage(options: { type?: Section; category?: string; limit?: number; search?: string; cursor?:string }, fetcher: ApiFetch = fetch): Promise<{data:ArticleRecord[];nextCursor:string|null}> {
  if (!API_URL) return {data:[],nextCursor:null};
  const params = new URLSearchParams();
  if (options.type) params.set('type', options.type);
  if (options.category) params.set('category', options.category);
  if (options.search) params.set('search', options.search);
  if (options.cursor) params.set('cursor',options.cursor);
  params.set('limit', String(options.limit || 50));
  try {
    const response = await fetcher(apiUrl(`/api/articles?${params}`), { cache:'no-store' });
    if (!response.ok) {
      console.error('Public article API returned a non-success status.', { status:response.status });
      return {data:[],nextCursor:null};
    }
    const result:any = await response.json();
    return {data:(result.data || []).map(normalizeArticle),nextCursor:result.nextCursor||null};
  } catch (error) {
    console.error('Public article API request failed.', error);
    return {data:[],nextCursor:null};
  }
}

export async function getArticle(type: Section, slug: string, fetcher: ApiFetch = fetch): Promise<ArticleRecord | undefined> {
  if (!API_URL) return undefined;
  try {
    const response = await fetcher(apiUrl(`/api/articles/${encodeURIComponent(slug)}`), { cache:'no-store' });
    if (!response.ok) return undefined;
    const result:any = await response.json();
    const article = normalizeArticle(result.data);
    return article.type === type ? article : undefined;
  } catch { return undefined; }
}

export async function getEditorialArticles(key: string): Promise<ArticleRecord[]> {
  const all: ArticleRecord[] = [];
  let cursor: string | null = null;
  do {
    const params = new URLSearchParams({ limit:'50' }); if (cursor) params.set('cursor',cursor);
    const response = await fetch(apiUrl(`/api/articles?${params}`), { headers:{'x-admin-key':key}, cache:'no-store' });
    if (!response.ok) throw new Error(((await response.json().catch(()=>({}))) as any).error || 'Could not load articles.');
    const result:any = await response.json(); all.push(...(result.data || []).map(normalizeArticle)); cursor = result.nextCursor || null;
  } while (cursor);
  return all;
}

export function articlePayload(article: ArticleRecord) {
  return { title:article.title, slug:article.slug, subtitle:article.subtitle, excerpt:article.excerpt, content:article.content, coverImageUrl:article.image, coverImageAlt:article.imageAlt, type:article.type, category:article.category, tags:article.tags || [], author:article.author, status:article.status, seoTitle:article.seoTitle || '', seoDescription:article.seoDescription || '', canonicalUrl:article.canonicalUrl || '', label:article.label || '', readTime:article.readTime || '5 min read', featured:Boolean(article.featured), trending:Boolean(article.trending) };
}

export type AdminOverview = { total:number; published:number; drafts:number; inReview:number; totalViews:number; recent:ArticleRecord[]; popular:ArticleRecord[] };
export async function getAdminOverview(key: string): Promise<AdminOverview> {
  const response = await fetch(apiUrl('/api/admin/overview'), { headers:{'x-admin-key':key}, cache:'no-store' });
  if (!response.ok) throw new Error(((await response.json().catch(()=>({}))) as any).error || 'Could not load the dashboard.');
  const data:any = await response.json();
  return { ...data, recent:(data.recent || []).map(normalizeArticle), popular:(data.popular || []).map(normalizeArticle) };
}

export type AnalyticsReport = {
  days:number;
  summary:{views:number;readers:number;engaged:number;avg_seconds:number|null;completed:number};
  daily:Array<{day:string;views:number;engaged:number}>;
  topArticles:Array<{slug:string;views:number;engaged:number;avg_seconds:number|null;completed:number}>;
  sources:Array<{name:string;views:number}>;
  devices:Array<{name:string;views:number}>;
  countries:Array<{name:string;views:number}>;
  scroll:{depth25:number;depth50:number;depth75:number;depth90:number};
};
export async function getAnalytics(key:string,days:number):Promise<AnalyticsReport>{
  const response=await fetch(apiUrl(`/api/admin/analytics?days=${days}`),{headers:{'x-admin-key':key},cache:'no-store'});
  if(!response.ok)throw new Error(((await response.json().catch(()=>({}))) as any).error||'Could not load analytics.');
  return await response.json() as AnalyticsReport;
}
