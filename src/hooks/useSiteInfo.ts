import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export interface SiteInfo {
  aboutText: string;
  aboutText_ka?: string;
  heroImage: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  address_ka?: string;
  pricingInfo: string;
  pricingInfo_ka?: string;
  heroVideo?: string;
  heroVideo_ka?: string;
  primaryColor?: string;
  fontFamily?: string;
  logoUrl?: string;
  faviconUrl?: string;
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  };
}

const defaultSiteInfo: SiteInfo = {
  aboutText: 'We are a modern dental clinic dedicated to providing high-quality care in a comfortable environment. Our team of experts uses the latest technology to ensure your smile stays healthy and beautiful.',
  aboutText_ka: 'ჩვენ ვართ თანამედროვე სტომატოლოგიური კლინიკა, რომელიც ორიენტირებულია მაღალი ხარისხის მომსახურებაზე კომფორტულ გარემოში.',
  heroImage: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80',
  contactEmail: 'contact@smileclinic.com',
  contactPhone: '(555) 123-4567',
  address: '123 Dental Plaza, Smile City, SC 12345',
  address_ka: 'თბილისი, ჭავჭავაძის გამზირი 1',
  pricingInfo: 'We offer competitive pricing and accept most major insurance plans. Contact us for a detailed quote.',
  pricingInfo_ka: 'ჩვენ გთავაზობთ კონკურენტულ ფასებს და ვიღებთ სადაზღვევო პაკეტებს.',
  primaryColor: '#00D1FF',
  fontFamily: 'Inter'
};

export function useSiteInfo() {
  const [siteInfo, setSiteInfo] = useState<SiteInfo>(defaultSiteInfo);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'siteInfo', 'general'), (doc) => {
      if (doc.exists()) {
        setSiteInfo(doc.data() as SiteInfo);
      }
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { siteInfo, loading };
}
