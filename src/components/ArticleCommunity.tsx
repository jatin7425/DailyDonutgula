'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Copy, Heart, MessageCircle, Share2 } from 'lucide-react';
import { apiUrl } from '@/lib/api';
import { getReaderSessionId } from '@/lib/reader-session';

type ArticleComment = { id:string; name:string; body:string; createdAt:string };
type CommunityData = { likes:number; liked:boolean; commentCount:number; comments:ArticleComment[] };

export default function ArticleCommunity({slug,title}:{slug:string;title:string}) {
  const sessionId = useRef('');
  const [community,setCommunity] = useState<CommunityData|null>(null);
  const [name,setName] = useState('');
  const [comment,setComment] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const endpoint = apiUrl(`/api/articles/${encodeURIComponent(slug)}/community`);

  useEffect(()=>{
    let active=true;
    const controller=new AbortController();
    void (async()=>{
      try{
        const id=getReaderSessionId();
        sessionId.current=id;
        const response=await fetch(`${endpoint}?sessionId=${encodeURIComponent(id)}`,{cache:'no-store',signal:controller.signal});
        const result=await response.json().catch(()=>({})) as CommunityData & {error?:string};
        if(!response.ok)throw new Error(result.error||'Comments and likes could not be loaded.');
        if(active)setCommunity(result);
      }catch(reason){
        if(active&&!(reason instanceof DOMException&&reason.name==='AbortError'))setError(reason instanceof Error?reason.message:'Comments and likes could not be loaded.');
      }
    })();
    return()=>{active=false;controller.abort()};
  },[endpoint]);

  async function react(action:'like'|'unlike') {
    if(!sessionId.current)return;
    setBusy(true);setError('');setNotice('');
    try{
      const response=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sessionId:sessionId.current,action})});
      const result=await response.json().catch(()=>({})) as {error?:string};
      if(!response.ok)throw new Error(result.error||'Your like could not be saved.');
      setCommunity(current=>current?{...current,liked:action==='like',likes:Math.max(0,current.likes+(action==='like'?1:-1))}:current);
    }catch(reason){setError(reason instanceof Error?reason.message:'Your like could not be saved.')}finally{setBusy(false)}
  }

  async function submitComment(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(!sessionId.current)return;
    setBusy(true);setError('');setNotice('');
    try{
      const response=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sessionId:sessionId.current,action:'comment',name,comment})});
      const result=await response.json().catch(()=>({})) as {error?:string;comment?:ArticleComment};
      if(!response.ok)throw new Error(result.error||'Your comment could not be posted.');
      const postedComment=result.comment;
      if(!postedComment)throw new Error('The server did not return the posted comment.');
      setComment('');
      setNotice('Your comment is posted.');
      setCommunity(current=>current?{...current,commentCount:current.commentCount+1,comments:[postedComment,...current.comments].slice(0,50)}:current);
    }catch(reason){setError(reason instanceof Error?reason.message:'Your comment could not be posted.')}finally{setBusy(false)}
  }

  function shareUrl(source:string) {
    const url=new URL(window.location.href);
    url.searchParams.set('utm_source',source);
    url.searchParams.set('utm_medium','social');
    url.searchParams.set('utm_campaign',slug);
    return url.toString();
  }

  async function share() {
    const url=shareUrl('native_share');
    try{
      if(navigator.share)await navigator.share({title,text:`Read ${title}`,url});
      else {await navigator.clipboard.writeText(url);setNotice('Share link copied.')}
    }catch(reason){
      if(reason instanceof Error&&reason.name==='AbortError')return;
      setError(reason instanceof Error?reason.message:'Sharing is unavailable in this browser.');
    }
  }

  async function copyLink() {
    try{await navigator.clipboard.writeText(shareUrl('copy_link'));setError('');setNotice('Share link copied.')}
    catch(reason){setError(reason instanceof Error?reason.message:'The link could not be copied.')}
  }

  function shareOn(platform:'facebook'|'linkedin'|'whatsapp'|'x') {
    const url=shareUrl(platform);
    const encodedUrl=encodeURIComponent(url);
    const encodedTitle=encodeURIComponent(title);
    const target=platform==='facebook'
      ?`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
      :platform==='linkedin'
        ?`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`
        :platform==='whatsapp'
          ?`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`
          :`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
    window.open(target,'_blank','noopener,noreferrer');
  }

  return (
    <section className="article-community" aria-label="Article reactions and comments">
      <div className="article-community-actions">
        <button type="button" className={`community-action ${community?.liked?'is-liked':''}`} onClick={()=>void react(community?.liked?'unlike':'like')} disabled={busy||!community} aria-pressed={Boolean(community?.liked)}>
          <Heart size={16} fill={community?.liked?'currentColor':'none'}/><span>{community?.likes??'—'} Likes</span>
        </button>
        <a className="community-action" href="#comments"><MessageCircle size={16}/><span>{community?.commentCount??'—'} Comments</span></a>
        <button type="button" className="community-action" onClick={()=>void share()}><Share2 size={16}/><span>Share</span></button>
        <button type="button" className="community-action" onClick={()=>void copyLink()}><Copy size={15}/><span>Copy link</span></button>
        <button type="button" className="community-action" onClick={()=>shareOn('whatsapp')}><span>WhatsApp</span></button>
        <button type="button" className="community-action" onClick={()=>shareOn('facebook')}><span>Facebook</span></button>
        <button type="button" className="community-action" onClick={()=>shareOn('linkedin')}><span>LinkedIn</span></button>
        <button type="button" className="community-action" onClick={()=>shareOn('x')}><span>X</span></button>
      </div>
      {(error||notice)&&<p className={error?'community-feedback error':'community-feedback'} role="status">{error||notice}</p>}
      <div id="comments" className="article-comments">
        <div className="community-heading"><span className="section-index">READER CONVERSATION</span><h2>Join the <em>conversation.</em></h2></div>
        <form className="comment-form" onSubmit={submitComment}>
          <label>Your name<input value={name} onChange={event=>setName(event.target.value)} minLength={2} maxLength={40} required autoComplete="nickname"/></label>
          <label>Comment<textarea value={comment} onChange={event=>setComment(event.target.value)} minLength={2} maxLength={1500} rows={4} required placeholder="Add a thoughtful comment…"/></label>
          <div className="comment-form-footer"><small>Comments are public and appear immediately. Please don’t include private information.</small><button type="submit" className="admin-add" disabled={busy||!community}>{busy?'Posting…':'Post comment'}</button></div>
        </form>
        <div className="comment-list" aria-live="polite">
          {community?.comments.map(item=><article className="reader-comment" key={item.id}><div><b>{item.name}</b><time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString()}</time></div><p>{item.body}</p></article>)}
          {community&&!community.comments.length&&<p className="community-empty">Be the first to comment.</p>}
        </div>
      </div>
    </section>
  );
}
