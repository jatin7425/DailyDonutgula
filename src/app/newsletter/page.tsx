import type { Metadata } from 'next';
import NewsletterForm from '@/components/NewsletterForm';
import { getServerSiteSettings as getSiteSettings } from '@/lib/server-api';

export async function generateMetadata():Promise<Metadata>{const settings=await getSiteSettings();return{title:settings.newsletterHeading}}

export default async function Newsletter(){const settings=await getSiteSettings();return <div className="newsletter-page page-wrap"><span className="section-index">A NOTE FROM OUR EDITORS</span><h1>{settings.newsletterHeading}</h1><p>{settings.newsletterDescription}</p><div className="newsletter-box"><span className="newsletter-mark">✳</span><h2>{settings.publicationName}</h2><p>{settings.newsletterDescription}</p><NewsletterForm publicationName={settings.publicationName}/><small>Join the list for the first edition.</small></div></div>}
