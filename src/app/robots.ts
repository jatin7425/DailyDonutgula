import type { MetadataRoute } from 'next';
export default function robots():MetadataRoute.Robots{return{rules:{userAgent:'*',allow:'/'},sitemap:`${process.env.NEXT_PUBLIC_SITE_URL||'https://daily-gemini-web.jatinvishwakarma4310.workers.dev'}/sitemap.xml`}}
