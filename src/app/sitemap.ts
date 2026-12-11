import type { MetadataRoute } from 'next';
import { getArticlePage } from '@/lib/api';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const base=process.env.NEXT_PUBLIC_SITE_URL||'https://dailygemini.com';const rows=[];let cursor:string|undefined;for(let page=0;page<100;page++){const result=await getArticlePage({limit:50,cursor});rows.push(...result.data);if(!result.nextCursor)break;cursor=result.nextCursor;}const content=rows;return[{url:base,lastModified:new Date(),priority:1},{url:`${base}/news`,priority:.9},{url:`${base}/stories`,priority:.9},...content.map(a=>({url:`${base}/${a.type}/${a.slug}`,lastModified:new Date(('updatedAt' in a && typeof a.updatedAt==='string' ? a.updatedAt : a.date)),priority:.7}))]}
