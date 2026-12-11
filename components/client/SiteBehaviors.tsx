'use client';
import { useEffect } from 'react';
import { openRequest, openChat } from './events';

/** Lets plain server-rendered buttons open the appointment request form (data-book="Visit type", data-prov="key") or chat (data-chat). */
export default function SiteBehaviors() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      const b = t.closest<HTMLElement>('[data-book]');
      if (b) { e.preventDefault(); openRequest({ visit: b.dataset.book || undefined, provider: b.dataset.prov || undefined }); return; }
      if (t.closest('[data-chat]')) { e.preventDefault(); openChat(); }
    };
    document.addEventListener('click', onClick);
    if (location.pathname === '/book' || location.pathname === '/es/book') openRequest({});
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
