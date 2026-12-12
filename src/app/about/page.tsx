import type { Metadata } from 'next';
import { getServerSiteSettings as getSiteSettings } from '@/lib/server-api';

export async function generateMetadata():Promise<Metadata>{const settings=await getSiteSettings();return{title:`About ${settings.publicationName}`}}

export default async function About(){
  const settings=await getSiteSettings();
  return <div className="static-page page-wrap"><span className="section-index">OUR PURPOSE</span><h1>{settings.aboutHeading.split('\n').map((line,index)=><span key={index}>{index>0&&<br/>}{line}</span>)}</h1><div className="static-body">{settings.aboutBody.split(/\n\s*\n/).filter(Boolean).map((paragraph,index)=><p className={index===0?'static-lede':''} key={index}>{paragraph}</p>)}<div className="about-signoff">Read widely. Stay curious.<br/><span>THE {settings.publicationName.toUpperCase()} EDITORS</span></div></div></div>
}
