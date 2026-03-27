import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

interface ServiceCardProps {
  title: string;
  description: string;
  icon: string;
  href: string;
}

export default function ServiceCard({ title, description, icon, href }: ServiceCardProps) {
  const { t } = useLanguage();
  
  return (
    <Link to={href} className="group">
      <motion.div
        whileHover={{ y: -5 }}
        className="bg-white p-8 rounded-3xl h-full flex flex-col justify-between border border-black/5 hover:shadow-xl transition-all duration-300"
      >
        <div className="space-y-6">
          <div className="w-16 h-16 bg-brand-bg rounded-xl p-4">
            <img src={icon} alt={title} className="w-full h-full object-contain" />
          </div>
          <div className="space-y-3">
            <h3 className="text-2xl font-bold tracking-tight text-brand-dark">{title}</h3>
            <p className="text-brand-muted leading-relaxed">{description}</p>
          </div>
        </div>
        <div className="mt-8">
          <button className="flex items-center gap-2 text-brand-primary font-semibold group-hover:gap-4 transition-all">
            {t('Learn More', 'გაიგეთ მეტი')} <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    </Link>
  );
}
