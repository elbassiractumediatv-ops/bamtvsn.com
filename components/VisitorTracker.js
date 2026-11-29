'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const STORAGE_KEY = 'bamtv_visitor_id';

function getVisitorId() {
  let id = window.localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = window.crypto.randomUUID();
    window.localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}

export default function VisitorTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin') || pathname.startsWith('/api/')) return;
    try {
      const visitorId = getVisitorId();
      fetch('/api/analytics/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorId, path: pathname }),
        keepalive: true,
        cache: 'no-store',
      }).catch(() => {});
    } catch {
      // Le suivi ne doit jamais ralentir ni bloquer la navigation.
    }
  }, [pathname]);

  return null;
}
