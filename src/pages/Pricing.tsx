import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import { usePricingPlans } from '../hooks/useCollections';
import { useLanguage } from '../context/LanguageContext';

export default function Pricing() {
  const { content: pageContent } = usePageContent('pricing');
  const { plans, loading } = usePricingPlans();
  const { t, format } = useLanguage();
  
  const displayPlans = plans; // Strictly use DB

  if (loading) return null;

  return (
    <main className="pt-32 pb-24 px-6 bg-brand-bg">
      <div className="max-w-7xl mx-auto space-y-20">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-brand-primary font-bold uppercase tracking-widest text-sm"
          >
            {t('Pricing Plans', 'საფასო გეგმები')}
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-bold text-brand-dark tracking-tighter"
          >
            {format(pageContent, 'title') || t('Transparent pricing for everyone.', 'გამჭვირვალე ფასები ყველასთვის.')}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-brand-muted leading-relaxed"
          >
            {format(pageContent, 'subtitle') || t('We believe in clear, upfront pricing. Choose a plan that fits your needs or contact us for a custom quote.', 'ჩვენ გვჯერა მკაფიო ფასების. აირჩიეთ გეგმა, რომელიც შეესაბამება თქვენს საჭიროებებს ან დაგვიკავშირდით ინდივიდუალური შეთავაზებისთვის.')}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {displayPlans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className={`relative bg-white p-10 rounded-[40px] border border-black/5 flex flex-col justify-between space-y-8 ${
                plan.popular ? 'ring-2 ring-brand-primary shadow-2xl scale-105 z-10' : ''
              }`}
            >
              {plan.popular && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-brand-primary text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                  {t('Most Popular', 'ყველაზე პოპულარული')}
                </span>
              )}
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-brand-dark">{format(plan, 'name')}</h3>
                  <p className="text-brand-muted">{format(plan, 'description')}</p>
                </div>
                
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-black text-brand-dark">${plan.price}</span>
                  <span className="text-brand-muted">/{t('year', 'წელი')}</span>
                </div>
                
                <ul className="space-y-4">
                  {(format(plan, 'features') as string[] || []).map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-brand-dark">
                      <div className="w-5 h-5 bg-brand-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-brand-primary" />
                      </div>
                      <span className="text-sm font-medium">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to="/contact"
                className={`w-full text-center py-4 rounded-2xl font-bold transition-all ${
                  plan.popular
                    ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20 hover:scale-105'
                    : 'bg-brand-bg text-brand-dark hover:bg-brand-primary hover:text-white'
                }`}
              >
                {format(plan, 'cta') || t('Get Started', 'დაწყება')}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </main>
  );
}
