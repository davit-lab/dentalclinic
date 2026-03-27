import { useState, FormEvent, useEffect } from 'react';
import { ArrowRight, LogIn, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { collection, setDoc, doc, serverTimestamp, getDocs, query, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useServices, useTeam } from '../hooks/useCollections';
import { useLanguage } from '../context/LanguageContext';

const TIME_SLOTS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];

export default function BookingForm() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { services } = useServices();
  const { team } = useTeam();
  const { t, format } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [unavailableSlots, setUnavailableSlots] = useState<string[]>([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  
  const [formData, setFormData] = useState({
    serviceId: '',
    medicId: '',
    date: new Date().toISOString().split('T')[0],
    time: '10:00',
  });

  const selectedService = services.find(s => s.id === formData.serviceId);
  const selectedMedic = team.find(m => m.id === formData.medicId);

  useEffect(() => {
    if (services.length > 0 && !formData.serviceId) {
      setFormData(prev => ({ ...prev, serviceId: services[0].id }));
    }
  }, [services]);

  useEffect(() => {
    if (team.length > 0 && !formData.medicId) {
      setFormData(prev => ({ ...prev, medicId: team[0].id }));
    }
  }, [team]);

  useEffect(() => {
    if (!formData.medicId || !formData.date || !user) return;

    const fetchOccupiedSlots = async () => {
      try {
        // Fetch bookings
        const bookingsQuery = query(
          collection(db, 'bookings'),
          where('medicId', '==', formData.medicId),
          where('date', '==', formData.date),
          where('status', '==', 'planned')
        );
        const bookingsSnap = await getDocs(bookingsQuery);
        const booked = bookingsSnap.docs.map(doc => doc.data().time);
        setBookedSlots(booked);

        // Fetch unavailability
        const unavailabilityQuery = query(
          collection(db, 'unavailability'),
          where('medicId', '==', formData.medicId),
          where('date', '==', formData.date)
        );
        const unavailabilitySnap = await getDocs(unavailabilityQuery);
        const unavailable = unavailabilitySnap.docs.map(doc => doc.data().time);
        setUnavailableSlots(unavailable);

        // Reset time if current selection becomes invalid
        const allOccupied = [...booked, ...unavailable];
        if (allOccupied.includes(formData.time)) {
          const firstAvailable = TIME_SLOTS.find(t => !allOccupied.includes(t));
          if (firstAvailable) setFormData(prev => ({ ...prev, time: firstAvailable }));
        }
      } catch (err) {
        console.error("Error fetching occupied slots:", err);
      }
    };

    fetchOccupiedSlots();
  }, [formData.medicId, formData.date]);

  const handlePreSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setShowConfirmation(true);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    setShowConfirmation(false);
    
    const path = 'bookings';
    const bookingId = `${formData.medicId}_${formData.date}_${formData.time}`;
    
    try {
      await setDoc(doc(db, path, bookingId), {
        ...formData,
        clientId: user?.uid,
        status: 'planned',
        createdAt: serverTimestamp(),
      });
      setSuccess(true);
      setFormData({
        serviceId: services[0]?.id || '',
        medicId: team[0]?.id || '',
        date: new Date().toISOString().split('T')[0],
        time: '10:00',
      });
    } catch (err: any) {
      if (err.message?.includes('permission-denied')) {
        setError(t('This time slot is already booked. Please choose another.', 'ეს დრო უკვე დაკავებულია. გთხოვთ აირჩიოთ სხვა.'));
      } else {
        setError(t('Failed to book appointment. Please try again.', 'დაჯავშნა ვერ მოხერხდა. გთხოვთ სცადოთ თავიდან.'));
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-white rounded-[40px] p-12 shadow-2xl text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
        </div>
        <h3 className="text-3xl font-bold text-brand-dark">{t('Booking Confirmed!', 'ჯავშანი დადასტურებულია!')}</h3>
        <p className="text-brand-muted">{t('Your appointment has been successfully scheduled. You can view it in your dashboard.', 'თქვენი ვიზიტი წარმატებით დაიგეგმა. მისი ნახვა შეგიძლიათ თქვენს პანელში.')}</p>
        <button 
          onClick={() => setSuccess(false)}
          className="bg-brand-primary text-white px-8 py-3 rounded-full font-bold"
        >
          {t('Book Another', 'კიდევ დაჯავშნა')}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[40px] p-8 md:p-12 shadow-2xl relative z-10">
      {showConfirmation && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[40px] p-10 max-w-md w-full space-y-8 shadow-2xl">
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-bold text-brand-dark">{t('Confirm Booking', 'დაადასტურეთ ჯავშანი')}</h3>
              <p className="text-brand-muted">{t('Please review your appointment details', 'გთხოვთ გადახედოთ თქვენი ვიზიტის დეტალებს')}</p>
            </div>

            <div className="space-y-4 bg-brand-bg p-6 rounded-3xl">
              <div className="flex justify-between items-center">
                <span className="text-sm text-brand-muted uppercase font-bold tracking-widest">{t('Service', 'სერვისი')}</span>
                <span className="font-bold text-brand-dark">{selectedService ? format(selectedService, 'title') : ''}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-brand-muted uppercase font-bold tracking-widest">{t('Medic', 'მედიკოსი')}</span>
                <span className="font-bold text-brand-dark">{selectedMedic ? format(selectedMedic, 'name') : ''}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-brand-muted uppercase font-bold tracking-widest">{t('Date', 'თარიღი')}</span>
                <span className="font-bold text-brand-dark">{formData.date}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-brand-muted uppercase font-bold tracking-widest">{t('Time', 'დრო')}</span>
                <span className="font-bold text-brand-dark">{formData.time}</span>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setShowConfirmation(false)}
                className="flex-1 py-4 rounded-2xl font-bold text-brand-muted hover:bg-brand-bg transition-all"
              >
                {t('Cancel', 'გაუქმება')}
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 bg-brand-primary text-white py-4 rounded-2xl font-bold hover:scale-105 transition-all shadow-lg shadow-brand-primary/20"
              >
                {t('Confirm', 'დადასტურება')}
              </button>
            </div>
          </div>
        </div>
      )}

      {!user && (
        <div className="mb-8 p-4 bg-brand-bg rounded-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-brand-dark font-medium">
            <AlertCircle className="w-5 h-5 text-brand-primary" />
            <span>{t('Please sign in to book an appointment', 'გთხოვთ გაიაროთ ავტორიზაცია ვიზიტის დასაჯავშნად')}</span>
          </div>
          <Link to="/login" className="bg-brand-primary text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
            <LogIn className="w-4 h-4" /> {t('Sign In', 'ავტორიზაცია')}
          </Link>
        </div>
      )}

      <p className="text-brand-muted mb-8">{t('Select your service and preferred time to schedule a visit.', 'აირჩიეთ სერვისი და სასურველი დრო ვიზიტის დასაგეგმად.')}</p>
      
      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handlePreSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-muted uppercase tracking-widest ml-2">{t('Service', 'სერვისი')}</label>
            <select
              required
              className="w-full bg-brand-bg border border-brand-muted/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all appearance-none"
              value={formData.serviceId}
              onChange={(e) => setFormData({ ...formData, serviceId: e.target.value })}
            >
              {services.map(s => <option key={s.id} value={s.id}>{format(s, 'title')}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-muted uppercase tracking-widest ml-2">{t('Medic', 'მედიკოსი')}</label>
            <select
              required
              className="w-full bg-brand-bg border border-brand-muted/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all appearance-none"
              value={formData.medicId}
              onChange={(e) => setFormData({ ...formData, medicId: e.target.value })}
            >
              {team.map(m => <option key={m.id} value={m.id}>{format(m, 'name')} ({format(m, 'role')})</option>)}
              {team.length === 0 && <option value="">{t('No medics available', 'მედიკოსები არ მოიძებნა')}</option>}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-muted uppercase tracking-widest ml-2">{t('Date', 'თარიღი')}</label>
            <input
              type="date"
              required
              className="w-full bg-brand-bg border border-brand-muted/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-muted uppercase tracking-widest ml-2">{t('Time', 'დრო')}</label>
            <select
              required
              className="w-full bg-brand-bg border border-brand-muted/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all appearance-none"
              value={formData.time}
              onChange={(e) => setFormData({ ...formData, time: e.target.value })}
            >
              {TIME_SLOTS.map(t_slot => {
                const isBooked = bookedSlots.includes(t_slot);
                const isUnavailable = unavailableSlots.includes(t_slot);
                const isOccupied = isBooked || isUnavailable;
                
                return (
                  <option key={t_slot} value={t_slot} disabled={isOccupied}>
                    {t_slot} {isBooked ? `(${t('Booked', 'დაკავებულია')})` : isUnavailable ? `(${t('Unavailable', 'მიუწვდომელია')})` : ''}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
        
        <button
          type="submit"
          disabled={loading || !user}
          className="bg-brand-primary text-white w-full md:w-auto px-10 py-4 rounded-2xl flex items-center justify-center gap-3 hover:scale-105 transition-transform shadow-lg shadow-brand-primary/20 disabled:opacity-50 font-bold"
        >
          {loading ? t('Booking...', 'იჯავშნება...') : <>{t('Book Appointment', 'ვიზიტის დაჯავშნა')} <ArrowRight className="w-5 h-5" /></>}
        </button>
      </form>
    </div>
  );
}
