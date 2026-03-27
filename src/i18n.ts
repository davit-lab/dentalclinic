import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  ka: {
    translation: {
      nav: {
        home: 'მთავარი',
        services: 'სერვისები',
        team: 'გუნდი',
        pricing: 'ფასები',
        contact: 'კონტაქტი',
        admin: 'ადმინი',
        book_now: 'ჩაწერა'
      },
      hero: {
        title: 'თქვენი ღიმილი ჩვენი პრიორიტეტია',
        subtitle: 'პროფესიონალური სტომატოლოგიური მომსახურება თანამედროვე ტექნოლოგიებით.',
        cta: 'ჩაეწერეთ ახლავე'
      },
      footer: {
        about: 'ჩვენს შესახებ',
        links: 'სწრაფი ლინკები',
        contact: 'კონტაქტი',
        rights: 'ყველა უფლება დაცულია'
      },
      common: {
        loading: 'იტვირთება...',
        error: 'დაფიქსირდა შეცდომა',
        save: 'შენახვა',
        cancel: 'გაუქმება',
        delete: 'წაშლა'
      }
    }
  },
  en: {
    translation: {
      nav: {
        home: 'Home',
        services: 'Services',
        team: 'Team',
        pricing: 'Pricing',
        contact: 'Contact',
        admin: 'Admin',
        book_now: 'Book Now'
      },
      hero: {
        title: 'Your Smile is Our Priority',
        subtitle: 'Professional dental services with modern technology.',
        cta: 'Book Now'
      },
      footer: {
        about: 'About Us',
        links: 'Quick Links',
        contact: 'Contact',
        rights: 'All rights reserved'
      },
      common: {
        loading: 'Loading...',
        error: 'An error occurred',
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete'
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'ka',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
