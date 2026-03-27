import { motion } from 'motion/react';
import ServiceCard from '@/src/components/ServiceCard';
import { useServices } from '@/src/hooks/useCollections';
import { useLanguage } from '@/src/context/LanguageContext';

export default function Services() {
  const { services, loading } = useServices();
  const { t, format } = useLanguage();
  const displayServices = services; // Strictly use DB

  if (loading) return null;

  return (
    <main className="pt-32 pb-24 px-6">
      <div className="max-w-7xl mx-auto space-y-20">
        <div className="space-y-6 max-w-3xl">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-brand-primary font-bold uppercase tracking-widest text-sm"
          >
            {t('Our Services', 'ჩვენი სერვისები')}
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-bold text-brand-dark tracking-tighter"
          >
            {t('Comprehensive care for every smile.', 'ყოვლისმომცველი ზრუნვა ყველა ღიმილისთვის.')}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-brand-muted leading-relaxed"
          >
            {t('We offer a wide range of dental services designed to meet the unique needs of every patient, from routine check-ups to advanced restorative procedures.', 'ჩვენ გთავაზობთ სტომატოლოგიური მომსახურების ფართო სპექტრს, რომელიც შექმნილია თითოეული პაციენტის უნიკალური საჭიროებების დასაკმაყოფილებლად, რუტინული შემოწმებიდან მოწინავე აღდგენით პროცედურებამდე.')}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayServices.map((service, i) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              viewport={{ once: true }}
            >
              <div key={service.id}>
                <ServiceCard
                  title={format(service, 'title')}
                  description={format(service, 'description')}
                  icon={service.icon}
                  href={`/services/${service.id}`}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </main>
  );
}
