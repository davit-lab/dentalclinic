import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase } from 'lucide-react';
import { useVacancies } from '@/src/hooks/useCollections';
import { usePageContent } from '@/src/hooks/usePageContent';
import { useLanguage } from '@/src/context/LanguageContext';

export default function Careers() {
  const { vacancies } = useVacancies();
  const { content: pageContent } = usePageContent('careers');
  const { t, format } = useLanguage();
  const displayJobs = vacancies.length > 0 ? vacancies : []; // Strictly use DB if available, or empty if user wants only DB

  return (
    <main className="pt-32 pb-24 px-6">
      <div className="max-w-7xl mx-auto space-y-20">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-brand-primary font-bold uppercase tracking-widest text-sm"
          >
            {t('Careers', 'კარიერა')}
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-bold text-brand-dark tracking-tighter"
          >
            {format(pageContent, 'title') || t('Join our growing team.', 'შემოუერთდით ჩვენს მზარდ გუნდს.')}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-brand-muted leading-relaxed"
          >
            {format(pageContent, 'subtitle') || t("We're always looking for passionate individuals who want to make a difference in patient care. Explore our open positions below.", "ჩვენ ყოველთვის ვეძებთ ენთუზიასტებს, რომლებსაც სურთ წვლილი შეიტანონ პაციენტების მოვლაში. გაეცანით ჩვენს ვაკანსიებს ქვემოთ.")}
          </motion.p>
        </div>

        <div className="space-y-4">
          {displayJobs.map((job, i) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
            >
              <Link
                to={`/careers/${job.id}`}
                className="group bg-white p-8 rounded-3xl border border-black/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 hover:shadow-xl transition-all"
              >
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 bg-brand-bg rounded-2xl flex items-center justify-center group-hover:bg-brand-primary transition-colors">
                    <Briefcase className="w-6 h-6 text-brand-primary group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-brand-dark">{format(job, 'title')}</h3>
                    <div className="flex gap-4 text-sm text-brand-muted">
                      <span>{format(job, 'type')}</span>
                      <span>•</span>
                      <span>{format(job, 'location')}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-brand-bg text-brand-primary px-6 py-3 rounded-full font-bold group-hover:bg-brand-primary group-hover:text-white transition-all flex items-center gap-2">
                  {t('Apply Now', 'მიმართეთ ახლავე')} <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

      {/* Dynamic Sections from Admin */}
      {pageContent?.sections?.map((section: any, idx: number) => (
        <div key={section.id} className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center rounded-[40px] p-12 md:p-20 text-white ${idx % 2 === 0 ? 'bg-brand-dark' : 'bg-brand-primary'}`}>
          <div className={idx % 2 === 1 ? 'lg:order-2' : ''}>
            <h2 className="text-4xl font-bold tracking-tighter mb-8">{format(section, 'title')}</h2>
            <p className="text-lg text-white/80 leading-relaxed">{format(section, 'content')}</p>
          </div>
          {section.image && (
            <div className={`rounded-3xl overflow-hidden aspect-square ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
              <img src={section.image} className="w-full h-full object-cover" alt={format(section, 'title')} referrerPolicy="no-referrer" />
            </div>
          )}
        </div>
      ))}

      {/* Culture Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center bg-brand-dark rounded-[40px] p-12 md:p-20 text-white">
          <div className="space-y-8">
            <h2 className="text-4xl font-bold tracking-tighter">{t('Why work with us?', 'რატომ უნდა იმუშაოთ ჩვენთან?')}</h2>
            <div className="space-y-6">
              {[
                t('Competitive salary and benefits packages.', 'კონკურენტუნარიანი ხელფასი და ბენეფიტების პაკეტი.'),
                t('Opportunities for professional growth and training.', 'პროფესიული ზრდისა და ტრენინგის შესაძლებლობები.'),
                t('A supportive and collaborative work environment.', 'მხარდამჭერი და კოლაბორაციული სამუშაო გარემო.'),
                t('State-of-the-art facilities and equipment.', 'უახლესი აპარატურა და აღჭურვილობა.'),
              ].map((benefit) => (
                <div key={benefit} className="flex items-start gap-4">
                  <div className="w-6 h-6 bg-brand-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-lg text-white/80">{benefit}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl overflow-hidden aspect-square">
            <img src="https://picsum.photos/seed/team/800/800" className="w-full h-full object-cover" alt="Team Culture" />
          </div>
        </div>
      </div>
    </main>
  );
}

const Check = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
  </svg>
);
