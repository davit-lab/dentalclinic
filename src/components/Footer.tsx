import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter, Linkedin, Mail } from 'lucide-react';
import { useSiteInfo } from '../hooks/useSiteInfo';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { siteInfo } = useSiteInfo();
  const { t, format } = useLanguage();

  return (
    <footer className="bg-brand-dark text-white pt-20 pb-10 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          {/* Logo & Info */}
          <div className="col-span-1">
            {siteInfo.logoUrl ? (
              <img
                src={siteInfo.logoUrl}
                alt="Dental Logo"
                className="h-10 w-auto mb-6"
              />
            ) : (
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-brand-primary rounded-lg" />
                <span className="font-bold text-white text-xl tracking-tighter">SmileClinic</span>
              </div>
            )}
            <p className="text-brand-muted text-sm leading-relaxed max-w-xs">
              {format(siteInfo, 'aboutText').substring(0, 100)}...
            </p>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="text-brand-muted text-sm font-semibold uppercase tracking-wider mb-6">{t('Company', 'კომპანია')}</h4>
            <ul className="space-y-4">
              <li><Link to="/" className="text-brand-bg/80 hover:text-brand-primary transition-colors">{t('Home', 'მთავარი')}</Link></li>
              <li><Link to="/about" className="text-brand-bg/80 hover:text-brand-primary transition-colors">{t('About Us', 'ჩვენს შესახებ')}</Link></li>
              <li><Link to="/pricing" className="text-brand-bg/80 hover:text-brand-primary transition-colors">{t('Pricing', 'ფასები')}</Link></li>
              <li><Link to="/contact" className="text-brand-bg/80 hover:text-brand-primary transition-colors">{t('Contact Us', 'კონტაქტი')}</Link></li>
            </ul>
          </div>

          {/* Services Links */}
          <div>
            <h4 className="text-brand-muted text-sm font-semibold uppercase tracking-wider mb-6">{t('Services', 'სერვისები')}</h4>
            <ul className="space-y-4">
              <li><Link to="/services" className="text-brand-bg/80 hover:text-brand-primary transition-colors">{t('All Services', 'ყველა სერვისი')}</Link></li>
              <li><Link to="/careers" className="text-brand-bg/80 hover:text-brand-primary transition-colors">{t('Careers', 'კარიერა')}</Link></li>
              <li><Link to="/dentists" className="text-brand-bg/80 hover:text-brand-primary transition-colors">{t('Our Team', 'ჩვენი გუნდი')}</Link></li>
            </ul>
          </div>

          {/* Socials */}
          <div className="grid grid-cols-2 gap-4">
            {siteInfo.socialLinks?.instagram && (
              <a href={siteInfo.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col justify-between hover:bg-white/10 transition-all aspect-square">
                <span className="text-sm font-medium">Instagram</span>
                <Instagram className="w-6 h-6" />
              </a>
            )}
            {siteInfo.socialLinks?.facebook && (
              <a href={siteInfo.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col justify-between hover:bg-white/10 transition-all aspect-square">
                <span className="text-sm font-medium">Facebook</span>
                <Facebook className="w-6 h-6" />
              </a>
            )}
            {siteInfo.socialLinks?.twitter && (
              <a href={siteInfo.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col justify-between hover:bg-white/10 transition-all aspect-square">
                <span className="text-sm font-medium">Twitter</span>
                <Twitter className="w-6 h-6" />
              </a>
            )}
            {siteInfo.socialLinks?.linkedin && (
              <a href={siteInfo.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col justify-between hover:bg-white/10 transition-all aspect-square">
                <span className="text-sm font-medium">LinkedIn</span>
                <Linkedin className="w-6 h-6" />
              </a>
            )}
            <a href={`mailto:${siteInfo.contactEmail}`} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col justify-between hover:bg-white/10 transition-all aspect-square col-span-2 h-auto aspect-auto">
              <span className="text-sm font-medium">{t('Mail', 'ფოსტა')}</span>
              <Mail className="w-6 h-6" />
            </a>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-brand-muted text-sm">
          <p>© {new Date().getFullYear()} SmileClinic. {t('All rights reserved', 'ყველა უფლება დაცულია')}</p>
          <p>{t('Designed by', 'დიზაინი')} <a href="#" className="text-white hover:text-brand-primary">academy@codezero.ge</a></p>
        </div>
      </div>
    </footer>
  );
}
