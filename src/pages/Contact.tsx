import { motion } from 'motion/react';
import BookingForm from '@/src/components/BookingForm';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useSiteInfo } from '@/src/hooks/useSiteInfo';
import { usePageContent } from '@/src/hooks/usePageContent';
import { useLanguage } from '@/src/context/LanguageContext';

export default function Contact() {
  const { siteInfo } = useSiteInfo();
  const { content: pageContent } = usePageContent('contact');
  const { t, format } = useLanguage();

  return (
    <main className="pt-32 pb-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">
          {/* Info Side */}
          <div className="space-y-12">
            <div className="space-y-6">
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-brand-primary font-bold uppercase tracking-widest text-sm"
              >
                {t('Contact Us', 'დაგვიკავშირდით')}
              </motion.span>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-5xl md:text-7xl font-bold text-brand-dark tracking-tighter"
              >
                {format(pageContent, 'title') || t('Get in touch with us.', 'მოგვწერეთ ჩვენ.')}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-xl text-brand-muted leading-relaxed"
              >
                {format(pageContent, 'subtitle') || t("Have a question or ready to book? We're here to help you with all your dental needs.", "გაქვთ შეკითხვა ან მზად ხართ დაჯავშნისთვის? ჩვენ აქ ვართ, რათა დაგეხმაროთ თქვენს სტომატოლოგიურ საჭიროებებში.")}
              </motion.p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4 p-8 bg-brand-bg rounded-[32px] border border-black/5">
                <MapPin className="w-8 h-8 text-brand-primary" />
                <h4 className="text-xl font-bold text-brand-dark">{t('Visit Us', 'გვეწვიეთ')}</h4>
                <p className="text-brand-muted">{siteInfo.address}</p>
              </div>
              <div className="space-y-4 p-8 bg-brand-bg rounded-[32px] border border-black/5">
                <Phone className="w-8 h-8 text-brand-primary" />
                <h4 className="text-xl font-bold text-brand-dark">{t('Call Us', 'დაგვირეკეთ')}</h4>
                <p className="text-brand-muted">{siteInfo.contactPhone}</p>
              </div>
              <div className="space-y-4 p-8 bg-brand-bg rounded-[32px] border border-black/5">
                <Mail className="w-8 h-8 text-brand-primary" />
                <h4 className="text-xl font-bold text-brand-dark">{t('Email Us', 'მოგვწერეთ')}</h4>
                <p className="text-brand-muted">{siteInfo.contactEmail}</p>
              </div>
              <div className="space-y-4 p-8 bg-brand-bg rounded-[32px] border border-black/5">
                <Clock className="w-8 h-8 text-brand-primary" />
                <h4 className="text-xl font-bold text-brand-dark">{t('Hours', 'საათები')}</h4>
                <p className="text-brand-muted">{t('Mon-Fri: 8am - 6pm', 'ორშ-პარ: 08:00 - 18:00')} <br />{t('Sat: 9am - 2pm', 'შაბ: 09:00 - 14:00')}</p>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="lg:sticky lg:top-32">
            <BookingForm />
          </div>
        </div>

        {/* Map Placeholder */}
        <div className="mt-24 h-[500px] rounded-[40px] overflow-hidden bg-brand-bg border border-black/5 relative group">
          <img
            src="https://picsum.photos/seed/map/1600/800"
            className="w-full h-full object-cover grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700"
            alt="Map"
          />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-white p-6 rounded-3xl shadow-2xl flex items-center gap-4">
              <div className="w-12 h-12 bg-brand-primary rounded-2xl flex items-center justify-center">
                <MapPin className="text-white" />
              </div>
              <div>
                <h5 className="font-bold text-brand-dark">{t('Dental Clinic', 'სტომატოლოგიური კლინიკა')}</h5>
                <p className="text-sm text-brand-muted">{t('Find us here', 'გვიპოვეთ აქ')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
