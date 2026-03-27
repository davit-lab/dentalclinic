import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Award, Users, Heart, ShieldCheck, ArrowRight } from 'lucide-react';

const STATS = [
  { label: 'Happy Patients', value: '15k+' },
  { label: 'Years Experience', value: '25+' },
  { label: 'Expert Dentists', value: '12' },
  { label: 'Awards Won', value: '08' },
];

const VALUES = [
  {
    title: 'Patient-First Approach',
    desc: 'Your comfort and well-being are our top priorities. We listen, care, and tailor every treatment to your unique needs.',
    icon: <Heart className="w-6 h-6" />,
  },
  {
    title: 'Advanced Technology',
    desc: 'We invest in the latest dental innovations to ensure more precise, faster, and pain-free procedures for our patients.',
    icon: <Award className="w-6 h-6" />,
  },
  {
    title: 'Safety & Hygiene',
    desc: 'We maintain the highest standards of sterilization and clinical safety, exceeding industry guidelines for your peace of mind.',
    icon: <ShieldCheck className="w-6 h-6" />,
  },
];

import { useSiteInfo } from '@/src/hooks/useSiteInfo';
import { usePageContent } from '@/src/hooks/usePageContent';
import { useLanguage } from '@/src/context/LanguageContext';

export default function About() {
  const { siteInfo } = useSiteInfo();
  const { content: pageContent } = usePageContent('about');
  const { t, format } = useLanguage();

  const STATS = [
    { label: t('Happy Patients', 'კმაყოფილი პაციენტები'), value: '15k+' },
    { label: t('Years Experience', 'წლიანი გამოცდილება'), value: '25+' },
    { label: t('Expert Dentists', 'ექსპერტი სტომატოლოგები'), value: '12' },
    { label: t('Awards Won', 'მოპოვებული ჯილდოები'), value: '08' },
  ];

  const VALUES = [
    {
      title: t('Patient-First Approach', 'პაციენტზე ორიენტირებული მიდგომა'),
      desc: t('Your comfort and well-being are our top priorities. We listen, care, and tailor every treatment to your unique needs.', 'თქვენი კომფორტი და კეთილდღეობა ჩვენი მთავარი პრიორიტეტია. ჩვენ ვუსმენთ, ვზრუნავთ და ვარგებთ თითოეულ მკურნალობას თქვენს უნიკალურ საჭიროებებს.'),
      icon: <Heart className="w-6 h-6" />,
    },
    {
      title: t('Advanced Technology', 'თანამედროვე ტექნოლოგიები'),
      desc: t('We invest in the latest dental innovations to ensure more precise, faster, and pain-free procedures for our patients.', 'ჩვენ ინვესტიციას ვახორციელებთ სტომატოლოგიურ ინოვაციებში, რათა უზრუნველვყოთ უფრო ზუსტი, სწრაფი და უმტკივნეულო პროცედურები ჩვენი პაციენტებისთვის.'),
      icon: <Award className="w-6 h-6" />,
    },
    {
      title: t('Safety & Hygiene', 'უსაფრთხოება და ჰიგიენა'),
      desc: t('We maintain the highest standards of sterilization and clinical safety, exceeding industry guidelines for your peace of mind.', 'ჩვენ ვიცავთ სტერილიზაციისა და კლინიკური უსაფრთხოების უმაღლეს სტანდარტებს, რაც აღემატება ინდუსტრიის გაიდლაინებს თქვენი სიმშვიდისთვის.'),
      icon: <ShieldCheck className="w-6 h-6" />,
    },
  ];

  return (
    <main className="overflow-hidden">
      {/* Editorial Hero Section */}
      <section className="relative pt-40 pb-24 px-6 bg-brand-dark text-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-8">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
              >
                <span className="text-brand-primary font-bold uppercase tracking-[0.2em] text-sm mb-4 block">
                  {t('Our Story', 'ჩვენი ისტორია')}
                </span>
                <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.85] uppercase italic">
                  {format(pageContent, 'title') || t('Crafting Perfect Smiles.', 'ვქმნით იდეალურ ღიმილს.')}
                </h1>
              </motion.div>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-xl text-white/60 leading-relaxed max-w-xl"
              >
                {format(pageContent, 'subtitle') || format(siteInfo, 'aboutText')}
              </motion.p>
            </div>
            <div className="lg:col-span-5 relative">
              <motion.div
                initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="rounded-[60px] overflow-hidden aspect-[3/4] border-8 border-white/5"
              >
                <img
                  src={format(pageContent, 'heroImage') || format(siteInfo, 'heroImage') || "https://picsum.photos/seed/dentist-hero/800/1200"}
                  className="w-full h-full object-cover"
                  alt="Chief Dentist"
                />
              </motion.div>
              {/* Floating Badge */}
              <motion.div
                animate={{ y: [0, -20, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-10 -left-10 bg-brand-primary p-8 rounded-full w-40 h-40 flex items-center justify-center text-center shadow-2xl"
              >
                <span className="text-sm font-bold leading-tight uppercase tracking-wider">
                  {t('25 Years of Excellence', '25 წლიანი გამოცდილება')}
                </span>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Sections from Admin */}
      {pageContent?.sections?.map((section: any, idx: number) => (
        <section key={section.id} className={`py-32 px-6 ${idx % 2 === 1 ? 'bg-brand-bg' : 'bg-white'}`}>
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className={idx % 2 === 0 ? 'order-2 lg:order-1' : 'order-1'}>
              {section.image && (
                <div className="relative rounded-[40px] overflow-hidden aspect-square shadow-2xl">
                  <img src={section.image} className="w-full h-full object-cover" alt={format(section, 'title')} referrerPolicy="no-referrer" />
                </div>
              )}
            </div>
            <div className={idx % 2 === 0 ? 'order-1 lg:order-2 space-y-8' : 'order-2 space-y-8'}>
              <h2 className="text-4xl md:text-5xl font-bold text-brand-dark tracking-tighter leading-tight">
                {format(section, 'title')}
              </h2>
              <p className="text-lg text-brand-muted leading-relaxed">
                {format(section, 'content')}
              </p>
            </div>
          </div>
        </section>
      ))}

      {/* Stats Section - Clean Utility */}
      <section className="py-20 px-6 bg-white border-b border-black/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="text-center space-y-2"
              >
                <h2 className="text-5xl md:text-6xl font-light text-brand-dark tracking-tighter">
                  {stat.value}
                </h2>
                <p className="text-brand-muted font-medium uppercase tracking-widest text-xs">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Split Layout - Mission & Vision */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className="order-2 lg:order-1">
              <div className="relative rounded-[40px] overflow-hidden aspect-square shadow-2xl">
                <img
                  src="https://picsum.photos/seed/clinic-vision/1000/1000"
                  className="w-full h-full object-cover"
                  alt="Modern Clinic"
                />
                <div className="absolute inset-0 bg-brand-primary/10 mix-blend-multiply" />
              </div>
            </div>
            <div className="order-1 lg:order-2 space-y-12">
              <div className="space-y-6">
                <h2 className="text-4xl md:text-5xl font-bold text-brand-dark tracking-tighter leading-tight">
                  {t('Our mission is to redefine the dental experience.', 'ჩვენი მისიაა სტომატოლოგიური გამოცდილების ხელახალი განსაზღვრა.')}
                </h2>
                <p className="text-lg text-brand-muted leading-relaxed">
                  {t("We believe that a visit to the dentist shouldn't be something to fear. By combining a spa-like atmosphere with world-class medical expertise, we've created a space where patients feel relaxed, heard, and cared for.", "ჩვენ გვჯერა, რომ სტომატოლოგთან ვიზიტი არ უნდა იყოს შიშის მომგვრელი. სპა-ს მსგავსი ატმოსფეროსა და მსოფლიო დონის სამედიცინო ექსპერტიზის შერწყმით, ჩვენ შევქმენით სივრცე, სადაც პაციენტები თავს მშვიდად, მოსმენილად და დაცულად გრძნობენ.")}
                </p>
              </div>
              
              <div className="space-y-8">
                {VALUES.map((value, i) => (
                  <motion.div
                    key={value.title}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    viewport={{ once: true }}
                    className="flex gap-6 group"
                  >
                    <div className="w-14 h-14 bg-brand-bg rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-brand-primary group-hover:text-white transition-all duration-300">
                      {value.icon}
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-xl font-bold text-brand-dark">{value.title}</h4>
                      <p className="text-brand-muted leading-relaxed">{value.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Atmospheric Gallery Section */}
      <section className="py-32 px-6 bg-brand-bg relative overflow-hidden">
        <div className="max-w-7xl mx-auto space-y-16 relative z-10">
          <div className="text-center max-w-2xl mx-auto space-y-6">
            <h2 className="text-4xl md:text-6xl font-bold text-brand-dark tracking-tighter">
              {t('A space designed for your comfort.', 'სივრცე შექმნილი თქვენი კომფორტისთვის.')}
            </h2>
            <p className="text-brand-muted text-lg">
              {t('Every detail of our clinic, from the lighting to the ergonomic chairs, has been chosen to enhance your relaxation.', 'ჩვენი კლინიკის ყველა დეტალი, განათებიდან ერგონომიულ სკამებამდე, შერჩეულია თქვენი რელაქსაციის გასაუმჯობესებლად.')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 h-[500px] rounded-[40px] overflow-hidden shadow-xl">
              <img src="https://picsum.photos/seed/interior1/1200/800" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" alt="Clinic Interior" />
            </div>
            <div className="h-[500px] rounded-[40px] overflow-hidden shadow-xl">
              <img src="https://picsum.photos/seed/interior2/600/800" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" alt="Treatment Room" />
            </div>
          </div>
        </div>
        
        {/* Background Decoration */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-brand-primary/5 to-transparent pointer-events-none" />
      </section>

      {/* Bold CTA Section */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-brand-primary rounded-[60px] p-12 md:p-24 text-center text-white space-y-10 relative overflow-hidden">
            <div className="relative z-10 space-y-6">
              <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase leading-[0.9]">
                {t('Join our family today.', 'შემოუერთდით ჩვენს ოჯახს დღესვე.')}
              </h2>
              <p className="text-xl text-white/80 max-w-xl mx-auto">
                {t('Experience the perfect blend of care, comfort, and clinical excellence. Your journey to a better smile starts here.', 'გამოსცადეთ ზრუნვის, კომფორტისა და კლინიკური ბრწყინვალების სრულყოფილი ნაზავი. თქვენი მოგზაურობა უკეთესი ღიმილისკენ აქ იწყება.')}
              </p>
              <div className="pt-6">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-3 bg-white text-brand-primary px-10 py-5 rounded-full text-lg font-bold hover:scale-105 transition-all shadow-2xl"
                >
                  {t('Book Appointment', 'ვიზიტის დაჯავშნა')} <ArrowRight className="w-6 h-6" />
                </Link>
              </div>
            </div>
            
            {/* Decorative Elements */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
              <img src="https://framerusercontent.com/images/4sNtc21zODwkpJNo4Zv7VEqXcnk.svg" className="absolute -top-20 -left-20 w-96 h-96" alt="" />
              <img src="https://framerusercontent.com/images/4sNtc21zODwkpJNo4Zv7VEqXcnk.svg" className="absolute -bottom-20 -right-20 w-96 h-96 rotate-180" alt="" />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
