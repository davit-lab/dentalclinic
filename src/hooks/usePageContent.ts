import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export interface PageSection {
  id: string;
  title: string;
  content: string;
  image?: string;
}

export interface PageContent {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  sections?: PageSection[];
}

export function usePageContent(pageId: string) {
  const [content, setContent] = useState<PageContent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'pages', pageId), (doc) => {
      if (doc.exists()) {
        setContent({ id: doc.id, ...doc.data() } as PageContent);
      }
      setLoading(false);
    }, (err) => {
      console.error(`Error fetching page content for ${pageId}:`, err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [pageId]);

  return { content, loading };
}
