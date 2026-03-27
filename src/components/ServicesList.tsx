import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import { useTranslation } from 'react-i18next'; // i18next გჭირდება ენებისთვის

interface Service {
  id: string;
  title_ka: string;
  title_en: string;
  description_ka: string;
  description_en: string;
  icon: string;
}

export const ServicesList = () => {
  const [services, setServices] = useState<Service[]>([]);
  const { i18n } = useTranslation();
  const currentLang = i18n.language; // 'ka' ან 'en'

  useEffect(() => {
    const fetchServices = async () => {
      const querySnapshot = await getDocs(collection(db, "services"));
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Service[];
      setServices(data);
    };
    fetchServices();
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4">
      {services.map((service) => (
        <div key={service.id} className="border p-6 rounded-lg shadow-sm bg-white">
          <div className="text-4xl mb-4">{service.icon}</div>
          <h3 className="text-xl font-bold mb-2">
            {currentLang === 'ka' ? service.title_ka : service.title_en}
          </h3>
          <p className="text-gray-600 mb-4">
            {currentLang === 'ka' ? service.description_ka : service.description_en}
          </p>
          <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
            {currentLang === 'ka' ? 'დაჯავშნა' : 'Book Now'}
          </button>
        </div>
      ))}
    </div>
  );
};