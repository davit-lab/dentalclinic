import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, User, CheckCircle2, XCircle, Mail, ClipboardList, ChevronRight, FileText, Pill, Stethoscope, LayoutDashboard } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useServices, useMessages, usePatientRecords } from '../hooks/useCollections';
import { format as formatDate } from 'date-fns';

export default function Dashboard() {
  const { profile } = useAuth();
  const { t, format } = useLanguage();
  const { services } = useServices();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'appointments' | 'messages' | 'records'>('appointments');
  const { messages } = useMessages(profile?.uid, 'received');
  const { records } = usePatientRecords(undefined, profile?.uid);

  useEffect(() => {
    if (!profile) return;

    const path = 'bookings';
    const q = query(
      collection(db, path),
      where('clientId', '==', profile.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile]);

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  const getServiceName = (id: string) => {
    const service = services.find(s => s.id === id);
    return format(service, 'title') || id;
  };

  return (
    <main className="min-h-screen pt-32 pb-24 px-6 bg-brand-bg">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-bold text-brand-dark tracking-tighter">
              {t('Hello', 'გამარჯობა')}, {profile?.name}
            </h1>
            <p className="text-brand-muted text-lg">
              {t('Manage your upcoming appointments and view medical records', 'მართეთ თქვენი მომავალი ვიზიტები და ნახეთ სამედიცინო ბარათები')}
            </p>
          </div>
        </div>

        <div className="flex gap-4 border-b border-black/5 pb-4 overflow-x-auto">
          {[
            { id: 'appointments', label: t('Appointments', 'ვიზიტები'), icon: Calendar },
            { id: 'records', label: t('Medical Records', 'სამედიცინო ბარათები'), icon: ClipboardList },
            { id: 'messages', label: t('Inbox', 'შეტყობინებები'), icon: Mail },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' 
                  : 'bg-white text-brand-muted hover:bg-gray-50'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
              {tab.id === 'messages' && messages.filter(m => !m.read).length > 0 && (
                <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                  {messages.filter(m => !m.read).length}
                </span>
              )}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'appointments' && (
            <motion.div
              key="appointments"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 gap-6"
            >
              {bookings.length === 0 ? (
                <div className="bg-white p-12 rounded-[40px] text-center space-y-4 border border-black/5">
                  <div className="w-20 h-20 bg-brand-bg rounded-3xl flex items-center justify-center mx-auto">
                    <Calendar className="w-10 h-10 text-brand-muted" />
                  </div>
                  <h3 className="text-2xl font-bold text-brand-dark">{t('No bookings found', 'ჯავშნები არ მოიძებნა')}</h3>
                  <p className="text-brand-muted">{t("You don't have any scheduled appointments at the moment.", "თქვენ ამჟამად არ გაქვთ დაგეგმილი ვიზიტები.")}</p>
                </div>
              ) : (
                bookings.map((booking, i) => (
                  <BookingCard key={booking.id} booking={booking} i={i} getServiceName={getServiceName} t={t} />
                ))
              )}
            </motion.div>
          )}

          {activeTab === 'records' && (
            <motion.div
              key="records"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {records.length === 0 ? (
                <div className="bg-white p-12 rounded-[40px] text-center space-y-4 border border-black/5">
                  <div className="w-20 h-20 bg-brand-bg rounded-3xl flex items-center justify-center mx-auto">
                    <ClipboardList className="w-10 h-10 text-brand-muted" />
                  </div>
                  <h3 className="text-2xl font-bold text-brand-dark">{t('No records found', 'ჩანაწერები არ მოიძებნა')}</h3>
                  <p className="text-brand-muted">{t("Your medical history will appear here after your first visit.", "თქვენი სამედიცინო ისტორია აქ გამოჩნდება პირველი ვიზიტის შემდეგ.")}</p>
                </div>
              ) : (
                records.map((record) => (
                  <div key={record.id} className="bg-white p-8 rounded-[32px] border border-black/5 shadow-sm hover:shadow-xl transition-all">
                    <div className="flex justify-between items-start mb-8">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-brand-bg flex items-center justify-center text-brand-primary">
                          <ClipboardList className="w-7 h-7" />
                        </div>
                        <div>
                          <h4 className="text-xl font-bold text-brand-dark">{formatDate(new Date(record.date), 'PPP')}</h4>
                          <p className="text-brand-muted text-sm">{formatDate(new Date(record.date), 'p')}</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <h5 className="text-xs font-bold text-brand-muted uppercase tracking-widest flex items-center gap-2">
                          <Stethoscope className="w-4 h-4" /> {t('Diagnosis', 'დიაგნოზი')}
                        </h5>
                        <p className="text-brand-dark leading-relaxed font-medium">
                          {format(record.diagnosis_en || '', record.diagnosis_ka || '')}
                        </p>
                      </div>
                      <div className="space-y-4">
                        <h5 className="text-xs font-bold text-brand-muted uppercase tracking-widest flex items-center gap-2">
                          <FileText className="w-4 h-4" /> {t('Treatment', 'მკურნალობა')}
                        </h5>
                        <p className="text-brand-dark leading-relaxed font-medium">
                          {format(record.treatment_en || '', record.treatment_ka || '')}
                        </p>
                      </div>
                    </div>

                    {record.prescriptions_en && record.prescriptions_en.length > 0 && (
                      <div className="mt-8 pt-8 border-t border-black/5">
                        <h5 className="text-xs font-bold text-brand-muted uppercase tracking-widest mb-4 flex items-center gap-2">
                          <Pill className="w-4 h-4" /> {t('Prescriptions', 'რეცეპტები')}
                        </h5>
                        <div className="flex flex-wrap gap-2">
                          {record.prescriptions_en.map((p, i) => (
                            <span key={i} className="px-4 py-2 bg-brand-bg text-brand-primary rounded-xl text-sm font-bold">
                              {p}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </motion.div>
          )}

          {activeTab === 'messages' && (
            <motion.div
              key="messages"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {messages.length === 0 ? (
                <div className="bg-white p-12 rounded-[40px] text-center space-y-4 border border-black/5">
                  <div className="w-20 h-20 bg-brand-bg rounded-3xl flex items-center justify-center mx-auto">
                    <Mail className="w-10 h-10 text-brand-muted" />
                  </div>
                  <h3 className="text-2xl font-bold text-brand-dark">{t('Inbox is empty', 'შეტყობინებები არ არის')}</h3>
                  <p className="text-brand-muted">{t("Messages from your doctor will appear here.", "თქვენი ექიმის შეტყობინებები აქ გამოჩნდება.")}</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={`bg-white p-8 rounded-[32px] border border-black/5 shadow-sm hover:shadow-xl transition-all ${!msg.read ? 'border-l-4 border-l-brand-primary' : ''}`}
                    onClick={async () => {
                      if (!msg.read) {
                        await updateDoc(doc(db, 'messages', msg.id), { read: true });
                      }
                    }}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${msg.read ? 'bg-brand-bg text-brand-muted' : 'bg-brand-primary/10 text-brand-primary'}`}>
                          <Mail className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="text-lg font-bold text-brand-dark">{msg.subject || t('Message from Doctor', 'შეტყობინება ექიმისგან')}</h4>
                          <p className="text-brand-muted text-xs">
                            {msg.createdAt?.seconds ? formatDate(new Date(msg.createdAt.seconds * 1000), 'PPP p') : ''}
                          </p>
                        </div>
                      </div>
                      {!msg.read && (
                        <span className="px-3 py-1 bg-brand-primary text-white text-[10px] font-bold rounded-full uppercase tracking-widest">
                          {t('New', 'ახალი')}
                        </span>
                      )}
                    </div>
                    <p className="text-brand-dark leading-relaxed whitespace-pre-wrap">
                      {msg.body}
                    </p>
                  </div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

function BookingCard({ booking, i, getServiceName, t }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.05 }}
      className="bg-white p-8 rounded-[32px] border border-black/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 hover:shadow-xl transition-all"
    >
      <div className="flex items-center gap-6">
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${booking.status === 'cancelled' ? 'bg-red-50' : 'bg-brand-bg'}`}>
          {booking.status === 'cancelled' ? (
            <XCircle className="w-8 h-8 text-red-500" />
          ) : (
            <CheckCircle2 className="w-8 h-8 text-brand-primary" />
          )}
        </div>
        <div className="space-y-1">
          <h3 className="text-2xl font-bold text-brand-dark">
            {getServiceName(booking.serviceId)}
          </h3>
          <div className="flex flex-wrap gap-4 text-sm font-medium text-brand-muted">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" /> {booking.date}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" /> {booking.time}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className={`px-6 py-2 rounded-full text-sm font-bold uppercase tracking-widest ${
          booking.status === 'cancelled' 
            ? 'bg-red-50 text-red-600' 
            : 'bg-emerald-50 text-emerald-600'
        }`}>
          {t(booking.status, booking.status === 'planned' ? 'დაგეგმილი' : 'გაუქმებული')}
        </span>
      </div>
    </motion.div>
  );
}
