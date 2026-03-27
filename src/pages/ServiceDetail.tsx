import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useServices } from '@/src/hooks/useCollections';
import { ArrowLeft, CheckCircle2, ChevronRight } from 'lucide-react';
import BookingForm from '@/src/components/BookingForm';
import { useLanguage } from '@/src/context/LanguageContext';

export default function ServiceDetail() {
  const { id } = useParams();
  const { services, loading } = useServices();
  const { t, format } = useLanguage();
  const service = services.find((s) => s.id === id);

  if (loading) return null;

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-6">
          <h1 className="text-4xl font-bold text-brand-dark">{t('Service Not Found', 'სერვისი ვერ მოიძებნა')}</h1>
          <Link to="/services" className="text-brand-primary font-bold flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" /> {t('Back to Services', 'სერვისებში დაბრუნება')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="pt-32 pb-24 px-6">
      <div className="max-w-7xl mx-auto space-y-24">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <Link to="/services" className="inline-flex items-center gap-2 text-brand-primary font-bold uppercase tracking-widest text-xs hover:gap-3 transition-all">
              <ArrowLeft className="w-4 h-4" /> {t('Back to Services', 'სერვისებში დაბრუნება')}
            </Link>
            <div className="space-y-6">
              <div className="w-20 h-20 bg-white rounded-3xl p-5 shadow-sm border border-black/5">
                <img src={service.icon} alt={format(service, 'title')} className="w-full h-full object-contain" />
              </div>
              <h1 className="text-5xl md:text-7xl font-bold text-brand-dark tracking-tighter leading-tight">
                {format(service, 'title')}
              </h1>
              <p className="text-xl text-brand-muted leading-relaxed max-w-xl">
                {format(service, 'longDescription') || format(service, 'description')}
              </p>
            </div>
          </div>
          <div className="rounded-[40px] overflow-hidden aspect-[4/3] shadow-2xl">
            <img src={`https://picsum.photos/seed/${service.id}/1200/900`} className="w-full h-full object-cover" alt={format(service, 'title')} />
          </div>
        </div>

        {/* Benefits & Process */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-20">
          <div className="lg:col-span-5 space-y-12">
            <h3 className="text-3xl font-bold text-brand-dark tracking-tight">{t('Key Benefits', 'მთავარი უპირატესობები')}</h3>
            <div className="space-y-6">
              {(format(service, 'benefits') as string[] || []).map((benefit, idx) => (
                <div key={idx} className="flex items-start gap-4">
                  <CheckCircle2 className="w-6 h-6 text-brand-primary flex-shrink-0 mt-1" />
                  <p className="text-lg text-brand-muted">{benefit}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-12">
            <h3 className="text-3xl font-bold text-brand-dark tracking-tight">{t('The Process', 'პროცესი')}</h3>
            <div className="space-y-4">
              {(service.process || []).map((step: any, i: number) => (
                <div key={i} className="bg-brand-bg p-8 rounded-3xl border border-black/5 flex gap-8 items-start">
                  <span className="text-4xl font-black text-brand-primary/20">0{i + 1}</span>
                  <div className="space-y-2">
                    <h4 className="text-xl font-bold text-brand-dark">{format(step, 'title')}</h4>
                    <p className="text-brand-muted leading-relaxed">{format(step, 'desc')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Booking Section */}
        <div className="bg-brand-dark rounded-[60px] p-12 md:p-24 text-white grid grid-cols-1 lg:grid-cols-2 gap-16 items-center overflow-hidden relative">
          <div className="space-y-8 relative z-10">
            <h2 className="text-4xl md:text-6xl font-bold tracking-tighter leading-tight">
              {t('Ready to restore your smile?', 'მზად ხართ ღიმილის აღსადგენად?')}
            </h2>
            <p className="text-xl text-white/60">
              {t(`Book your consultation for ${format(service, 'title')} today and take the first step towards optimal oral health.`, `დაჯავშნეთ კონსულტაცია ${format(service, 'title')}-ზე დღესვე და გადადგით პირველი ნაბიჯი პირის ღრუს ოპტიმალური ჯანმრთელობისკენ.`)}
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="bg-white/10 px-6 py-3 rounded-full text-sm font-medium backdrop-blur-md">{t('Expert Care', 'ექსპერტული მოვლა')}</div>
              <div className="bg-white/10 px-6 py-3 rounded-full text-sm font-medium backdrop-blur-md">{t('Modern Tech', 'თანამედროვე ტექნოლოგია')}</div>
              <div className="bg-white/10 px-6 py-3 rounded-full text-sm font-medium backdrop-blur-md">{t('Comfort First', 'კომფორტი უპირველეს ყოვლისა')}</div>
            </div>
          </div>
          <div className="relative z-10">
            <BookingForm />
          </div>
          
          {/* Decoration */}
          <img src="https://framerusercontent.com/images/4sNtc21zODwkpJNo4Zv7VEqXcnk.svg" className="absolute -bottom-20 -left-20 w-96 h-96 opacity-5 pointer-events-none" alt="" />
        </div>
      </div>
    </main>
  );
}
