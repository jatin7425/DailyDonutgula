import type { Metadata } from 'next';
import './globals.css';
import './brand.css';
import './responsive.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getServerSiteSettings as getSiteSettings } from '@/lib/server-api';
export const dynamic = 'force-dynamic';
export async function generateMetadata():Promise<Metadata>{
  const settings=await getSiteSettings();
  return{
    metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL||'https://daily-gemini-web.jatinvishwakarma4310.workers.dev'),
    title:{default:`${settings.publicationName} — ${settings.tagline}`,template:`%s — ${settings.publicationName}`},
    description:settings.homeDescription,
    icons:{icon:'/favicon.png',apple:'/apple-touch-icon.png'},
    openGraph:{type:'website',title:settings.publicationName,description:settings.tagline,siteName:settings.publicationName,images:['/brand-logo.png']},
    twitter:{card:'summary_large_image',images:['/brand-logo.png']},
  };
}
export default async function RootLayout({children}:{children:React.ReactNode}){const settings=await getSiteSettings();return <html lang="en"><body><Header settings={settings}/><main>{children}</main><Footer settings={settings}/></body></html>}
