import { motion } from 'motion/react';
import TeamCard from '@/src/components/TeamCard';
import { useTeam } from '@/src/hooks/useCollections';
import { useLanguage } from '@/src/context/LanguageContext';

export default function Dentists() {
  const { team, loading } = useTeam();
  const { t, format } = useLanguage();
  const getDept = (m: any) => format(m, 'department') || t('General', 'ზოგადი');
  const departments = Array.from(new Set(team.map(getDept)));

  if (loading) return null;

  return (
    <main className="pt-32 pb-24 px-6">
      <div className="max-w-7xl mx-auto space-y-24">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-brand-primary font-bold uppercase tracking-widest text-sm"
          >
            {t('Our Team', 'ჩვენი გუნდი')}
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-bold text-brand-dark tracking-tighter"
          >
            {t('Meet the experts.', 'გაიცანით ექსპერტები.')}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-brand-muted leading-relaxed"
          >
            {t('Our team of highly skilled professionals is dedicated to providing you with the best possible dental care in a friendly and welcoming environment.', 'ჩვენი მაღალკვალიფიციური პროფესიონალების გუნდი მზად არის მოგაწოდოთ საუკეთესო სტომატოლოგიური მომსახურება მეგობრულ და სტუმართმოყვარე გარემოში.')}
          </motion.p>
        </div>

        {departments.map((dept, deptIdx) => (
          <div key={dept} className="space-y-12">
            <div className="flex items-center gap-6">
              <h2 className="text-3xl font-bold text-brand-dark tracking-tight">{dept}</h2>
              <div className="h-px flex-1 bg-black/5" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
              {team.filter(m => getDept(m) === dept).map((member, i) => (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                >
                  <TeamCard
                    name={format(member, 'name')}
                    role={format(member, 'role')}
                    image={member.image}
                    href={`/dentists/${member.id}`}
                  />
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
