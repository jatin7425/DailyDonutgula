import type { Metadata } from 'next';
import { getServerSiteSettings as getSiteSettings } from '@/lib/server-api';

export async function generateMetadata():Promise<Metadata>{return{title:'Terms'}}

export default async function Terms(){const settings=await getSiteSettings();return <div className="static-page page-wrap"><span className="section-index">THE FINE PRINT</span><h1>Use this site<br/><em>thoughtfully.</em></h1><div className="static-body"><p className="static-lede">{settings.publicationName} publishes journalism and original stories for reading and learning.</p><p>Articles are provided for general information and do not replace professional advice. Fiction, mythology retellings and alternate histories are labeled to distinguish them from factual reporting.</p><p>All publication text and images remain with their respective authors and rights holders. Please contact <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a> for permission to republish material.</p></div></div>}
