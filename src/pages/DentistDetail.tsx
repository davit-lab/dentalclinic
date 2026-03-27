import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useTeam } from '@/src/hooks/useCollections';
import { ArrowLeft, Mail, Phone, Calendar, Award, GraduationCap, Briefcase } from 'lucide-react';
import BookingForm from '@/src/components/BookingForm';
import { useLanguage } from '@/src/context/LanguageContext';

export default function DentistDetail() {
  const { id } = useParams();
  const { team, loading } = useTeam();
  const { t, format } = useLanguage();
  const dentist = team.find((t) => t.id === id);

  if (loading) return null;

  if (!dentist) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-6">
          <h1 className="text-4xl font-bold text-brand-dark">{t('Dentist Not Found', 'სტომატოლოგი ვერ მოიძებნა')}</h1>
          <Link to="/dentists" className="text-brand-primary font-bold flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" /> {t('Back to Team', 'გუნდში დაბრუნება')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="pt-32 pb-24 px-6">
      <div className="max-w-7xl mx-auto space-y-24">
        {/* Profile Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          <div className="lg:col-span-5 space-y-8">
            <Link to="/dentists" className="inline-flex items-center gap-2 text-brand-primary font-bold uppercase tracking-widest text-xs hover:gap-3 transition-all">
              <ArrowLeft className="w-4 h-4" /> {t('Back to Team', 'გუნდში დაბრუნება')}
            </Link>
            <div className="rounded-[40px] overflow-hidden aspect-[4/5] shadow-2xl border-8 border-white">
              <img src={dentist.image} className="w-full h-full object-cover" alt={format(dentist, 'name')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <a 
                href={dentist.email ? `mailto:${dentist.email}` : '#'} 
                className={`bg-brand-bg p-6 rounded-3xl border border-black/5 flex flex-col items-center gap-3 hover:bg-brand-primary hover:text-white transition-all group ${!dentist.email && 'opacity-50 cursor-not-allowed'}`}
                onClick={(e) => !dentist.email && e.preventDefault()}
              >
                <Mail className="w-6 h-6 text-brand-primary group-hover:text-white" />
                <span className="text-sm font-bold">{t('Email', 'ელ-ფოსტა')}</span>
              </a>
              <a 
                href={dentist.phone ? `tel:${dentist.phone}` : '#'} 
                className={`bg-brand-bg p-6 rounded-3xl border border-black/5 flex flex-col items-center gap-3 hover:bg-brand-primary hover:text-white transition-all group ${!dentist.phone && 'opacity-50 cursor-not-allowed'}`}
                onClick={(e) => !dentist.phone && e.preventDefault()}
              >
                <Phone className="w-6 h-6 text-brand-primary group-hover:text-white" />
                <span className="text-sm font-bold">{t('Call', 'დარეკვა')}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-12 pt-12">
            <div className="space-y-4">
              <span className="text-brand-primary font-bold uppercase tracking-widest text-sm">{format(dentist, 'role')}</span>
              <h1 className="text-5xl md:text-7xl font-bold text-brand-dark tracking-tighter leading-tight">
                {format(dentist, 'name')}
              </h1>
              <p className="text-xl text-brand-muted leading-relaxed">
                {format(dentist, 'bio')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <div className="flex items-center gap-3 text-brand-dark">
                  <Award className="w-6 h-6 text-brand-primary" />
                  <h3 className="text-xl font-bold">{t('Specialties', 'სპეციალობები')}</h3>
                </div>
                <ul className="space-y-3">
                  {(format(dentist, 'specialties') as string[] || []).map((s, idx) => (
                    <li key={idx} className="text-brand-muted flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-brand-primary rounded-full" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3 text-brand-dark">
                  <GraduationCap className="w-6 h-6 text-brand-primary" />
                  <h3 className="text-xl font-bold">{t('Education', 'განათლება')}</h3>
                </div>
                <p className="text-brand-muted leading-relaxed">
                  {format(dentist, 'education')}
                </p>
              </div>
            </div>

            <div className="p-10 bg-brand-bg rounded-[40px] border border-black/5 space-y-6">
              <div className="flex items-center gap-3 text-brand-dark">
                <Calendar className="w-6 h-6 text-brand-primary" />
                <h3 className="text-xl font-bold">{t('Availability', 'ხელმისაწვდომობა')}</h3>
              </div>
              <div className="grid grid-cols-2 gap-y-4">
                <div className="text-brand-muted">{t('Mon - Fri', 'ორშ - პარ')}</div>
                <div className="text-brand-dark font-bold text-right">08:00 AM - 05:00 PM</div>
                <div className="text-brand-muted">{t('Saturday', 'შაბათი')}</div>
                <div className="text-brand-dark font-bold text-right">09:00 AM - 02:00 PM</div>
                <div className="text-brand-muted">{t('Sunday', 'კვირა')}</div>
                <div className="text-brand-primary font-bold text-right">{t('Emergency Only', 'მხოლოდ გადაუდებელი')}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-bold text-brand-dark tracking-tighter">{t(`Book an appointment with ${format(dentist, 'name')}`, `დაჯავშნეთ ვიზიტი ${format(dentist, 'name')}-თან`)}</h2>
            <p className="text-brand-muted">{t("Select a time that works for you and we'll confirm your visit.", "აირჩიეთ თქვენთვის სასურველი დრო და ჩვენ დაგიდასტურებთ ვიზიტს.")}</p>
          </div>
          <BookingForm />
        </div>
      </div>
    </main>
  );
}
