import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, getDocs, setDoc, deleteDoc, writeBatch, where } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { Calendar, Clock, User, CheckCircle2, XCircle, Trash2, Search, Filter, Plus, Settings, Users, Briefcase, Info, Save, Image as ImageIcon, Database } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword as createSecondaryUser, signOut as signSecondaryOut, signInWithEmailAndPassword } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { SERVICES as staticServices, TEAM as staticTeam, JOBS as staticJobs } from '../data/siteData';

import { useLanguage } from '../context/LanguageContext';

export default function AdminDashboard() {
  const { profile, user, loading: authLoading } = useAuth();
  const { t, format, language } = useLanguage();
  const isAdminByEmail = user?.email === 'academy@codezero.ge';
  const hasAccess = isAdminByEmail || (profile && profile.role === 'admin');

  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [adminLogin, setAdminLogin] = useState({ username: '', password: '' });
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState('');

  // Special login for admin as requested
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoggingIn(true);
    
    // Map "dentist" to "dentist@clinic.com"
    const email = adminLogin.username === 'dentist' ? 'dentist@clinic.com' : adminLogin.username;
    
    try {
      await signInWithEmailAndPassword(auth, email, adminLogin.password);
    } catch (err: any) {
      setError('Invalid admin credentials');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const [activeTab, setActiveTab] = useState<'bookings' | 'medics' | 'site' | 'services' | 'team' | 'vacancies' | 'pages' | 'pricing'>('bookings');
  const [newMedic, setNewMedic] = useState({ email: '', password: '', name: '', specialty: '' });
  const [isCreatingMedic, setIsCreatingMedic] = useState(false);
  const [success, setSuccess] = useState('');
  
  // Site Info State
  const [siteInfo, setSiteInfo] = useState({
    aboutText: '',
    aboutText_ka: '',
    heroImage: '',
    heroVideo: '',
    heroVideo_ka: '',
    contactEmail: '',
    contactPhone: '',
    address: '',
    address_ka: '',
    pricingInfo: '',
    pricingInfo_ka: '',
    fontFamily: 'Inter',
    primaryColor: '#00D1FF',
    logoUrl: '',
    faviconUrl: '',
    socialLinks: {
      facebook: '',
      instagram: '',
      twitter: '',
      linkedin: ''
    }
  });

  // Pages State
  const [allPages, setAllPages] = useState<any[]>([]);
  const [editingPage, setEditingPage] = useState<any>(null);
  const [selectedPageId, setSelectedPageId] = useState<string>('home');

  // Services, Team & Vacancies State
  const [allServices, setAllServices] = useState<any[]>([]);
  const [allTeam, setAllTeam] = useState<any[]>([]);
  const [allVacancies, setAllVacancies] = useState<any[]>([]);
  const [allPricing, setAllPricing] = useState<any[]>([]);
  const [allMedics, setAllMedics] = useState<any[]>([]);
  const [editingService, setEditingService] = useState<any>(null);
  const [editingMember, setEditingMember] = useState<any>(null);
  const [editingVacancy, setEditingVacancy] = useState<any>(null);
  const [editingPricing, setEditingPricing] = useState<any>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSeeding, setIsSeeding] = useState(false);

  // Seed Database Function
  const seedDatabase = async () => {
    if (!window.confirm('This will overwrite existing site content with default data. Continue?')) return;
    setIsSeeding(true);
    try {
      const batch = writeBatch(db);

      // Seed Services
      staticServices.forEach(service => {
        const ref = doc(db, 'services', service.id);
        batch.set(ref, service);
      });

      // Seed Team
      staticTeam.forEach(member => {
        const ref = doc(db, 'team', member.id);
        batch.set(ref, member);
      });

      // Seed Vacancies
      staticJobs.forEach(job => {
        const ref = doc(db, 'vacancies', job.id);
        batch.set(ref, {
          ...job,
          postedAt: new Date().toISOString()
        });
      });

      // Seed Pricing Plans
      const defaultPlans = [
        {
          name_ka: 'ბაზისური მოვლა',
          name_en: 'Basic Care',
          price: '99',
          description_ka: 'აუცილებელი პრევენციული სერვისები ინდივიდებისთვის.',
          description_en: 'Essential preventive services for individuals.',
          features_ka: ['2 პროფესიონალური წმენდა', 'ყოველწლიური რენტგენი', 'კომპლექსური გამოკვლევა'],
          features_en: ['2 Professional Cleanings', 'Annual X-Rays', 'Comprehensive Exam', '15% Off Fillings'],
          cta_ka: 'დაწყება',
          cta_en: 'Get Started',
          popular: false,
          order: 0
        },
        {
          name_ka: 'საოჯახო გეგმა',
          name_en: 'Family Plan',
          price: '249',
          description_ka: 'სრული დაფარვა მთელი ოჯახისთვის.',
          description_en: 'Comprehensive coverage for the whole family.',
          features_ka: ['წმენდა 4 ადამიანისთვის', 'ყოველწლიური რენტგენი', 'გადაუდებელი გამოკვლევა'],
          features_en: ['Cleanings for up to 4', 'Annual X-Rays', 'Emergency Exams', '25% Off All Procedures', 'Fluoride Treatment'],
          cta_ka: 'არჩევა',
          cta_en: 'Choose Family',
          popular: true,
          order: 1
        },
        {
          name_ka: 'პრემიუმ ღიმილი',
          name_en: 'Premium Smile',
          price: '199',
          description_ka: 'გაუმჯობესებული მოვლა კოსმეტიკური უპირატესობებით.',
          description_en: 'Advanced care with cosmetic benefits.',
          features_ka: ['3 პროფესიონალური წმენდა', 'თეთრი კბილების ნაკრები', 'პრიორიტეტული დაჯავშნა'],
          features_en: ['3 Professional Cleanings', 'Annual X-Rays', 'Teeth Whitening Kit', '20% Off Cosmetic Work', 'Priority Booking'],
          cta_ka: 'პრემიუმი',
          cta_en: 'Go Premium',
          popular: false,
          order: 2
        }
      ];

      defaultPlans.forEach(plan => {
        const id = plan.name_en.toLowerCase().replace(/\s+/g, '-');
        const ref = doc(db, 'pricing_plans', id);
        batch.set(ref, plan);
      });

      // Seed Site Info
      const siteRef = doc(db, 'siteInfo', 'general');
      batch.set(siteRef, {
        aboutText_ka: 'ჩვენ ვართ თანამედროვე სტომატოლოგიური კლინიკა, რომელიც ორიენტირებულია მაღალი ხარისხის მომსახურებაზე კომფორტულ გარემოში.',
        aboutText_en: 'We are a modern dental clinic dedicated to providing high-quality care in a comfortable environment. Our team of experts uses the latest technology to ensure your smile stays healthy and beautiful.',
        heroImage: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80',
        contactEmail: 'contact@smileclinic.com',
        contactPhone: '(555) 123-4567',
        address_ka: 'თბილისი, ჭავჭავაძის გამზირი 1',
        address_en: '123 Dental Plaza, Smile City, SC 12345',
        pricingInfo_ka: 'ჩვენ გთავაზობთ კონკურენტულ ფასებს და ვიღებთ სადაზღვევო პაკეტებს.',
        pricingInfo_en: 'We offer competitive pricing and accept most major insurance plans.',
        primaryColor: '#00D1FF',
        fontFamily: 'Inter',
        logoUrl: 'https://framerusercontent.com/images/su56mBY0IVYVHrhCqDlD5rX7Bs0.svg',
        socialLinks: {
          facebook: 'https://facebook.com',
          instagram: 'https://instagram.com',
          twitter: 'https://twitter.com'
        }
      });

      // Seed Pages
      const pages = [
        {
          id: 'home',
          title_ka: 'თქვენი იდეალური ღიმილი აქ იწყება',
          title_en: 'Your Perfect Smile Starts Here',
          subtitle_ka: 'ექსპერტული სტომატოლოგიური მოვლა მთელი ოჯახისთვის თანამედროვე გარემოში.',
          subtitle_en: 'Expert dental care for the whole family in a modern, comfortable environment.',
          sections: [
            { id: 's1', title_ka: 'რატომ ჩვენ?', title_en: 'Why Choose Us?', content_ka: 'ჩვენ ვიყენებთ უახლეს ტექნოლოგიებს და პაციენტზე ორიენტირებულ მიდგომას.', content_en: 'We use the latest technology and a patient-first approach to ensure every visit is comfortable and effective.', image: 'https://framerusercontent.com/images/dWARlvTfJvZGsuaCnPbV2hIzCRs.png', layout: 'left' },
            { id: 's2', title_ka: 'თანამედროვე ტექნოლოგია', title_en: 'Modern Technology', content_ka: 'ჩვენი კლინიკა აღჭურვილია უახლესი სადიაგნოსტიკო და სამკურნალო ინსტრუმენტებით.', content_en: 'Our clinic is equipped with state-of-the-art diagnostic and treatment tools.', image: 'https://framerusercontent.com/images/7zUhY9tbKk709Vw1k1wRc73HBk.jpg', layout: 'right' }
          ]
        },
        {
          id: 'about',
          title_ka: 'კლინიკის შესახებ',
          title_en: 'About Our Clinic',
          subtitle_ka: 'სტომატოლოგიაში სრულყოფილებისკენ სწრაფვა 2010 წლიდან.',
          subtitle_en: 'Dedicated to excellence in dentistry since 2010.',
          sections: [
            { id: 'a1', title_ka: 'ჩვენი მისია', title_en: 'Our Mission', content_ka: 'პაციენტებისთვის მაღალი ხარისხის სტომატოლოგიური მომსახურების მიწოდება.', content_en: 'To provide compassionate, high-quality dental care that improves the lives of our patients.', image: 'https://picsum.photos/seed/mission/800/600', layout: 'left' }
          ]
        },
        {
          id: 'contact',
          title_ka: 'დაგვიკავშირდით',
          title_en: 'Get In Touch',
          subtitle_ka: 'ჩვენ აქ ვართ თქვენს კითხვებზე პასუხის გასაცემად.',
          subtitle_en: 'We are here to answer your questions and schedule your next visit.',
          sections: []
        },
        {
          id: 'careers',
          title_ka: 'შემოუერთდით ჩვენს გუნდს',
          title_en: 'Join Our Team',
          subtitle_ka: 'ააწყვეთ თქვენი კარიერა გუნდთან ერთად, რომელიც აფასებს ხარისხს.',
          subtitle_en: 'Build your career with a team that values excellence and compassion.',
          sections: []
        },
        {
          id: 'pricing',
          title_ka: 'გამჭვირვალე ფასები',
          title_en: 'Transparent Pricing',
          subtitle_ka: 'ხარისხიანი სტომატოლოგიური მოვლა ხელმისაწვდომი უნდა იყოს ყველასთვის.',
          subtitle_en: 'Quality dental care should be accessible to everyone.',
          sections: []
        }
      ];

      pages.forEach(page => {
        const ref = doc(db, 'pages', page.id);
        batch.set(ref, page);
      });

      await batch.commit();
      alert('Database seeded successfully! Refreshing data...');
      window.location.reload();
    } catch (error) {
      console.error('Error seeding database:', error);
      alert('Failed to seed database.');
    } finally {
      setIsSeeding(false);
    }
  };

  // Fetch Services, Team & Vacancies
  useEffect(() => {
    if (!hasAccess) return;
    const unsubServices = onSnapshot(collection(db, 'services'), (snap) => {
      setAllServices(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.error('Services listener error:', err);
    });
    const unsubTeam = onSnapshot(collection(db, 'team'), (snap) => {
      setAllTeam(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.error('Team listener error:', err);
    });
    const unsubVacancies = onSnapshot(collection(db, 'vacancies'), (snap) => {
      setAllVacancies(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.error('Vacancies listener error:', err);
    });
    const unsubPages = onSnapshot(collection(db, 'pages'), (snap) => {
      setAllPages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.error('Pages listener error:', err);
    });
    return () => { unsubServices(); unsubTeam(); unsubVacancies(); unsubPages(); };
  }, [hasAccess]);

  // Fetch Site Info
  useEffect(() => {
    if (!hasAccess) return;
    const unsubscribe = onSnapshot(doc(db, 'siteInfo', 'general'), (doc) => {
      if (doc.exists()) {
        setSiteInfo(doc.data() as any);
      }
    }, (err) => {
      console.error('Site info listener error:', err);
    });
    return () => unsubscribe();
  }, [hasAccess]);

  const handleCreateMedic = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsCreatingMedic(true);

    try {
      // Create a secondary app to avoid logging out the current admin
      const secondaryApp = initializeApp(firebaseConfig, 'secondary');
      const secondaryAuth = getAuth(secondaryApp);

      const userCredential = await createSecondaryUser(secondaryAuth, newMedic.email, newMedic.password);
      const newUser = userCredential.user;

      await setDoc(doc(db, 'users', newUser.uid), {
        uid: newUser.uid,
        email: newUser.email,
        name: newMedic.name,
        role: 'medic',
        specialty: newMedic.specialty
      });

      // Also create a team member profile so they show up on the website
      const teamId = newUser.uid;
      await setDoc(doc(db, 'team', teamId), {
        id: teamId,
        uid: newUser.uid,
        name_en: newMedic.name,
        name_ka: newMedic.name,
        role_en: newMedic.specialty,
        role_ka: newMedic.specialty,
        email: newMedic.email,
        image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400', // Default doctor image
        bio_en: 'Professional medical specialist.',
        bio_ka: 'პროფესიონალი სამედიცინო სპეციალისტი.',
        education_en: 'Medical Degree',
        education_ka: 'სამედიცინო ხარისხი',
        specialties_en: [newMedic.specialty],
        specialties_ka: [newMedic.specialty]
      });

      await signSecondaryOut(secondaryAuth);
      setSuccess('Medic account created successfully!');
      setNewMedic({ email: '', password: '', name: '', specialty: '' });
    } catch (err: any) {
      setError(err.message || 'Failed to create medic account');
    } finally {
      setIsCreatingMedic(false);
    }
  };

  const handleSaveSiteInfo = async () => {
    try {
      await setDoc(doc(db, 'siteInfo', 'general'), siteInfo);
      setSuccess('Site settings updated successfully!');
    } catch (err) {
      setError('Failed to update site settings');
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const id = editingService.id || (editingService.title_en || editingService.title || '').toLowerCase().replace(/\s+/g, '-');
      if (!id) throw new Error('Title is required');
      await setDoc(doc(db, 'services', id), { ...editingService, id });
      setSuccess('Service saved successfully!');
      setEditingService(null);
    } catch (err: any) {
      setError(err.message || 'Failed to save service');
    }
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const id = editingMember.id || (editingMember.name_en || editingMember.name || '').toLowerCase().replace(/\s+/g, '-');
      if (!id) throw new Error('Name is required');
      await setDoc(doc(db, 'team', id), { ...editingMember, id });
      setSuccess('Team member saved successfully!');
      setEditingMember(null);
    } catch (err: any) {
      setError(err.message || 'Failed to save team member');
    }
  };

  const handleSaveVacancy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const id = editingVacancy.id || (editingVacancy.title_en || editingVacancy.title || '').toLowerCase().replace(/\s+/g, '-');
      if (!id) throw new Error('Title is required');
      const vacancyData = {
        ...editingVacancy,
        id,
        postedAt: editingVacancy.postedAt || new Date().toISOString(),
        requirements_en: editingVacancy.requirements_en || [],
        requirements_ka: editingVacancy.requirements_ka || [],
        responsibilities_en: editingVacancy.responsibilities_en || [],
        responsibilities_ka: editingVacancy.responsibilities_ka || []
      };
      await setDoc(doc(db, 'vacancies', id), vacancyData);
      setSuccess('Vacancy published successfully!');
      setEditingVacancy(null);
    } catch (err: any) {
      setError(err.message || 'Failed to save vacancy');
    }
  };

  const handleDelete = async (coll: string, id: string) => {
    if (confirm('Are you sure?')) {
      try {
        await deleteDoc(doc(db, coll, id));
        setSuccess('Deleted successfully!');
      } catch (err) {
        setError('Failed to delete');
      }
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!profile && !isAdminByEmail) return;
    if (profile && profile.role !== 'admin' && !isAdminByEmail) return;

    const path = 'bookings';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(data);
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, path);
    });

    const unsubPricing = onSnapshot(query(collection(db, 'pricing_plans'), orderBy('order', 'asc')), (snapshot) => {
      setAllPricing(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubMedics = onSnapshot(query(collection(db, 'users'), where('role', '==', 'medic')), (snapshot) => {
      setAllMedics(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribe();
      unsubPricing();
      unsubMedics();
    };
  }, [profile]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-bg">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  if (!user || !hasAccess) {
    return (
      <main className="min-h-screen pt-32 pb-24 px-6 bg-brand-bg flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white p-10 rounded-[40px] shadow-2xl border border-black/5 space-y-8"
        >
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold text-brand-dark tracking-tighter">{t('Admin Portal', 'ადმინ პორტალი')}</h1>
            <p className="text-brand-muted">{t('Restricted access for clinic administrators', 'შეზღუდული წვდომა კლინიკის ადმინისტრატორებისთვის')}</p>
            <p className="text-xs text-brand-muted mt-2">
              {t('Note: Register with', 'შენიშვნა: დარეგისტრირდით')} <span className="font-bold">academy@codezero.ge</span> {t('for full admin access.', 'სრული ადმინისტრატორის წვდომისთვის.')}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm font-medium text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-brand-dark ml-2">{t('Username', 'მომხმარებლის სახელი')}</label>
              <input
                type="text"
                required
                value={adminLogin.username}
                onChange={(e) => setAdminLogin({ ...adminLogin, username: e.target.value })}
                className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                placeholder="dentist"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-brand-dark ml-2">{t('Password', 'პაროლი')}</label>
              <input
                type="password"
                required
                value={adminLogin.password}
                onChange={(e) => setAdminLogin({ ...adminLogin, password: e.target.value })}
                className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                placeholder="dentist2026"
              />
            </div>
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-brand-dark text-white py-4 rounded-2xl font-bold hover:bg-brand-primary transition-all disabled:opacity-50"
            >
              {isLoggingIn ? t('Verifying...', 'მოწმდება...') : t('Access Admin Panel', 'ადმინ პანელზე შესვლ')}
            </button>
          </form>
        </motion.div>
      </main>
    );
  }

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const id = editingPricing.id || (editingPricing.name_en || editingPricing.name || '').toLowerCase().replace(/\s+/g, '-');
      if (!id) throw new Error('Name is required');
      await setDoc(doc(db, 'pricing_plans', id), { ...editingPricing, id, order: editingPricing.order || 0 });
      setSuccess('Pricing plan saved successfully!');
      setEditingPricing(null);
    } catch (err: any) {
      setError(err.message || 'Failed to save pricing plan');
    }
  };

  const handleSavePage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'pages', editingPage.id), editingPage);
      setSuccess('Page content updated successfully!');
      setEditingPage(null);
    } catch (err) {
      setError('Failed to update page content');
    }
  };

  const handleCreatePage = async (id: string) => {
    try {
      await setDoc(doc(db, 'pages', id), {
        id,
        title_en: id.charAt(0).toUpperCase() + id.slice(1),
        title_ka: id.charAt(0).toUpperCase() + id.slice(1),
        subtitle_en: '',
        subtitle_ka: '',
        description_en: '',
        description_ka: '',
        sections: []
      });
      setSuccess(`Page ${id} initialized!`);
    } catch (err) {
      setError('Failed to initialize page');
    }
  };

  const handleCancel = async (id: string) => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      const path = `bookings/${id}`;
      try {
        await updateDoc(doc(db, 'bookings', id), { status: 'cancelled' });
      } catch (err) {
        setError('Failed to cancel booking. Check permissions.');
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  const getServiceName = (id: string) => {
    const service = staticServices.find(s => s.id === id);
    return service ? format(service, 'title') : id;
  };

  return (
    <main className="min-h-screen pt-32 pb-24 px-6 bg-brand-bg">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-bold text-brand-dark tracking-tighter">{t('Admin Dashboard', 'ადმინ პანელი')}</h1>
            <p className="text-brand-muted text-lg">{t('Global booking management and system oversight', 'ჯავშნების გლობალური მართვა და სისტემის ზედამხედველობა')}</p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={seedDatabase}
              disabled={isSeeding}
              className="bg-brand-primary/10 text-brand-primary px-6 py-3 rounded-2xl border border-brand-primary/20 flex items-center gap-2 hover:bg-brand-primary hover:text-white transition-all disabled:opacity-50"
            >
              <Database className="w-5 h-5" />
              {isSeeding ? t('Seeding...', 'მონაცემების ჩაწერა...') : t('Seed Database', 'მონაცემთა ბაზის შევსება')}
            </button>
            <div className="bg-white px-6 py-3 rounded-2xl border border-black/5 flex items-center gap-2">
              <Search className="w-5 h-5 text-brand-muted" />
              <input 
                type="text" 
                placeholder={`${t('Search', 'ძებნა')} ${t(activeTab, activeTab)}...`} 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none p-0 focus:ring-0 text-sm" 
              />
            </div>
          </div>
        </div>

        <div className="flex gap-4 border-b border-black/5 pb-4">
          <button
            onClick={() => { setActiveTab('bookings'); setSearchQuery(''); }}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'bookings' ? 'bg-brand-dark text-white' : 'text-brand-muted hover:bg-brand-bg'}`}
          >
            {t('Bookings', 'ჯავშნები')}
          </button>
          <button
            onClick={() => { setActiveTab('medics'); setSearchQuery(''); }}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'medics' ? 'bg-brand-dark text-white' : 'text-brand-muted hover:bg-brand-bg'}`}
          >
            {t('Manage Medics', 'მედიკოსების მართვა')}
          </button>
          <button
            onClick={() => { setActiveTab('site'); setSearchQuery(''); }}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'site' ? 'bg-brand-dark text-white' : 'text-brand-muted hover:bg-brand-bg'}`}
          >
            {t('Site Content', 'საიტის კონტენტი')}
          </button>
          <button
            onClick={() => { setActiveTab('services'); setSearchQuery(''); }}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'services' ? 'bg-brand-dark text-white' : 'text-brand-muted hover:bg-brand-bg'}`}
          >
            {t('Services', 'სერვისები')}
          </button>
          <button
            onClick={() => { setActiveTab('team'); setSearchQuery(''); }}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'team' ? 'bg-brand-dark text-white' : 'text-brand-muted hover:bg-brand-bg'}`}
          >
            {t('Team', 'გუნდი')}
          </button>
          <button
            onClick={() => { setActiveTab('vacancies'); setSearchQuery(''); }}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'vacancies' ? 'bg-brand-dark text-white' : 'text-brand-muted hover:bg-brand-bg'}`}
          >
            {t('Vacancies', 'ვაკანსიები')}
          </button>
          <button
            onClick={() => { setActiveTab('pages'); setSearchQuery(''); }}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'pages' ? 'bg-brand-dark text-white' : 'text-brand-muted hover:bg-brand-bg'}`}
          >
            {t('Pages', 'გვერდები')}
          </button>
          <button
            onClick={() => { setActiveTab('pricing'); setSearchQuery(''); }}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'pricing' ? 'bg-brand-dark text-white' : 'text-brand-muted hover:bg-brand-bg'}`}
          >
            {t('Pricing', 'ფასები')}
          </button>
        </div>

        {activeTab === 'bookings' && (
          <div className="bg-white rounded-[40px] border border-black/5 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-brand-bg/50 border-b border-black/5">
                    <th className="p-6 text-sm font-bold text-brand-muted uppercase tracking-widest">Service</th>
                    <th className="p-6 text-sm font-bold text-brand-muted uppercase tracking-widest">Patient</th>
                    <th className="p-6 text-sm font-bold text-brand-muted uppercase tracking-widest">Medic</th>
                    <th className="p-6 text-sm font-bold text-brand-muted uppercase tracking-widest">Date & Time</th>
                    <th className="p-6 text-sm font-bold text-brand-muted uppercase tracking-widest">Status</th>
                    <th className="p-6 text-sm font-bold text-brand-muted uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-brand-bg/30 transition-colors">
                      <td className="p-6">
                        <span className="font-bold text-brand-dark">{getServiceName(booking.serviceId)}</span>
                      </td>
                      <td className="p-6 text-brand-muted font-medium">{booking.clientId}</td>
                      <td className="p-6 text-brand-muted font-medium">{booking.medicId}</td>
                      <td className="p-6">
                        <div className="flex flex-col">
                          <span className="font-bold text-brand-dark">{booking.date}</span>
                          <span className="text-xs text-brand-muted">{booking.time}</span>
                        </div>
                      </td>
                      <td className="p-6">
                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest ${
                          booking.status === 'cancelled' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
                        }`}>
                          {booking.status}
                        </span>
                      </td>
                      <td className="p-6 text-right">
                        {booking.status === 'planned' && (
                          <button 
                            onClick={() => handleCancel(booking.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                            title="Cancel Booking"
                          >
                            <XCircle className="w-6 h-6" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'medics' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="bg-white p-10 rounded-[40px] border border-black/5 shadow-sm space-y-8">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-brand-dark tracking-tight">Create Medic Account</h2>
                <p className="text-brand-muted">Register a new medical professional to the clinic</p>
              </div>

              {success && <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl text-sm font-medium">{success}</div>}
              {error && <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm font-medium">{error}</div>}

              <form onSubmit={handleCreateMedic} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2">Full Name</label>
                    <input
                      type="text"
                      required
                      value={newMedic.name}
                      onChange={(e) => setNewMedic({ ...newMedic, name: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                      placeholder="Dr. Smith"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2">Specialty</label>
                    <input
                      type="text"
                      required
                      value={newMedic.specialty}
                      onChange={(e) => setNewMedic({ ...newMedic, specialty: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                      placeholder="e.g. Orthodontist"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-brand-dark ml-2">Email Address</label>
                  <input
                    type="email"
                    required
                    value={newMedic.email}
                    onChange={(e) => setNewMedic({ ...newMedic, email: e.target.value })}
                    className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                    placeholder="medic@clinic.com"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-brand-dark ml-2">Initial Password</label>
                  <input
                    type="password"
                    required
                    value={newMedic.password}
                    onChange={(e) => setNewMedic({ ...newMedic, password: e.target.value })}
                    className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                    placeholder="••••••••"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isCreatingMedic}
                  className="w-full bg-brand-primary text-white py-4 rounded-2xl font-bold hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {isCreatingMedic ? 'Creating...' : 'Create Medic Account'}
                </button>
              </form>
            </div>

            <div className="bg-white p-10 rounded-[40px] border border-black/5 shadow-sm space-y-8">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-brand-dark tracking-tight">Active Medics</h2>
                <p className="text-brand-muted">Manage current medical staff profiles</p>
              </div>

              <div className="space-y-4">
                {allMedics.map((medic) => (
                  <div key={medic.id} className="flex items-center justify-between p-4 bg-brand-bg rounded-2xl border border-black/5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary font-bold">
                        {medic.name[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-brand-dark">{medic.name}</h4>
                        <p className="text-xs text-brand-muted">{medic.specialty} • {medic.email}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDelete('users', medic.id)}
                      className="p-2 text-brand-muted hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
                {allMedics.length === 0 && (
                  <div className="text-center py-12 text-brand-muted">
                    No medics registered yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'site' && (
          <div className="bg-white p-10 rounded-[40px] border border-black/5 shadow-sm space-y-10">
            <div className="flex justify-between items-center">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-brand-dark tracking-tight">Site Content Management</h2>
                <p className="text-brand-muted">Update website text, images, and pricing</p>
              </div>
              <button
                onClick={handleSaveSiteInfo}
                className="bg-brand-primary text-white px-8 py-3 rounded-2xl font-bold hover:scale-105 transition-all flex items-center gap-2"
              >
                <Save className="w-5 h-5" /> Save Changes
              </button>
            </div>

            {success && <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl text-sm font-medium">{success}</div>}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2 flex items-center gap-2">
                      <Info className="w-4 h-4" /> About Us Text (EN)
                    </label>
                    <textarea
                      value={siteInfo.aboutText}
                      onChange={(e) => setSiteInfo({ ...siteInfo, aboutText: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all min-h-[120px]"
                      placeholder="English description..."
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2 flex items-center gap-2">
                      <Info className="w-4 h-4" /> About Us Text (KA)
                    </label>
                    <textarea
                      value={siteInfo.aboutText_ka}
                      onChange={(e) => setSiteInfo({ ...siteInfo, aboutText_ka: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all min-h-[120px]"
                      placeholder="ქართული აღწერა..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2 flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" /> Hero Image URL
                    </label>
                    <input
                      type="text"
                      value={siteInfo.heroImage}
                      onChange={(e) => setSiteInfo({ ...siteInfo, heroImage: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2 flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" /> Hero Video URL (EN)
                    </label>
                    <input
                      type="text"
                      value={siteInfo.heroVideo}
                      onChange={(e) => setSiteInfo({ ...siteInfo, heroVideo: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2 flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" /> Hero Video URL (KA)
                    </label>
                    <input
                      type="text"
                      value={siteInfo.heroVideo_ka}
                      onChange={(e) => setSiteInfo({ ...siteInfo, heroVideo_ka: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2">Contact Email</label>
                    <input
                      type="email"
                      value={siteInfo.contactEmail}
                      onChange={(e) => setSiteInfo({ ...siteInfo, contactEmail: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2">Contact Phone</label>
                    <input
                      type="text"
                      value={siteInfo.contactPhone}
                      onChange={(e) => setSiteInfo({ ...siteInfo, contactPhone: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2">Address (EN)</label>
                    <input
                      type="text"
                      value={siteInfo.address}
                      onChange={(e) => setSiteInfo({ ...siteInfo, address: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2">Address (KA)</label>
                    <input
                      type="text"
                      value={siteInfo.address_ka}
                      onChange={(e) => setSiteInfo({ ...siteInfo, address_ka: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2">Pricing Info (EN)</label>
                    <input
                      type="text"
                      value={siteInfo.pricingInfo}
                      onChange={(e) => setSiteInfo({ ...siteInfo, pricingInfo: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2">Pricing Info (KA)</label>
                    <input
                      type="text"
                      value={siteInfo.pricingInfo_ka}
                      onChange={(e) => setSiteInfo({ ...siteInfo, pricingInfo_ka: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-brand-dark ml-2">Logo URL</label>
                  <input
                    type="text"
                    value={siteInfo.logoUrl}
                    onChange={(e) => setSiteInfo({ ...siteInfo, logoUrl: e.target.value })}
                    className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-brand-dark ml-2">Favicon URL</label>
                  <input
                    type="text"
                    value={siteInfo.faviconUrl}
                    onChange={(e) => setSiteInfo({ ...siteInfo, faviconUrl: e.target.value })}
                    className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2">Primary Color (Hex)</label>
                    <input
                      type="text"
                      value={siteInfo.primaryColor}
                      onChange={(e) => setSiteInfo({ ...siteInfo, primaryColor: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2">Font Family</label>
                    <select
                      value={siteInfo.fontFamily}
                      onChange={(e) => setSiteInfo({ ...siteInfo, fontFamily: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary transition-all"
                    >
                      <option value="Inter">Inter (Sans)</option>
                      <option value="Playfair Display">Playfair Display (Serif)</option>
                      <option value="Space Grotesk">Space Grotesk (Modern)</option>
                      <option value="JetBrains Mono">JetBrains Mono (Technical)</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-4 pt-4 border-t border-black/5">
                  <h3 className="text-sm font-bold text-brand-dark ml-2">Social Links</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Facebook URL"
                      value={siteInfo.socialLinks.facebook}
                      onChange={(e) => setSiteInfo({ ...siteInfo, socialLinks: { ...siteInfo.socialLinks, facebook: e.target.value } })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-3 px-6 text-sm focus:ring-2 focus:ring-brand-primary transition-all"
                    />
                    <input
                      type="text"
                      placeholder="Instagram URL"
                      value={siteInfo.socialLinks.instagram}
                      onChange={(e) => setSiteInfo({ ...siteInfo, socialLinks: { ...siteInfo.socialLinks, instagram: e.target.value } })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-3 px-6 text-sm focus:ring-2 focus:ring-brand-primary transition-all"
                    />
                    <input
                      type="text"
                      placeholder="Twitter URL"
                      value={siteInfo.socialLinks.twitter}
                      onChange={(e) => setSiteInfo({ ...siteInfo, socialLinks: { ...siteInfo.socialLinks, twitter: e.target.value } })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-3 px-6 text-sm focus:ring-2 focus:ring-brand-primary transition-all"
                    />
                    <input
                      type="text"
                      placeholder="LinkedIn URL"
                      value={siteInfo.socialLinks.linkedin}
                      onChange={(e) => setSiteInfo({ ...siteInfo, socialLinks: { ...siteInfo.socialLinks, linkedin: e.target.value } })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-3 px-6 text-sm focus:ring-2 focus:ring-brand-primary transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'services' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-brand-dark">Manage Services</h2>
              <button
                onClick={() => setEditingService({ 
                  title_en: '', title_ka: '', 
                  description_en: '', description_ka: '', 
                  icon: 'Stethoscope', 
                  longDescription_en: '', longDescription_ka: '', 
                  benefits_en: [], benefits_ka: [], 
                  process: [] 
                })}
                className="bg-brand-primary text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2"
              >
                <Plus className="w-5 h-5" /> Add Service
              </button>
            </div>

            {editingService && (
              <div className="bg-white p-8 rounded-[32px] border border-black/5 shadow-lg space-y-6">
                <h3 className="text-xl font-bold">{editingService.id ? 'Edit' : 'New'} Service</h3>
                <form onSubmit={handleSaveService} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Title (EN)</label>
                      <input
                        type="text"
                        required
                        value={editingService.title_en || ''}
                        onChange={(e) => setEditingService({ ...editingService, title_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Title (KA)</label>
                      <input
                        type="text"
                        required
                        value={editingService.title_ka || ''}
                        onChange={(e) => setEditingService({ ...editingService, title_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold">Icon URL</label>
                    <input
                      type="text"
                      required
                      value={editingService.icon}
                      onChange={(e) => setEditingService({ ...editingService, icon: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Short Description (EN)</label>
                      <input
                        type="text"
                        required
                        value={editingService.description_en || ''}
                        onChange={(e) => setEditingService({ ...editingService, description_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Short Description (KA)</label>
                      <input
                        type="text"
                        required
                        value={editingService.description_ka || ''}
                        onChange={(e) => setEditingService({ ...editingService, description_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Long Description (EN)</label>
                      <textarea
                        rows={4}
                        value={editingService.longDescription_en || ''}
                        onChange={(e) => setEditingService({ ...editingService, longDescription_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4 resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Long Description (KA)</label>
                      <textarea
                        rows={4}
                        value={editingService.longDescription_ka || ''}
                        onChange={(e) => setEditingService({ ...editingService, longDescription_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4 resize-none"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-bold">Benefits</label>
                      <button
                        type="button"
                        onClick={() => setEditingService({ 
                          ...editingService, 
                          benefits_en: [...(editingService.benefits_en || []), ''],
                          benefits_ka: [...(editingService.benefits_ka || []), '']
                        })}
                        className="text-brand-primary text-xs font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Add Benefit
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(editingService.benefits_en || []).map((benefit: string, idx: number) => (
                        <div key={`en-${idx}`} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Benefit (EN)"
                            value={benefit}
                            onChange={(e) => {
                              const newBenefits = [...editingService.benefits_en];
                              newBenefits[idx] = e.target.value;
                              setEditingService({ ...editingService, benefits_en: newBenefits });
                            }}
                            className="flex-1 bg-brand-bg border-none rounded-xl py-2 px-4 text-sm"
                          />
                        </div>
                      ))}
                      {(editingService.benefits_ka || []).map((benefit: string, idx: number) => (
                        <div key={`ka-${idx}`} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="სარგებელი (KA)"
                            value={benefit}
                            onChange={(e) => {
                              const newBenefits = [...editingService.benefits_ka];
                              newBenefits[idx] = e.target.value;
                              setEditingService({ ...editingService, benefits_ka: newBenefits });
                            }}
                            className="flex-1 bg-brand-bg border-none rounded-xl py-2 px-4 text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-bold">Process Steps</label>
                      <button
                        type="button"
                        onClick={() => setEditingService({ ...editingService, process: [...(editingService.process || []), { title: '', desc: '' }] })}
                        className="text-brand-primary text-xs font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Add Step
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      {(editingService.process || []).map((step: any, idx: number) => (
                        <div key={idx} className="p-4 bg-brand-bg rounded-2xl space-y-4 relative">
                          <button
                            type="button"
                            onClick={() => {
                              const newProcess = editingService.process.filter((_: any, i: number) => i !== idx);
                              setEditingService({ ...editingService, process: newProcess });
                            }}
                            className="absolute top-2 right-2 p-1 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-brand-muted uppercase">Step Title (EN)</label>
                              <input
                                type="text"
                                placeholder="Step Title (EN)"
                                value={step.title_en || ''}
                                onChange={(e) => {
                                  const newProcess = [...editingService.process];
                                  newProcess[idx].title_en = e.target.value;
                                  setEditingService({ ...editingService, process: newProcess });
                                }}
                                className="w-full bg-white border-none rounded-lg py-2 px-3 text-sm font-bold"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-brand-muted uppercase">Step Title (KA)</label>
                              <input
                                type="text"
                                placeholder="ნაბიჯის სათაური (KA)"
                                value={step.title_ka || ''}
                                onChange={(e) => {
                                  const newProcess = [...editingService.process];
                                  newProcess[idx].title_ka = e.target.value;
                                  setEditingService({ ...editingService, process: newProcess });
                                }}
                                className="w-full bg-white border-none rounded-lg py-2 px-3 text-sm font-bold"
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-brand-muted uppercase">Description (EN)</label>
                              <textarea
                                placeholder="Step Description (EN)"
                                rows={2}
                                value={step.desc_en || ''}
                                onChange={(e) => {
                                  const newProcess = [...editingService.process];
                                  newProcess[idx].desc_en = e.target.value;
                                  setEditingService({ ...editingService, process: newProcess });
                                }}
                                className="w-full bg-white border-none rounded-lg py-2 px-3 text-sm resize-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-brand-muted uppercase">Description (KA)</label>
                              <textarea
                                placeholder="ნაბიჯის აღწერა (KA)"
                                rows={2}
                                value={step.desc_ka || ''}
                                onChange={(e) => {
                                  const newProcess = [...editingService.process];
                                  newProcess[idx].desc_ka = e.target.value;
                                  setEditingService({ ...editingService, process: newProcess });
                                }}
                                className="w-full bg-white border-none rounded-lg py-2 px-3 text-sm resize-none"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button type="submit" className="bg-brand-primary text-white px-8 py-3 rounded-xl font-bold">Save</button>
                    <button type="button" onClick={() => setEditingService(null)} className="bg-brand-bg text-brand-muted px-8 py-3 rounded-xl font-bold">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {allServices.filter(s => (s.title_en || s.title || '').toLowerCase().includes(searchQuery.toLowerCase())).map(s => (
                <div key={s.id} className="bg-white p-6 rounded-3xl border border-black/5 shadow-sm flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-brand-dark">{format(s, 'title')}</h4>
                    <p className="text-xs text-brand-muted">{format(s, 'description').substring(0, 50)}...</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingService(s)} className="p-2 text-brand-primary hover:bg-brand-bg rounded-lg"><Settings className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete('services', s.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'team' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-brand-dark">Manage Team</h2>
              <button
                onClick={() => setEditingMember({ 
                  name_en: '', name_ka: '', 
                  role_en: '', role_ka: '', 
                  email: '', phone: '',
                  department_en: '', department_ka: '',
                  image: '', 
                  bio_en: '', bio_ka: '', 
                  education_en: '', education_ka: '', 
                  specialties_en: [], specialties_ka: [] 
                })}
                className="bg-brand-primary text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2"
              >
                <Plus className="w-5 h-5" /> Add Member
              </button>
            </div>

            {editingMember && (
              <div className="bg-white p-8 rounded-[32px] border border-black/5 shadow-lg space-y-6">
                <h3 className="text-xl font-bold">{editingMember.id ? 'Edit' : 'New'} Member</h3>
                <form onSubmit={handleSaveMember} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Name (EN)</label>
                      <input
                        type="text"
                        required
                        value={editingMember.name_en || ''}
                        onChange={(e) => setEditingMember({ ...editingMember, name_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Name (KA)</label>
                      <input
                        type="text"
                        required
                        value={editingMember.name_ka || ''}
                        onChange={(e) => setEditingMember({ ...editingMember, name_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Role (EN)</label>
                      <input
                        type="text"
                        required
                        value={editingMember.role_en || ''}
                        onChange={(e) => setEditingMember({ ...editingMember, role_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Role (KA)</label>
                      <input
                        type="text"
                        required
                        value={editingMember.role_ka || ''}
                        onChange={(e) => setEditingMember({ ...editingMember, role_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Email</label>
                      <input
                        type="email"
                        value={editingMember.email || ''}
                        onChange={(e) => setEditingMember({ ...editingMember, email: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Phone</label>
                      <input
                        type="text"
                        value={editingMember.phone || ''}
                        onChange={(e) => setEditingMember({ ...editingMember, phone: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Department (EN)</label>
                      <input
                        type="text"
                        value={editingMember.department_en || ''}
                        onChange={(e) => setEditingMember({ ...editingMember, department_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Department (KA)</label>
                      <input
                        type="text"
                        value={editingMember.department_ka || ''}
                        onChange={(e) => setEditingMember({ ...editingMember, department_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-sm font-bold">Image URL</label>
                    <input
                      type="text"
                      required
                      value={editingMember.image}
                      onChange={(e) => setEditingMember({ ...editingMember, image: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Bio (EN)</label>
                      <textarea
                        rows={4}
                        value={editingMember.bio_en || ''}
                        onChange={(e) => setEditingMember({ ...editingMember, bio_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4 resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Bio (KA)</label>
                      <textarea
                        rows={4}
                        value={editingMember.bio_ka || ''}
                        onChange={(e) => setEditingMember({ ...editingMember, bio_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4 resize-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Education (EN)</label>
                      <input
                        type="text"
                        value={editingMember.education_en || ''}
                        onChange={(e) => setEditingMember({ ...editingMember, education_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Education (KA)</label>
                      <input
                        type="text"
                        value={editingMember.education_ka || ''}
                        onChange={(e) => setEditingMember({ ...editingMember, education_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2 space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-bold">Specialties</label>
                      <button
                        type="button"
                        onClick={() => setEditingMember({ 
                          ...editingMember, 
                          specialties_en: [...(editingMember.specialties_en || []), ''],
                          specialties_ka: [...(editingMember.specialties_ka || []), '']
                        })}
                        className="text-brand-primary text-xs font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Add Specialty
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(editingMember.specialties_en || []).map((spec: string, idx: number) => (
                        <div key={`en-${idx}`} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Specialty (EN)"
                            value={spec}
                            onChange={(e) => {
                              const newSpecs = [...editingMember.specialties_en];
                              newSpecs[idx] = e.target.value;
                              setEditingMember({ ...editingMember, specialties_en: newSpecs });
                            }}
                            className="flex-1 bg-brand-bg border-none rounded-xl py-2 px-4 text-sm"
                          />
                        </div>
                      ))}
                      {(editingMember.specialties_ka || []).map((spec: string, idx: number) => (
                        <div key={`ka-${idx}`} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="სპეციალობა (KA)"
                            value={spec}
                            onChange={(e) => {
                              const newSpecs = [...editingMember.specialties_ka];
                              newSpecs[idx] = e.target.value;
                              setEditingMember({ ...editingMember, specialties_ka: newSpecs });
                            }}
                            className="flex-1 bg-brand-bg border-none rounded-xl py-2 px-4 text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button type="submit" className="bg-brand-primary text-white px-8 py-3 rounded-xl font-bold">Save</button>
                    <button type="button" onClick={() => setEditingMember(null)} className="bg-brand-bg text-brand-muted px-8 py-3 rounded-xl font-bold">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {allTeam.filter(m => (m.name_en || m.name || '').toLowerCase().includes(searchQuery.toLowerCase())).map(m => (
                <div key={m.id} className="bg-white p-6 rounded-3xl border border-black/5 shadow-sm flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <img src={m.image} className="w-12 h-12 rounded-full object-cover" alt="" />
                    <div>
                      <h4 className="font-bold text-brand-dark">{format(m, 'name')}</h4>
                      <p className="text-xs text-brand-muted">{format(m, 'role')}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingMember(m)} className="p-2 text-brand-primary hover:bg-brand-bg rounded-lg"><Settings className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete('team', m.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'vacancies' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-brand-dark">Manage Vacancies</h2>
              <button
                onClick={() => setEditingVacancy({ 
                  title_en: '', title_ka: '', 
                  type: 'Full-time', 
                  description_en: '', description_ka: '', 
                  requirements_en: [], requirements_ka: [],
                  responsibilities_en: [], responsibilities_ka: []
                })}
                className="bg-brand-primary text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2"
              >
                <Plus className="w-5 h-5" /> Post Vacancy
              </button>
            </div>

            {editingVacancy && (
              <div className="bg-white p-8 rounded-[32px] border border-black/5 shadow-lg space-y-6">
                <h3 className="text-xl font-bold">{editingVacancy.id ? 'Edit' : 'New'} Vacancy</h3>
                <form onSubmit={handleSaveVacancy} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Job Title (EN)</label>
                      <input
                        type="text"
                        required
                        value={editingVacancy.title_en || ''}
                        onChange={(e) => setEditingVacancy({ ...editingVacancy, title_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Job Title (KA)</label>
                      <input
                        type="text"
                        required
                        value={editingVacancy.title_ka || ''}
                        onChange={(e) => setEditingVacancy({ ...editingVacancy, title_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold">Type</label>
                    <select
                      value={editingVacancy.type}
                      onChange={(e) => setEditingVacancy({ ...editingVacancy, type: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-xl py-3 px-4"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Description (EN)</label>
                      <textarea
                        rows={4}
                        required
                        value={editingVacancy.description_en || ''}
                        onChange={(e) => setEditingVacancy({ ...editingVacancy, description_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4 resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold">Description (KA)</label>
                      <textarea
                        rows={4}
                        required
                        value={editingVacancy.description_ka || ''}
                        onChange={(e) => setEditingVacancy({ ...editingVacancy, description_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-xl py-3 px-4 resize-none"
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2 space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-bold">Requirements</label>
                      <button
                        type="button"
                        onClick={() => setEditingVacancy({ 
                          ...editingVacancy, 
                          requirements_en: [...(editingVacancy.requirements_en || []), ''],
                          requirements_ka: [...(editingVacancy.requirements_ka || []), '']
                        })}
                        className="text-brand-primary text-xs font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Add Requirement
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(editingVacancy.requirements_en || []).map((req: string, idx: number) => (
                        <div key={`en-${idx}`} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Requirement (EN)"
                            value={req}
                            onChange={(e) => {
                              const newReqs = [...editingVacancy.requirements_en];
                              newReqs[idx] = e.target.value;
                              setEditingVacancy({ ...editingVacancy, requirements_en: newReqs });
                            }}
                            className="flex-1 bg-brand-bg border-none rounded-xl py-2 px-4 text-sm"
                          />
                        </div>
                      ))}
                      {(editingVacancy.requirements_ka || []).map((req: string, idx: number) => (
                        <div key={`ka-${idx}`} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="მოთხოვნა (KA)"
                            value={req}
                            onChange={(e) => {
                              const newReqs = [...editingVacancy.requirements_ka];
                              newReqs[idx] = e.target.value;
                              setEditingVacancy({ ...editingVacancy, requirements_ka: newReqs });
                            }}
                            className="flex-1 bg-brand-bg border-none rounded-xl py-2 px-4 text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-bold">Responsibilities</label>
                      <button
                        type="button"
                        onClick={() => setEditingVacancy({ 
                          ...editingVacancy, 
                          responsibilities_en: [...(editingVacancy.responsibilities_en || []), ''],
                          responsibilities_ka: [...(editingVacancy.responsibilities_ka || []), '']
                        })}
                        className="text-brand-primary text-xs font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Add Responsibility
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(editingVacancy.responsibilities_en || []).map((resp: string, idx: number) => (
                        <div key={`en-${idx}`} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Responsibility (EN)"
                            value={resp}
                            onChange={(e) => {
                              const newResps = [...editingVacancy.responsibilities_en];
                              newResps[idx] = e.target.value;
                              setEditingVacancy({ ...editingVacancy, responsibilities_en: newResps });
                            }}
                            className="flex-1 bg-brand-bg border-none rounded-xl py-2 px-4 text-sm"
                          />
                        </div>
                      ))}
                      {(editingVacancy.responsibilities_ka || []).map((resp: string, idx: number) => (
                        <div key={`ka-${idx}`} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="მოვალეობა (KA)"
                            value={resp}
                            onChange={(e) => {
                              const newResps = [...editingVacancy.responsibilities_ka];
                              newResps[idx] = e.target.value;
                              setEditingVacancy({ ...editingVacancy, responsibilities_ka: newResps });
                            }}
                            className="flex-1 bg-brand-bg border-none rounded-xl py-2 px-4 text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button type="submit" className="bg-brand-primary text-white px-8 py-3 rounded-xl font-bold">Publish</button>
                    <button type="button" onClick={() => setEditingVacancy(null)} className="bg-brand-bg text-brand-muted px-8 py-3 rounded-xl font-bold">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6">
              {allVacancies.filter(v => (v.title_en || v.title || '').toLowerCase().includes(searchQuery.toLowerCase())).map(v => (
                <div key={v.id} className="bg-white p-6 rounded-3xl border border-black/5 shadow-sm flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-brand-dark">{format(v, 'title')}</h4>
                    <p className="text-sm text-brand-muted">{v.type} • Posted on {new Date(v.postedAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingVacancy(v)} className="p-2 text-brand-primary hover:bg-brand-bg rounded-lg"><Settings className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete('vacancies', v.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'pages' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-brand-dark">Manage Page Content</h2>
              <div className="flex gap-2">
                {['home', 'about', 'contact', 'careers'].map(p => (
                  <button
                    key={p}
                    onClick={() => {
                      const existing = allPages.find(page => page.id === p);
                      if (existing) {
                        setEditingPage(existing);
                      } else {
                        handleCreatePage(p);
                      }
                    }}
                    className="px-4 py-2 bg-brand-bg text-brand-dark rounded-xl text-sm font-bold hover:bg-brand-primary hover:text-white transition-all"
                  >
                    Edit {p.charAt(0).toUpperCase() + p.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {editingPage && (
              <div className="bg-white p-10 rounded-[40px] border border-black/5 shadow-lg space-y-8">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-bold text-brand-dark">Editing: {editingPage.id.toUpperCase()}</h3>
                  <button onClick={() => setEditingPage(null)} className="text-brand-muted hover:text-brand-dark"><XCircle className="w-6 h-6" /></button>
                </div>

                <form onSubmit={handleSavePage} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2">Page Title (EN)</label>
                      <input
                        type="text"
                        value={editingPage.title_en || ''}
                        onChange={(e) => setEditingPage({ ...editingPage, title_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2">Page Title (KA)</label>
                      <input
                        type="text"
                        value={editingPage.title_ka || ''}
                        onChange={(e) => setEditingPage({ ...editingPage, title_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2">Subtitle (EN)</label>
                      <input
                        type="text"
                        value={editingPage.subtitle_en || ''}
                        onChange={(e) => setEditingPage({ ...editingPage, subtitle_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2">Subtitle (KA)</label>
                      <input
                        type="text"
                        value={editingPage.subtitle_ka || ''}
                        onChange={(e) => setEditingPage({ ...editingPage, subtitle_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2">Hero Image URL</label>
                      <input
                        type="text"
                        value={editingPage.heroImage || ''}
                        onChange={(e) => setEditingPage({ ...editingPage, heroImage: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2">Hero Video URL (Optional)</label>
                      <input
                        type="text"
                        value={editingPage.heroVideo || ''}
                        onChange={(e) => setEditingPage({ ...editingPage, heroVideo: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2">Main Description (EN)</label>
                      <textarea
                        rows={4}
                        value={editingPage.description_en || ''}
                        onChange={(e) => setEditingPage({ ...editingPage, description_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2">Main Description (KA)</label>
                      <textarea
                        rows={4}
                        value={editingPage.description_ka || ''}
                        onChange={(e) => setEditingPage({ ...editingPage, description_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary resize-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h4 className="text-lg font-bold text-brand-dark">Sections</h4>
                      <button
                        type="button"
                        onClick={() => setEditingPage({
                          ...editingPage,
                          sections: [...(editingPage.sections || []), { id: Date.now().toString(), title_en: '', title_ka: '', content_en: '', content_ka: '', image: '', type: 'content', layout: 'left' }]
                        })}
                        className="text-brand-primary font-bold flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" /> Add Section
                      </button>
                    </div>

                    <div className="space-y-6">
                      {(editingPage.sections || []).map((section: any, idx: number) => (
                        <div key={section.id} className="p-6 bg-brand-bg rounded-3xl border border-black/5 space-y-4 relative">
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-4">
                              <h4 className="font-bold text-brand-dark">Section {idx + 1}</h4>
                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => {
                                    const newSections = [...editingPage.sections];
                                    [newSections[idx], newSections[idx - 1]] = [newSections[idx - 1], newSections[idx]];
                                    setEditingPage({ ...editingPage, sections: newSections });
                                  }}
                                  className="p-1 text-brand-muted hover:text-brand-primary disabled:opacity-30"
                                >
                                  ↑
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === editingPage.sections.length - 1}
                                  onClick={() => {
                                    const newSections = [...editingPage.sections];
                                    [newSections[idx], newSections[idx + 1]] = [newSections[idx + 1], newSections[idx]];
                                    setEditingPage({ ...editingPage, sections: newSections });
                                  }}
                                  className="p-1 text-brand-muted hover:text-brand-primary disabled:opacity-30"
                                >
                                  ↓
                                </button>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <select
                                value={section.type || 'content'}
                                onChange={(e) => {
                                  const newSections = [...editingPage.sections];
                                  newSections[idx].type = e.target.value;
                                  setEditingPage({ ...editingPage, sections: newSections });
                                }}
                                className="bg-white border border-black/5 rounded-lg text-xs px-2 py-1"
                              >
                                <option value="content">Content</option>
                                <option value="team">Team Grid</option>
                                <option value="services">Services Grid</option>
                                <option value="booking">Booking Form</option>
                              </select>
                              <select
                                value={section.layout || 'left'}
                                onChange={(e) => {
                                  const newSections = [...editingPage.sections];
                                  newSections[idx].layout = e.target.value;
                                  setEditingPage({ ...editingPage, sections: newSections });
                                }}
                                className="bg-white border border-black/5 rounded-lg text-xs px-2 py-1"
                              >
                                <option value="left">Image Left</option>
                                <option value="right">Image Right</option>
                                <option value="center">Center</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  const newSections = [...editingPage.sections];
                                  newSections.splice(idx, 1);
                                  setEditingPage({ ...editingPage, sections: newSections });
                                }}
                                className="text-red-500 hover:bg-red-50 p-2 rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          {(!section.type || section.type === 'content') ? (
                            <>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-brand-muted uppercase ml-2">Title (EN)</label>
                              <input
                                type="text"
                                placeholder="Section Title (EN)"
                                value={section.title_en || ''}
                                onChange={(e) => {
                                  const newSections = [...editingPage.sections];
                                  newSections[idx].title_en = e.target.value;
                                  setEditingPage({ ...editingPage, sections: newSections });
                                }}
                                className="w-full bg-white border-none rounded-xl py-3 px-4"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-brand-muted uppercase ml-2">Title (KA)</label>
                              <input
                                type="text"
                                placeholder="სექციის სათაური (KA)"
                                value={section.title_ka || ''}
                                onChange={(e) => {
                                  const newSections = [...editingPage.sections];
                                  newSections[idx].title_ka = e.target.value;
                                  setEditingPage({ ...editingPage, sections: newSections });
                                }}
                                className="w-full bg-white border-none rounded-xl py-3 px-4"
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-brand-muted uppercase ml-2">Image URL</label>
                            <input
                              type="text"
                              placeholder="Image URL"
                              value={section.image}
                              onChange={(e) => {
                                const newSections = [...editingPage.sections];
                                newSections[idx].image = e.target.value;
                                setEditingPage({ ...editingPage, sections: newSections });
                              }}
                              className="w-full bg-white border-none rounded-xl py-3 px-4"
                            />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-brand-muted uppercase ml-2">Content (EN)</label>
                              <textarea
                                placeholder="Section Content (EN)"
                                rows={3}
                                value={section.content_en || ''}
                                onChange={(e) => {
                                  const newSections = [...editingPage.sections];
                                  newSections[idx].content_en = e.target.value;
                                  setEditingPage({ ...editingPage, sections: newSections });
                                }}
                                className="w-full bg-white border-none rounded-xl py-3 px-4 resize-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-brand-muted uppercase ml-2">Content (KA)</label>
                              <textarea
                                placeholder="სექციის შინაარსი (KA)"
                                rows={3}
                                value={section.content_ka || ''}
                                onChange={(e) => {
                                  const newSections = [...editingPage.sections];
                                  newSections[idx].content_ka = e.target.value;
                                  setEditingPage({ ...editingPage, sections: newSections });
                                }}
                                className="w-full bg-white border-none rounded-xl py-3 px-4 resize-none"
                              />
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="p-8 bg-white/50 rounded-2xl text-center space-y-2">
                          <div className="text-sm font-bold text-brand-dark uppercase tracking-widest">
                            {section.type} Section
                          </div>
                          <p className="text-xs text-brand-muted">
                            This section will automatically render the {section.type} component with live data.
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

                  <div className="flex gap-4">
                    <button type="submit" className="bg-brand-primary text-white px-10 py-4 rounded-2xl font-bold shadow-lg shadow-brand-primary/20">Save Page Content</button>
                    <button type="button" onClick={() => setEditingPage(null)} className="bg-brand-bg text-brand-muted px-10 py-4 rounded-2xl font-bold">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            {!editingPage && (
              <div className="bg-white p-12 rounded-[40px] text-center border border-black/5">
                <p className="text-brand-muted">Select a page above to edit its content.</p>
              </div>
            )}
          </div>
        )}
        {activeTab === 'pricing' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-brand-dark">Manage Pricing Plans</h2>
              <button
                onClick={() => setEditingPricing({ 
                  name_en: '', name_ka: '', 
                  price: '', 
                  description_en: '', description_ka: '', 
                  features_en: [], features_ka: [], 
                  cta_en: 'Get Started', cta_ka: 'დაწყება', 
                  popular: false, 
                  order: allPricing.length 
                })}
                className="bg-brand-primary text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-brand-primary/20"
              >
                <Plus className="w-5 h-5" /> Add Plan
              </button>
            </div>

            {editingPricing && (
              <div className="bg-white p-10 rounded-[40px] border border-black/5 shadow-lg">
                <form onSubmit={handleSavePricing} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2">Plan Name (EN)</label>
                      <input
                        type="text"
                        required
                        value={editingPricing.name_en || ''}
                        onChange={(e) => setEditingPricing({ ...editingPricing, name_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2">Plan Name (KA)</label>
                      <input
                        type="text"
                        required
                        value={editingPricing.name_ka || ''}
                        onChange={(e) => setEditingPricing({ ...editingPricing, name_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-brand-dark ml-2">Price (e.g. 99)</label>
                    <input
                      type="text"
                      required
                      value={editingPricing.price}
                      onChange={(e) => setEditingPricing({ ...editingPricing, price: e.target.value })}
                      className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2">Description (EN)</label>
                      <textarea
                        required
                        rows={3}
                        value={editingPricing.description_en || ''}
                        onChange={(e) => setEditingPricing({ ...editingPricing, description_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2">Description (KA)</label>
                      <textarea
                        required
                        rows={3}
                        value={editingPricing.description_ka || ''}
                        onChange={(e) => setEditingPricing({ ...editingPricing, description_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary resize-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2">CTA Button Text (EN)</label>
                      <input
                        type="text"
                        required
                        value={editingPricing.cta_en || ''}
                        onChange={(e) => setEditingPricing({ ...editingPricing, cta_en: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-brand-dark ml-2">CTA Button Text (KA)</label>
                      <input
                        type="text"
                        required
                        value={editingPricing.cta_ka || ''}
                        onChange={(e) => setEditingPricing({ ...editingPricing, cta_ka: e.target.value })}
                        className="w-full bg-brand-bg border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-brand-primary"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 px-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingPricing.popular}
                        onChange={(e) => setEditingPricing({ ...editingPricing, popular: e.target.checked })}
                        className="w-5 h-5 rounded border-black/5 text-brand-primary focus:ring-brand-primary"
                      />
                      <span className="text-sm font-bold text-brand-dark">Mark as Popular</span>
                    </label>
                  </div>

                  <div className="md:col-span-2 space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-bold text-brand-dark ml-2">Features</label>
                      <button
                        type="button"
                        onClick={() => setEditingPricing({ 
                          ...editingPricing, 
                          features_en: [...(editingPricing.features_en || []), ''],
                          features_ka: [...(editingPricing.features_ka || []), '']
                        })}
                        className="text-brand-primary text-xs font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Add Feature
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(editingPricing.features_en || []).map((feature: string, idx: number) => (
                        <div key={`en-${idx}`} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Feature (EN)"
                            value={feature}
                            onChange={(e) => {
                              const newFeatures = [...editingPricing.features_en];
                              newFeatures[idx] = e.target.value;
                              setEditingPricing({ ...editingPricing, features_en: newFeatures });
                            }}
                            className="flex-1 bg-brand-bg border-none rounded-xl py-3 px-4 text-sm"
                          />
                        </div>
                      ))}
                      {(editingPricing.features_ka || []).map((feature: string, idx: number) => (
                        <div key={`ka-${idx}`} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="ფუნქცია (KA)"
                            value={feature}
                            onChange={(e) => {
                              const newFeatures = [...editingPricing.features_ka];
                              newFeatures[idx] = e.target.value;
                              setEditingPricing({ ...editingPricing, features_ka: newFeatures });
                            }}
                            className="flex-1 bg-brand-bg border-none rounded-xl py-3 px-4 text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button type="submit" className="bg-brand-primary text-white px-10 py-4 rounded-2xl font-bold shadow-lg shadow-brand-primary/20">Save Plan</button>
                    <button type="button" onClick={() => setEditingPricing(null)} className="bg-brand-bg text-brand-muted px-10 py-4 rounded-2xl font-bold">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {allPricing.map(plan => (
                <div key={plan.id} className={`bg-white p-8 rounded-[40px] border ${plan.popular ? 'border-brand-primary' : 'border-black/5'} shadow-sm space-y-6 relative`}>
                  {plan.popular && (
                    <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-brand-primary text-white px-6 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                      Most Popular
                    </span>
                  )}
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-brand-dark">{format(plan, 'name')}</h3>
                      <p className="text-brand-muted text-sm">{format(plan, 'description')}</p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => setEditingPricing(plan)} className="p-2 text-brand-primary hover:bg-brand-bg rounded-lg"><Settings className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete('pricing_plans', plan.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-brand-dark">${plan.price}</span>
                    <span className="text-brand-muted">/month</span>
                  </div>
                  <ul className="space-y-3">
                    {(plan.features_ka && language === 'ka' ? plan.features_ka : plan.features_en || plan.features || []).map((f: string, i: number) => (
                      <li key={i} className="flex items-center gap-3 text-sm text-brand-muted">
                        <CheckCircle2 className="w-4 h-4 text-brand-primary" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
