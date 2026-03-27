import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import ServiceCard from '@/src/components/ServiceCard';
import TeamCard from '@/src/components/TeamCard';
import TestimonialCard from '@/src/components/TestimonialCard';
import BookingForm from '@/src/components/BookingForm';
import { SERVICES as staticServices, TEAM as staticTeam } from '@/src/data/siteData';
import { useSiteInfo } from '@/src/hooks/useSiteInfo';
import { useServices, useTeam } from '@/src/hooks/useCollections';
import { usePageContent } from '@/src/hooks/usePageContent';
import { useLanguage } from '@/src/context/LanguageContext';

const TESTIMONIALS = [
  {
    quote: '“Wonderful Experience!”',
    quoteKa: '“საოცარი გამოცდილება!”',
    author: 'Lisa Miles',
    role: 'Orthodontic Service',
    roleKa: 'ორთოდონტიული მომსახურება',
    image: 'https://framerusercontent.com/images/BobOk65j6uDzBORMNee0gKRWGk.jpg',
  },
  {
    quote: '“Highly Recommended!”',
    quoteKa: '“ძალიან გირჩევთ!”',
    author: 'Daniel Dalen',
    role: 'Orthodontic Service',
    roleKa: 'ორთოდონტიული მომსახურება',
    image: 'https://framerusercontent.com/images/cPnLmzkyXcZEojXUlOLK54T0yw.jpg',
  },
  {
    quote: '“Amazing Experience!”',
    quoteKa: '“საუკეთესო გამოცდილება!”',
    author: 'Anna Frost',
    role: 'Orthodontic Service',
    roleKa: 'ორთოდონტიული მომსახურება',
    image: 'https://framerusercontent.com/images/G45vgYrNZfse4JlMfG3uP8wg.jpg',
  },
];

