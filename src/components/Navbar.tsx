import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { ChevronDown, Menu, X, User, LogOut, Globe } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/src/lib/utils';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { useSiteInfo } from '../hooks/useSiteInfo';

const NAV_LINKS = [
  { en: 'Home', ka: 'მთავარი', href: '/' },
  { en: 'About', ka: 'ჩვენს შესახებ', href: '/about' },
  { en: 'Services', ka: 'სერვისები', href: '/services' },
  { en: 'Team', ka: 'გუნდი', href: '/dentists' },
  { en: 'Pricing', ka: 'ფასები', href: '/pricing' },
];

export default function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { user, profile } = useAuth();
  const { siteInfo } = useSiteInfo();

  const toggleLanguage = () => {
    setLanguage(language === 'ka' ? 'en' : 'ka');
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSignOut = async () => {
    await signOut(auth);
    setIsOpen(false);
  };

  const isAdmin = profile?.role === 'admin' || user?.email === 'academy@codezero.ge';
  const isMedic = profile?.role === 'medic';
  const dashboardPath = isAdmin ? '/admin' : (isMedic ? '/medic-dashboard' : '/dashboard');

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4',
        scrolled ? 'bg-white/80 backdrop-blur-md shadow-sm' : 'bg-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          {siteInfo.logoUrl ? (
            <img
              src={siteInfo.logoUrl}
              alt="Dental Logo"
              className="h-10 w-auto"
            />
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-primary rounded-lg" />
              <span className="font-bold text-brand-dark text-xl tracking-tighter">SmileClinic</span>
            </div>
          )}
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full px-2 py-1 relative">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-colors',
                location.pathname === link.href
                  ? 'text-brand-primary'
                  : 'text-brand-dark hover:text-brand-primary'
              )}
            >
              {t(link.en, link.ka)}
            </Link>
          ))}
          <div className="relative group">
            <button className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-brand-dark hover:text-brand-primary group-hover:text-brand-primary transition-colors">
              {t('All Pages', 'ყველა გვერდი')} <ChevronDown className="w-4 h-4 group-hover:rotate-180 transition-transform" />
            </button>
            
            {/* Dropdown Menu */}
            <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-black/5 p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0">
              {[
                { en: 'Careers', ka: 'კარიერა', href: '/careers' },
                { en: 'Contact', ka: 'კონტაქტი', href: '/contact' },
                { en: 'Pricing', ka: 'ფასები', href: '/pricing' },
                { en: 'Services', ka: 'სერვისები', href: '/services' },
                { en: 'Team', ka: 'გუნდი', href: '/dentists' },
                { en: 'About', ka: 'ჩვენს შესახებ', href: '/about' },
              ].map((subLink) => (
                <Link
                  key={subLink.href}
                  to={subLink.href}
                  className="block px-4 py-2.5 text-sm font-medium text-brand-dark hover:bg-brand-bg hover:text-brand-primary rounded-xl transition-all"
                >
                  {t(subLink.en, subLink.ka)}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Auth / CTA */}
        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-brand-bg text-brand-dark text-xs font-bold hover:bg-brand-primary hover:text-white transition-all"
          >
            <Globe className="w-4 h-4" />
            {language === 'ka' ? 'EN' : 'KA'}
          </button>
          {user ? (
            <div className="flex items-center gap-4">
              <Link
                to={dashboardPath}
                className="flex items-center gap-2 text-brand-dark font-bold text-sm hover:text-brand-primary transition-colors"
              >
                <User className="w-4 h-4" /> {profile?.name || t('Dashboard', 'პანელი')}
              </Link>
              <button
                onClick={handleSignOut}
                className="p-2 text-brand-muted hover:text-red-500 transition-colors"
                title={t('Sign Out', 'გამოსვლა')}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="text-brand-dark font-bold text-sm hover:text-brand-primary transition-colors"
            >
              {t('Sign In', 'ავტორიზაცია')}
            </Link>
          )}
          <Link
            to="/contact"
            className="bg-brand-dark text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-brand-primary transition-all"
          >
            {t('Book Now', 'დაჯავშნა')}
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden p-2 text-brand-dark"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-full left-0 right-0 bg-white shadow-xl p-6 flex flex-col gap-4 md:hidden"
        >
          {[...NAV_LINKS, { en: 'Careers', ka: 'კარიერა', href: '/careers' }].map((link) => (
            <Link
              key={link.href}
              to={link.href}
              onClick={() => setIsOpen(false)}
              className={cn(
                'text-lg font-medium',
                location.pathname === link.href ? 'text-brand-primary' : 'text-brand-dark'
              )}
            >
              {t(link.en, link.ka)}
            </Link>
          ))}
          <div className="pt-4 border-t border-black/5 flex flex-col gap-4">
            <button
              onClick={() => {
                toggleLanguage();
                setIsOpen(false);
              }}
              className="flex items-center gap-2 text-lg font-medium text-brand-dark"
            >
              <Globe className="w-5 h-5" />
              {language === 'ka' ? 'English' : 'ქართული'}
            </button>
            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setIsOpen(false)}
                  className="text-lg font-bold text-brand-primary flex items-center gap-2"
                >
                  <User className="w-5 h-5" /> {profile?.name || t('Dashboard', 'პანელი')}
                </Link>
                <button
                  onClick={handleSignOut}
                  className="text-lg font-medium text-red-500 flex items-center gap-2 text-left"
                >
                  <LogOut className="w-5 h-5" /> {t('Sign Out', 'გამოსვლა')}
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="text-lg font-bold text-brand-dark"
              >
                {t('Sign In', 'ავტორიზაცია')}
              </Link>
            )}
            <Link
              to="/contact"
              onClick={() => setIsOpen(false)}
              className="bg-brand-primary text-white text-center py-3 rounded-xl font-medium"
            >
              {t('Book Now', 'დაჯავშნა')}
            </Link>
          </div>
        </motion.div>
      )}
    </nav>
  );
}
