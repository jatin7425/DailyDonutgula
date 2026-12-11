'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Search, Menu, X, ArrowUpRight } from 'lucide-react';
import type { SiteSettings } from '@/lib/site-settings';

export default function Header({settings}: {settings:SiteSettings}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState('');
  useEffect(() => setToday(new Intl.DateTimeFormat('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric' }).format(new Date())), []);
  if(pathname?.startsWith('/admin') || pathname?.startsWith('/jatin-admin')) return null;
  return <>
    <div className="topline"><span>{settings.tagline}</span><span className="top-date">{today || 'Independent publication'} <i>·</i> Global edition</span></div>
    <header className="site-header">
      <button className="icon-btn mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X size={21}/> : <Menu size={21}/>}</button>
      <Link className="wordmark" href="/" aria-label={`${settings.publicationName} home`}><span className="brand-gem">✳</span><span>{settings.publicationName}</span></Link>
      <nav className={`main-nav ${open ? 'nav-open' : ''}`} aria-label="Main navigation">{settings.navNews&&<Link href="/news" onClick={()=>setOpen(false)}>News</Link>}{settings.navStories&&<Link href="/stories" onClick={()=>setOpen(false)}>Stories</Link>}{settings.navAbout&&<Link href="/about" onClick={()=>setOpen(false)}>About</Link>}{settings.navNewsletter&&<Link href="/newsletter" onClick={()=>setOpen(false)}>Newsletter</Link>}</nav>
      <div className="header-actions"><Link className="search-link" href="/search"><Search size={17}/><span>Search</span></Link>{settings.navNewsletter&&<Link className="header-cta" href="/newsletter">Get the daily read <ArrowUpRight size={14}/></Link>}</div>
    </header>
  </>;
}