export default function Home() {
  const { t, language, format } = useLanguage();
  const { siteInfo } = useSiteInfo();
  const { services } = useServices();
  const { team, loading: teamLoading } = useTeam();
  const { content: pageContent } = usePageContent('home');
  const displayTeam = team; // Strictly use DB
  const displayServices = services.length > 0 ? services : staticServices;

  return (
    <main className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-32 pb-20">
        <div className="absolute inset-0 z-0">
          {(format(pageContent, 'heroVideo') || format(siteInfo, 'heroVideo')) ? (
            <video
              src={format(pageContent, 'heroVideo') || format(siteInfo, 'heroVideo')}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover brightness-[0.4]"
            />
          ) : (
            <img
              src={format(pageContent, 'heroImage') || format(siteInfo, 'heroImage') || "https://picsum.photos/seed/dental-hero/1920/1080"}
              className="w-full h-full object-cover brightness-[0.4]"
              alt="Hero Background"
            />
          )}
        </div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-end">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-6xl md:text-8xl font-black text-white leading-[0.9] tracking-tighter uppercase">
                {format(pageContent, 'title') || t('Expert Dental Care for Your Perfect Smile', 'ექსპერტული სტომატოლოგიური მოვლა თქვენი იდეალური ღიმილისთვის')}.
              </h1>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="space-y-10 max-w-md"
            >
              <p className="text-xl text-white/80 leading-relaxed">
                {format(pageContent, 'subtitle') || t('We are committed to providing the highest standard of dental care using advanced techniques.', 'ჩვენ მზად ვართ შემოგთავაზოთ სტომატოლოგიური მოვლის უმაღლესი სტანდარტი თანამედროვე ტექნიკის გამოყენებით.')}
              </p>
              <Link
                to="/contact"
                className="inline-block bg-brand-bg text-brand-dark px-10 py-5 rounded-full text-lg font-bold hover:bg-brand-primary hover:text-white transition-all"
              >
                {t('Book an Appointment', 'დაჯავშნეთ ვიზიტი')}
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Dynamic Sections from Admin */}
      {pageContent?.sections?.map((section: any, idx: number) => {
        const isCenter = section.layout === 'center';
        const isRight = section.layout === 'right';
        const type = section.type || 'content';
        
        if (type === 'team') {
          return (
            <section key={section.id} className="py-24 px-6 bg-white">
              <div className="max-w-7xl mx-auto space-y-16">
                <div className="text-center space-y-4">
                  <h2 className="text-4xl md:text-6xl font-bold text-brand-dark tracking-tighter uppercase">
                    {format(section, 'title') || t('Our Team', 'ჩვენი გუნდი')}
                  </h2>
                  <p className="text-xl text-brand-muted max-w-2xl mx-auto">
                    {format(section, 'content')}
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {team.map((member) => (
                    <div key={member.id}>
                      <TeamCard
                        name={format(member, 'name')}
                        role={format(member, 'role')}
                        image={member.image}
                        href={`/dentists/${member.id}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (type === 'services') {
          return (
            <section key={section.id} className="py-24 px-6 bg-brand-bg">
              <div className="max-w-7xl mx-auto space-y-16">
                <div className="text-center space-y-4">
                  <h2 className="text-4xl md:text-6xl font-bold text-brand-dark tracking-tighter uppercase">
                    {format(section, 'title') || t('Our Services', 'ჩვენი სერვისები')}
                  </h2>
                  <p className="text-xl text-brand-muted max-w-2xl mx-auto">
                    {format(section, 'content')}
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {displayServices.map((service) => (
                    <div key={service.id}>
                      <ServiceCard
                        title={format(service, 'title')}
                        description={format(service, 'description')}
                        icon={service.icon}
                        href={`/services/${service.id}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (type === 'booking') {
          return (
            <section key={section.id} className="py-24 px-6">
              <div className="max-w-7xl mx-auto">
                <div className="bg-brand-primary rounded-[40px] p-10 md:p-20 text-center space-y-12 overflow-hidden relative">
                  <div className="max-w-2xl mx-auto space-y-6 relative z-10">
                    <h2 className="text-4xl md:text-6xl font-bold text-white tracking-tighter leading-[1.1]">
                      {format(section, 'title') || t('Book Your Visit', 'დაჯავშნეთ ვიზიტი')}
                    </h2>
                    <p className="text-white/80 text-lg">
                      {format(section, 'content')}
                    </p>
                  </div>
                  <div className="relative z-10">
                    <BookingForm />
                  </div>
                </div>
              </div>
            </section>
          );
        }
        
        return (
          <section key={section.id} className={`py-24 px-6 ${idx % 2 === 0 ? 'bg-white' : 'bg-brand-bg'}`}>
            <div className={`max-w-7xl mx-auto ${isCenter ? 'text-center' : 'grid grid-cols-1 lg:grid-cols-2 gap-20 items-center'}`}>
              <div className={`${isRight ? 'lg:order-2' : ''} ${isCenter ? 'max-w-3xl mx-auto mb-12' : ''} space-y-8`}>
                <motion.h2
                  initial={{ opacity: 0, x: isRight ? 20 : -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  className="text-4xl md:text-6xl font-bold text-brand-dark tracking-tighter uppercase"
                >
                  {format(section, 'title')}
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  className="text-xl text-brand-muted leading-relaxed"
                >
                  {format(section, 'content')}
                </motion.p>
              </div>
              
              {section.image && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  className={`${isRight ? 'lg:order-1' : ''} ${isCenter ? 'max-w-4xl mx-auto' : ''}`}
                >
                  <img
                    src={section.image}
                    alt={format(section, 'title')}
                    className="w-full rounded-[40px] shadow-2xl"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>
              )}
            </div>
          </section>
        );
      })}

      {/* Services Intro Section */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-[40px] p-10 md:p-16 flex flex-col lg:flex-row gap-16 items-start lg:items-center">
            <div className="flex-1 space-y-12">
              <h3 className="text-3xl md:text-4xl font-bold text-brand-dark tracking-tight leading-tight max-w-md">
                {t('We provide expert dental care tailored to your needs.', 'ჩვენ გთავაზობთ თქვენს საჭიროებებზე მორგებულ ექსპერტულ სტომატოლოგიურ მომსახურებას.')}
              </h3>
              <div className="flex flex-wrap gap-3">
                {[
                  { en: 'Preventive Care', ka: 'პრევენციული მოვლა' },
                  { en: 'Oral Surgery', ka: 'პირის ღრუს ქირურგია' },
                  { en: 'Emergency Care', ka: 'გადაუდებელი დახმარება' },
                  { en: 'Orthodontics', ka: 'ორთოდონტია' },
                  { en: 'Cosmetic Dentistry', ka: 'კოსმეტიკური სტომატოლოგია' },
                  { en: 'Dental Repair', ka: 'სტომატოლოგიური აღდგენა' }
                ].map((s) => (
                  <span key={s.en} className="px-5 py-2 border border-brand-primary/20 rounded-full text-brand-primary text-sm font-medium">
                    {t(s.en, s.ka)}
                  </span>
                ))}
              </div>
            </div>
            
            <div className="flex-1 space-y-8">
              <div className="flex items-center gap-2">
                <h3 className="text-3xl font-bold text-brand-dark">{t('Why Dental?', 'რატომ Dental?')}</h3>
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <img
                      key={i}
                      src={`https://picsum.photos/seed/user${i}/100/100`}
                      className="w-10 h-10 rounded-full border-2 border-white object-cover"
                      alt="User"
                    />
                  ))}
                </div>
              </div>
              <p className="text-brand-muted text-lg leading-relaxed">
                {t("Whether you're visiting for a routine check-up or a more advanced procedure, we ensure your oral health is in the best hands, helping you achieve a confident, healthy smile.", "მიუხედავად იმისა, გვეწვევით რუტინული შემოწმებისთვის თუ უფრო რთული პროცედურისთვის, ჩვენ უზრუნველვყოფთ, რომ თქვენი პირის ღრუს ჯანმრთელობა საუკეთესო ხელში იყოს.")}
              </p>
            </div>

            <div className="w-full lg:w-80 aspect-[4/5] rounded-3xl overflow-hidden relative group">
              <img
                src="https://framerusercontent.com/images/dWARlvTfJvZGsuaCnPbV2hIzCRs.png"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                alt="Services"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-8">
                <h4 className="text-white text-2xl font-bold mb-2">{t('Services', 'სერვისები')}</h4>
                <p className="text-white/80 text-sm">{t('We offer a comprehensive range of dental services.', 'ჩვენ გთავაზობთ სტომატოლოგიური სერვისების ფართო სპექტრს.')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 px-6 bg-brand-bg">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-12">
            <div className="space-y-6">
              <span className="text-brand-primary font-bold uppercase tracking-widest text-sm">{t('About Clinic', 'კლინიკის შესახებ')}</span>
              <h2 className="text-4xl md:text-5xl font-bold text-brand-dark tracking-tighter leading-[1.1]">
                {t('Dental is a modern practice dedicated to exceptional care in a welcoming environment.', 'Dental არის თანამედროვე პრაქტიკა, რომელიც ორიენტირებულია გამორჩეულ მოვლაზე მეგობრულ გარემოში.')}
              </h2>
              <p className="text-brand-muted text-lg leading-relaxed">
                {t('Our clinic is equipped with the latest technology and staffed by highly trained professionals who prioritize your comfort and well-being.', 'ჩვენი კლინიკა აღჭურვილია უახლესი ტექნოლოგიით და დაკომპლექტებულია მაღალკვალიფიციური პროფესიონალებით.')}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                  <img src="https://framerusercontent.com/images/aJApq07b2tRU9SdYq7jc5ldecI.svg" className="w-6 h-6" alt="Icon" />
                </div>
                <h5 className="text-xl font-bold text-brand-primary">{t('Patient-Centered Care', 'პაციენტზე ორიენტირებული მოვლა')}</h5>
                <p className="text-brand-muted">{t('We prioritize the well-being and comfort of our patients, offering personalized treatments.', 'ჩვენ პრიორიტეტს ვანიჭებთ ჩვენი პაციენტების კეთილდღეობას და კომფორტს.')}</p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                  <img src="https://framerusercontent.com/images/Uad0icXI22m7urNiziHHdiV22ow.svg" className="w-6 h-6" alt="Icon" />
                </div>
                <h5 className="text-xl font-bold text-brand-primary">{t('Advanced Technology', 'თანამედროვე ტექნოლოგია')}</h5>
                <p className="text-brand-muted">{t('We are dedicated to providing the highest standard of dental care using advanced techniques.', 'ჩვენ მზად ვართ შემოგთავაზოთ სტომატოლოგიური მოვლის უმაღლესი სტანდარტი.')}</p>
              </div>
            </div>

            <Link
              to="/about"
              className="inline-block bg-brand-primary text-white px-8 py-4 rounded-full font-bold hover:scale-105 transition-all shadow-lg shadow-brand-primary/20"
            >
              {t('About Our Clinic', 'ჩვენი კლინიკის შესახებ')}
            </Link>
          </div>

          <div className="rounded-[40px] overflow-hidden aspect-square lg:aspect-[0.9/1]">
            <video
              src="https://framerusercontent.com/assets/QIxj4M3Ku5fa6SWTZWqzNoDt1A.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Booking Section */}
      <section className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto relative">
          {/* Decorative Logos */}
          <img src="https://framerusercontent.com/images/4sNtc21zODwkpJNo4Zv7VEqXcnk.svg" className="absolute -top-20 -left-20 w-80 h-80 opacity-5 pointer-events-none" alt="" />
          <img src="https://framerusercontent.com/images/4sNtc21zODwkpJNo4Zv7VEqXcnk.svg" className="absolute -top-20 -right-20 w-80 h-80 opacity-5 pointer-events-none rotate-180" alt="" />

          <div className="bg-brand-primary rounded-[40px] pt-20 px-10 md:px-20 text-center space-y-12 overflow-hidden">
            <div className="max-w-2xl mx-auto space-y-6">
              <span className="text-white/60 font-bold uppercase tracking-widest text-sm">{t('book a visit', 'დაჯავშნეთ ვიზიტი')}</span>
              <h2 className="text-4xl md:text-6xl font-bold text-white tracking-tighter leading-[1.1]">
                {t('Come visit us and experience compassionate care.', 'გვეწვიეთ და მიიღეთ მზრუნველი მომსახურება.')}
              </h2>
              <p className="text-white/80 text-lg">
                {t("Whether it's your first visit or you’re a returning patient, our team is here to provide you with personalized care in a relaxed and friendly environment.", "მიუხედავად იმისა, ეს თქვენი პირველი ვიზიტია თუ განმეორებითი, ჩვენი გუნდი მზად არის დაგეხმაროთ.")}
              </p>
            </div>
            
            <div className="translate-y-12">
              <BookingForm />
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="flex flex-col md:flex-row justify-between items-end gap-8">
            <div className="space-y-4 max-w-xl">
              <span className="text-brand-primary font-bold uppercase tracking-widest text-sm">{t('Our Services', 'ჩვენი სერვისები')}</span>
              <h2 className="text-4xl md:text-5xl font-bold text-brand-dark tracking-tighter leading-[1.1]">
                {t('We are committed to providing a range of dental services.', 'ჩვენ გთავაზობთ სტომატოლოგიური სერვისების ფართო არჩევანს.')}
              </h2>
            </div>
            <Link
              to="/services"
              className="bg-brand-primary text-white px-8 py-4 rounded-full font-bold hover:scale-105 transition-all shadow-lg shadow-brand-primary/20"
            >
              {t('All Services', 'ყველა სერვისი')}
            </Link>
          </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayServices.slice(0, 6).map((service) => (
              <div key={service.id}>
                <ServiceCard
                  title={format(service, 'title')}
                  description={format(service, 'description')}
                  icon={service.icon}
                  href={`/services/${service.id}`}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Whitening Section */}
      <section className="py-24 px-6 bg-brand-bg relative overflow-hidden">
        <div className="max-w-7xl mx-auto space-y-20">
          <div className="text-center max-w-2xl mx-auto space-y-6">
            <span className="text-brand-primary font-bold uppercase tracking-widest text-sm">{t('Achieve a Brighter, Whiter Smile', 'მიიღეთ უფრო ნათელი და თეთრი ღიმილი')}</span>
            <h2 className="text-4xl md:text-5xl font-bold text-brand-dark tracking-tighter">
              {t('We offer effective teeth whitening solutions.', 'ჩვენ გთავაზობთ კბილების გათეთრების ეფექტურ გადაწყვეტილებებს.')}
            </h2>
            <p className="text-brand-muted text-lg">
              {t("Whether you're looking to enhance your smile for a special occasion or simply want to improve your everyday appearance.", "მიუხედავად იმისა, გსურთ ღიმილის გაუმჯობესება განსაკუთრებული შემთხვევისთვის თუ ყოველდღიურობისთვის.")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                <img src="https://framerusercontent.com/images/IcJUnaGk8VeLcwULCEg3wzQlhI.svg" className="w-8 h-8" alt="Icon" />
              </div>
              <h5 className="text-xl font-bold text-brand-primary">{t('In-Office Whitening', 'გათეთრება კლინიკაში')}</h5>
              <p className="text-brand-muted">{t('Our whitening treatment combines advanced technology and expert techniques.', 'ჩვენი გათეთრების მკურნალობა აერთიანებს თანამედროვე ტექნოლოგიას.')}</p>
            </div>
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                <img src="https://framerusercontent.com/images/MPmtH9mXcmlTUsoivBgF7sorYA.svg" className="w-8 h-8" alt="Icon" />
              </div>
              <h5 className="text-xl font-bold text-brand-primary">{t('Take-Home Kits', 'სახლის ნაკრებები')}</h5>
              <p className="text-brand-muted">{t('With custom trays and professional-gel, you can whiten your smile from home.', 'სპეციალური ფორმებით და პროფესიონალური გელით, შეგიძლიათ გაითეთროთ კბილები სახლში.')}</p>
            </div>
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                <img src="https://framerusercontent.com/images/Uad0icXI22m7urNiziHHdiV22ow.svg" className="w-8 h-8" alt="Icon" />
              </div>
              <h5 className="text-xl font-bold text-brand-primary">{t('Stain Removal', 'ლაქების მოცილება')}</h5>
              <p className="text-brand-muted">{t('Our treatments eliminate stains from food, drinks, and smoking.', 'ჩვენი მკურნალობა აქრობს ლაქებს საკვებისგან, სასმელებისგან და მოწევისგან.')}</p>
            </div>
          </div>

          <div className="text-center">
            <Link
              to="/contact"
              className="inline-block bg-brand-primary text-white px-10 py-5 rounded-full text-lg font-bold hover:scale-105 transition-all shadow-xl shadow-brand-primary/20"
            >
              {t('Make Your Teeth Whiter', 'გაითეთრეთ კბილები')}
            </Link>
          </div>

          <div className="rounded-[40px] overflow-hidden h-[500px] relative">
            <img
              src="https://framerusercontent.com/images/7zUhY9tbKk709Vw1k1wRc73HBk.jpg"
              className="w-full h-full object-cover"
              alt="Whitening"
            />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-full bg-brand-bg/50 backdrop-blur-sm" />
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            <div className="lg:col-span-4 space-y-12">
              <div className="space-y-6">
                <span className="text-brand-primary font-bold uppercase tracking-widest text-sm">{t('Our Team', 'ჩვენი გუნდი')}</span>
                <h2 className="text-4xl md:text-5xl font-bold text-brand-dark tracking-tighter leading-[1.1]">
                  {t('Meet the team behind your smile.', 'გაიცანით გუნდი, რომელიც ზრუნავს თქვენს ღიმილზე.')}
                </h2>
              </div>
              <Link
                to="/dentists"
                className="inline-block bg-brand-primary text-white px-8 py-4 rounded-full font-bold hover:scale-105 transition-all shadow-lg shadow-brand-primary/20"
              >
                {t('About Team', 'გუნდის შესახებ')}
              </Link>
              
              <div className="bg-brand-bg p-10 rounded-[40px] space-y-8 border border-black/5">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                  <img src="https://framerusercontent.com/images/P8Txjm7n3IvSUORDrKqU1V0HI.svg" className="w-8 h-8" alt="Icon" />
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-bold text-brand-dark tracking-tight">{t('Wanna be a part of our team?', 'გსურთ გახდეთ ჩვენი გუნდის წევრი?')}</h3>
                  <p className="text-brand-muted">{t("If you're committed to providing exceptional dental care, we’d love to hear from you.", "თუ მზად ხართ გამორჩეული სტომატოლოგიური მოვლისთვის, მოხარული ვიქნებით თქვენგან.")}</p>
                </div>
                <Link
                  to="/careers"
                  className="inline-block bg-white text-brand-primary px-6 py-3 rounded-full font-bold hover:bg-brand-primary hover:text-white transition-all border border-brand-primary/10"
                >
                  {t('View Open Positions', 'იხილეთ ვაკანსიები')}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              {displayTeam.slice(0, 4).map((member) => (
                <div key={member.id}>
                  <TeamCard
                    name={format(member, 'name')}
                    role={format(member, 'role')}
                    image={member.image}
                    href={`/dentists/${member.id}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto bg-white rounded-[60px] border border-black/5 p-10 md:p-20 space-y-16">
          <div className="text-center space-y-4">
            <span className="text-brand-primary font-bold uppercase tracking-widest text-sm">{t('Testimonials', 'შეფასებები')}</span>
            <h2 className="text-4xl md:text-5xl font-bold text-brand-dark tracking-tighter">{t('What our patients say.', 'რას ამბობენ ჩვენი პაციენტები.')}</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((test) => (
              <div key={test.author}>
                <TestimonialCard
                  quote={format(test, 'quote')}
                  author={test.author}
                  role={format(test, 'role')}
                  image={test.image}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 px-6 bg-brand-bg">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-12">
            <span className="text-brand-primary font-bold uppercase tracking-widest text-sm">{t('Book a Visit', 'დაჯავშნეთ ვიზიტი')}</span>
            <div className="flex flex-wrap gap-3">
              {[
                { en: 'Comprehensive Services', ka: 'ყოვლისმომცველი სერვისები' },
                { en: 'Experienced Professionals', ka: 'გამოცდილი პროფესიონალები' },
                { en: 'State-of-the-Art Technology', ka: 'უახლესი ტექნოლოგია' },
                { en: 'Personalized Treatment Plans', ka: 'პერსონალიზებული მკურნალობის გეგმები' },
                { en: 'Comfortable Relaxing Environment', ka: 'კომფორტული და მშვიდი გარემო' }
              ].map((l) => (
                <span key={l.en} className="px-5 py-2 border border-brand-primary/20 rounded-full text-brand-primary text-sm font-medium">
                  {t(l.en, l.ka)}
                </span>
              ))}
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row gap-12 items-center">
            <div className="w-full md:w-80 aspect-[4/5] rounded-[40px] overflow-hidden">
              <img src="https://framerusercontent.com/images/Tk5H6Gua9njSZMCM2LwGgGGlFu4.jpg" className="w-full h-full object-cover" alt="Clinic" />
            </div>
            <div className="space-y-8 flex-1">
              <div className="w-16 h-16 bg-brand-primary rounded-2xl flex items-center justify-center shadow-lg shadow-brand-primary/20">
                <img src="https://framerusercontent.com/images/91516UD7bQ6A5Eb1kKCG1bFNhbA.svg" className="w-8 h-8" alt="Icon" />
              </div>
              <h2 className="text-4xl font-bold text-brand-dark tracking-tighter leading-tight">
                {t('Schedule your visit with us today!', 'დაგეგმეთ თქვენი ვიზიტი დღესვე!')}
              </h2>
              <p className="text-brand-muted text-lg">
                {t('Our dedicated team at Dental is here to provide you with expert dental care in a comfortable and welcoming environment.', 'ჩვენი გუნდი მზად არის შემოგთავაზოთ ექსპერტული სტომატოლოგიური მოვლა.')}
              </p>
              <Link
                to="/contact"
                className="inline-block bg-brand-primary text-white px-10 py-5 rounded-full text-lg font-bold hover:scale-105 transition-all shadow-xl shadow-brand-primary/20"
              >
                {t('Schedule an Appointment', 'დაგეგმეთ შეხვედრა')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
