import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { Section } from '@/lib/content';
import { getServerArticle as getLiveArticle, getServerArticles as getArticles, getServerSiteSettings as getSiteSettings } from '@/lib/server-api';
import ArticleCard from '@/components/ArticleCard';
import ReactMarkdown from 'react-markdown';
import ArticleAnalytics from '@/components/ArticleAnalytics';
import ArticleCommunity from '@/components/ArticleCommunity';
export const dynamic='force-dynamic';
export async function generateMetadata({params}:{params:Promise<{section:string;slug:string}>}):Promise<Metadata>{
  const [resolved,settings]=await Promise.all([params,getSiteSettings()]);
  const article=await getLiveArticle(resolved.section as Section,resolved.slug);
  if(!article)return{};
  const title=article.seoTitle||article.title;
  const description=article.seoDescription||article.excerpt||article.subtitle;
  const siteUrl=process.env.NEXT_PUBLIC_SITE_URL||'https://daily-gemini-web.jatinvishwakarma4310.workers.dev';
  const canonical=article.canonicalUrl||new URL(`/${article.type}/${article.slug}`,siteUrl).toString();
  const images=article.image?[{url:article.image,alt:article.imageAlt||title}]:[];
  return{
    title,
    description,
    keywords:article.tags,
    alternates:{canonical},
    openGraph:{
      type:'article',
      url:canonical,
      title,
      description,
      siteName:settings.publicationName,
      images,
      publishedTime:article.publishedAt,
      modifiedTime:article.updatedAt,
      authors:[article.author],
    },
    twitter:{card:'summary_large_image',title,description,images},
  };
}
export default async function ArticlePage({params}:{params:Promise<{section:string;slug:string}>}){
  const [resolved,settings]=await Promise.all([params,getSiteSettings()]);
  const article=await getLiveArticle(resolved.section as Section,resolved.slug);
  if(!article)notFound();
  const allLive=await getArticles({type:article.type,limit:10});
  const related=allLive.filter(item=>item.type===article.type&&item.id!==article.id).slice(0,3);
  const siteUrl=process.env.NEXT_PUBLIC_SITE_URL||'https://daily-gemini-web.jatinvishwakarma4310.workers.dev';
  const canonical=article.canonicalUrl||new URL(`/${article.type}/${article.slug}`,siteUrl).toString();
  const structuredData={
    '@context':'https://schema.org',
    '@type':article.type==='news'?'NewsArticle':'Article',
    headline:article.title,
    description:article.seoDescription||article.excerpt,
    image:article.image?[article.image]:undefined,
    datePublished:article.publishedAt,
    dateModified:article.updatedAt||article.publishedAt,
    articleSection:article.category,
    keywords:article.tags?.join(', '),
    mainEntityOfPage:{'@type':'WebPage','@id':canonical},
    author:{'@type':'Person',name:article.author},
    publisher:{'@type':'Organization',name:settings.publicationName,url:siteUrl,logo:{'@type':'ImageObject',url:new URL('/brand-logo.png',siteUrl).toString()}},
  };
  const structuredDataJson=JSON.stringify(structuredData).replace(/</g,'\\u003c');
  return <>
    <ArticleAnalytics slug={article.slug}/>
    <article className="reading-page page-wrap">
      <div className="breadcrumb"><Link href="/">Home</Link><span>/</span><Link href={`/${article.type}`}>{article.type==='news'?'News':'Stories'}</Link><span>/</span><span>{article.category}</span></div>
      <header className="reading-header">
        <div className="eyebrow"><span className={`red-mark ${article.type==='stories'?'sage-mark':''}`}/>{article.type==='news'?'NEWS':'ORIGINAL STORY'} <span>·</span> {article.category.toUpperCase()}</div>
        {article.label&&<span className="content-label">{article.label}</span>}
        <h1>{article.title}</h1>
        <p className="reading-deck">{article.subtitle}</p>
        <div className="reading-byline"><span className="author-avatar">{article.author.split(' ').map(character=>character[0]).join('')}</span><div><b>{article.author}</b><span>{article.date} <i>·</i> {article.readTime}</span></div></div>
      </header>
      <figure className="reading-figure"><img src={article.image} alt={article.imageAlt}/><figcaption>{article.imageAlt} <span>— {settings.publicationName}</span></figcaption></figure>
      <div className="reading-layout">
        <aside className="reading-aside"><span className="section-index">IN THIS STORY</span><a href="#story">The story</a><a href="#related">Read next</a></aside>
        <div className="reading-body" id="story">
          <p className="reading-lede">{article.excerpt}</p>
          <ReactMarkdown>{article.content.join('\n\n')}</ReactMarkdown>
          <div className="article-endmark">✳</div>
          <div className="article-endline"><b>End of story</b><span>Filed under {article.category}</span></div>
          <ArticleCommunity slug={article.slug} title={article.title}/>
        </div>
      </div>
      {related.length>0&&<section id="related" className="related-block"><div className="section-heading"><div><span className="section-index">KEEP READING</span><h2>More to <em>discover.</em></h2></div><Link className="text-link" href={`/${article.type}`}>Explore {article.type} →</Link></div><div className="card-grid three">{related.map(item=><ArticleCard key={item.id} article={item}/>)}</div></section>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:structuredDataJson}}/>
    </article>
  </>;
}
