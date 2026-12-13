'use client';
import { useEffect, useRef } from 'react';
import { apiUrl } from '@/lib/api';
import { getReaderSessionId } from '@/lib/reader-session';

export default function ArticleAnalytics({slug}:{slug:string}){
  const session=useRef('');
  const maxScroll=useRef(0);
  const lastMilestone=useRef(0);
  const seconds=useRef(0);
  const sentView=useRef(false);
  const lastSent=useRef(0);

  useEffect(()=>{
    maxScroll.current=0;lastMilestone.current=0;seconds.current=0;lastSent.current=0;sentView.current=false;
    try{session.current=getReaderSessionId()}catch{return}
    const params=new URLSearchParams(window.location.search);
    const attribution={utmSource:params.get('utm_source'),utmMedium:params.get('utm_medium'),utmCampaign:params.get('utm_campaign')};
    const send=(action:'view'|'engagement',keepalive=false)=>{
      if(!session.current)return;
      const body={slug,sessionId:session.current,action,maxScroll:maxScroll.current,engagedSeconds:seconds.current,...attribution};
      void fetch(apiUrl('/api/analytics/article'),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),keepalive,cache:'no-store'}).catch(()=>{});
    };
    if(!sentView.current){sentView.current=true;send('view')}
    let activeSince=Date.now();
    const timer=window.setInterval(()=>{
      if(document.visibilityState==='visible'){seconds.current+=Math.max(1,Math.round((Date.now()-activeSince)/1000));if(seconds.current-lastSent.current>=15){lastSent.current=seconds.current;send('engagement')}}
      activeSince=Date.now();
    },1000);
    const measure=()=>{
      const body=document.getElementById('story');if(!body)return;
      const top=body.getBoundingClientRect().top+window.scrollY;
      const height=Math.max(1,body.getBoundingClientRect().height);
      const progress=Math.max(0,Math.min(100,Math.round(((window.scrollY+window.innerHeight-top)/height)*100)));
      if(progress>maxScroll.current){maxScroll.current=progress;const milestone=[25,50,75,90].filter(mark=>progress>=mark).at(-1)||0;if(milestone>lastMilestone.current){lastMilestone.current=milestone;send('engagement')}}
    };
    let scrollTimer=0;
    const onScroll=()=>{window.clearTimeout(scrollTimer);scrollTimer=window.setTimeout(measure,250)};
    const flush=()=>send('engagement',true);
    const onVisibility=()=>{if(document.visibilityState==='hidden')flush()};
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('pagehide',flush);
    document.addEventListener('visibilitychange',onVisibility);
    measure();
    return()=>{window.clearInterval(timer);window.clearTimeout(scrollTimer);window.removeEventListener('scroll',onScroll);window.removeEventListener('pagehide',flush);document.removeEventListener('visibilitychange',onVisibility);flush()};
  },[slug]);
  return null;
}
