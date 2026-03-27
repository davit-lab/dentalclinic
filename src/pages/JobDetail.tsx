import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useVacancies } from '@/src/hooks/useCollections';
import { ArrowLeft, Briefcase, MapPin, Clock, CheckCircle2, Send } from 'lucide-react';
import React, { useState } from 'react';
import { useLanguage } from '@/src/context/LanguageContext';

export default function JobDetail() {
  const { id } = useParams();
  const { vacancies, loading } = useVacancies();
  const { t, format } = useLanguage();
  const job = vacancies.find((j) => j.id === id);
  const [submitted, setSubmitted] = useState(false);

  if (loading) return null;

  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-6">
          <h1 className="text-4xl font-bold text-brand-dark">{t('Position Not Found', 'ვაკანსია ვერ მოიძებნა')}</h1>
          <Link to="/careers" className="text-brand-primary font-bold flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" /> {t('Back to Careers', 'ვაკანსიებში დაბრუნება')}
          </Link>
        </div>
      </div>
    );
  }

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="pt-32 pb-24 px-6">
      <div className="max-w-7xl mx-auto space-y-20">
        {/* Job Header */}
        <div className="space-y-8">
          <Link to="/careers" className="inline-flex items-center gap-2 text-brand-primary font-bold uppercase tracking-widest text-xs hover:gap-3 transition-all">
            <ArrowLeft className="w-4 h-4" /> {t('Back to Careers', 'ვაკანსიებში დაბრუნება')}
          </Link>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
            <div className="space-y-6">
              <h1 className="text-5xl md:text-7xl font-bold text-brand-dark tracking-tighter leading-tight">
                {format(job, 'title')}
              </h1>
              <div className="flex flex-wrap gap-6 text-lg text-brand-muted">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-brand-primary" />
                  <span>{format(job, 'type')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-brand-primary" />
                  <span>{format(job, 'location')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-brand-primary" />
                  <span>{t('Posted 2 days ago', 'გამოქვეყნდა 2 დღის წინ')}</span>
                </div>
              </div>
            </div>
            <a href="#apply" className="bg-brand-primary text-white px-10 py-5 rounded-full text-lg font-bold hover:scale-105 transition-all shadow-xl shadow-brand-primary/20">
              {t('Apply for this Position', 'ამ პოზიციაზე განაცხადის გაკეთება')}
            </a>
          </div>
        </div>

        {/* Job Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-20">
          <div className="lg:col-span-8 space-y-16">
            <div className="space-y-6">
              <h3 className="text-3xl font-bold text-brand-dark tracking-tight">{t('About the Role', 'პოზიციის შესახებ')}</h3>
              <p className="text-xl text-brand-muted leading-relaxed">
                {format(job, 'description')}
              </p>
            </div>

            <div className="space-y-8">
              <h3 className="text-3xl font-bold text-brand-dark tracking-tight">{t('Responsibilities', 'მოვალეობები')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(format(job, 'responsibilities') as string[] || []).map((item: string, idx: number) => (
                  <div key={idx} className="flex items-start gap-4 p-6 bg-brand-bg rounded-3xl border border-black/5">
                    <CheckCircle2 className="w-6 h-6 text-brand-primary flex-shrink-0 mt-1" />
                    <p className="text-brand-dark font-medium">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-8">
              <h3 className="text-3xl font-bold text-brand-dark tracking-tight">{t('Requirements', 'მოთხოვნები')}</h3>
              <ul className="space-y-4">
                {(format(job, 'requirements') as string[] || []).map((item: string, idx: number) => (
                  <li key={idx} className="flex items-center gap-4 text-lg text-brand-muted">
                    <div className="w-2 h-2 bg-brand-primary rounded-full flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Application Form */}
          <div id="apply" className="lg:col-span-4 lg:sticky lg:top-32">
            <div className="bg-white p-10 rounded-[40px] border border-black/5 shadow-2xl space-y-8">
              {submitted ? (
                <div className="text-center py-12 space-y-6">
                  <div className="w-20 h-20 bg-brand-primary/10 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-10 h-10 text-brand-primary" />
                  </div>
                  <h3 className="text-2xl font-bold text-brand-dark">{t('Application Sent!', 'განაცხადი გაგზავნილია!')}</h3>
                  <p className="text-brand-muted">{t('Thank you for your interest. Our team will review your application and get back to you soon.', 'გმადლობთ დაინტერესებისთვის. ჩვენი გუნდი განიხილავს თქვენს განაცხადს და მალე დაგიკავშირდებათ.')}</p>
                  <button onClick={() => setSubmitted(false)} className="text-brand-primary font-bold">{t('Send another application', 'კიდევ ერთი განაცხადის გაგზავნა')}</button>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-brand-dark">{t('Apply Now', 'გააკეთეთ განაცხადი')}</h3>
                    <p className="text-brand-muted">{t('Fill out the form below to apply.', 'შეავსეთ ქვემოთ მოცემული ფორმა განაცხადის გასაკეთებლად.')}</p>
                  </div>
                  <form onSubmit={handleApply} className="space-y-4">
                    <input type="text" placeholder={t('Full Name', 'სრული სახელი')} required className="w-full bg-brand-bg border border-brand-muted/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all" />
                    <input type="email" placeholder={t('Email Address', 'ელ-ფოსტა')} required className="w-full bg-brand-bg border border-brand-muted/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all" />
                    <input type="tel" placeholder={t('Phone Number', 'ტელეფონის ნომერი')} required className="w-full bg-brand-bg border border-brand-muted/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all" />
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2 uppercase tracking-widest">{t('Resume / CV', 'რეზიუმე / CV')}</label>
                      <input type="file" required className="w-full bg-brand-bg border border-dashed border-brand-muted/30 rounded-2xl px-6 py-8 text-sm text-brand-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-brand-primary file:text-white hover:file:bg-brand-dark cursor-pointer" />
                    </div>
                    <textarea placeholder={t('Cover Letter (Optional)', 'სამოტივაციო წერილი (არასავალდებულო)')} rows={4} className="w-full bg-brand-bg border border-brand-muted/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all resize-none"></textarea>
                    <button type="submit" className="w-full bg-brand-primary text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-brand-dark transition-all shadow-lg shadow-brand-primary/20">
                      {t('Submit Application', 'განაცხადის გაგზავნა')} <Send className="w-5 h-5" />
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
