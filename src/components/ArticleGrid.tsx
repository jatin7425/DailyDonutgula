'use client';
import { useState } from 'react';
import { ArrowDown, LoaderCircle } from 'lucide-react';
import ArticleCard from '@/components/ArticleCard';
import { apiUrl, normalizeArticle } from '@/lib/api';
import type { Article, Section } from '@/lib/content';

export default function ArticleGrid({initial,cursor,type,category}:{initial:Article[];cursor:string|null;type:Section;category?:string}){
  const [items,setItems]=useState<Article[]>(initial);const [next,setNext]=useState(cursor);const [loading,setLoading]=useState(false);const [error,setError]=useState('');
  async function loadMore(){if(!next||loading)return;setLoading(true);setError('');try{const params=new URLSearchParams({type,limit:'12',cursor:next});if(category)params.set('category',category);const response=await fetch(apiUrl(`/api/articles?${params}`));if(!response.ok)throw new Error('Could not load more articles.');const result:any=await response.json();setItems(current=>[...current,...(result.data||[]).map(normalizeArticle)]);setNext(result.nextCursor||null)}catch(e){setError(e instanceof Error?e.message:'Could not load more articles.')}finally{setLoading(false)}}
  return <><div className="card-grid three">{items.map(article=><ArticleCard key={article.id} article={article}/>)}</div>{next&&<div className="load-more-wrap"><button className="load-more" onClick={()=>void loadMore()} disabled={loading}>{loading?<LoaderCircle size={15} className="spin-icon"/>:<ArrowDown size={15}/>} {loading?'Loading…':'Load more stories'}</button>{error&&<p className="load-more-error">{error}</p>}</div>}</>;
}
