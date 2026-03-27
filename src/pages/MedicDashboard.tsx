import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Calendar, 
  FileText, 
  TrendingUp, 
  Plus, 
  Search, 
  ChevronRight, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Stethoscope,
  Pill,
  ClipboardList,
  LayoutDashboard,
  UserPlus,
  Settings,
  LogOut,
  Menu,
  X,
  Mail,
  Send,
  Paperclip,
  Inbox
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy, 
  addDoc, 
  serverTimestamp,
  doc,
  updateDoc,
  limit
} from 'firebase/firestore';
import { db } from '../firebase';
import { useServices, useClients, usePatientRecords, PatientRecord, useMessages, Message } from '../hooks/useCollections';
import { format as formatDate, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths } from 'date-fns';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import toast from 'react-hot-toast';
import DentalChart from '../components/DentalChart';

const MedicDashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const { language, format } = useLanguage();
  const { services } = useServices();
  const { clients } = useClients(profile?.role === 'medic');
  const [bookings, setBookings] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'appointments' | 'patients' | 'records' | 'messages' | 'schedule'>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [newMessage, setNewMessage] = useState({
    receiverId: '',
    subject: '',
    body: '',
    type: 'general' as 'result' | 'general' | 'follow-up'
  });
  const [newRecord, setNewRecord] = useState({
    diagnosis_en: '',
    diagnosis_ka: '',
    treatment_en: '',
    treatment_ka: '',
    notes_en: '',
    notes_ka: '',
    prescriptions: [''],
    toothStatuses: {} as Record<number, string>
  });

  const [selectedTooth, setSelectedTooth] = useState<number | null>(null);

  const { records } = usePatientRecords(user?.uid, undefined, profile?.role === 'medic');
  const { messages: sentMessages } = useMessages(user?.uid, 'sent');
  const { messages: receivedMessages } = useMessages(user?.uid, 'received');
  const { loading: authLoading } = useAuth();

  useEffect(() => {
    if (!profile || profile.role !== 'medic') return;

    const q = query(
      collection(db, 'bookings'),
      where('medicId', '==', profile.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(data);
    }, (error) => {
      console.error("Bookings listener error:", error);
    });

    return () => unsubscribe();
  }, [profile]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  if (!profile || profile.role !== 'medic') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900">
            {format('Access Denied', 'წვდომა უარყოფილია')}
          </h1>
          <p className="text-gray-600 mt-2">
            {format('You do not have permission to view this page.', 'თქვენ არ გაქვთ ამ გვერდის ნახვის უფლება.')}
          </p>
        </div>
      </div>
    );
  }

  const today = formatDate(new Date(), 'yyyy-MM-dd');
  const todayBookings = bookings.filter(b => b.date === today);
  const pendingBookings = bookings.filter(b => b.status === 'planned');

  const chartData = [
    { name: 'Mon', patients: 4 },
    { name: 'Tue', patients: 7 },
    { name: 'Wed', patients: 5 },
    { name: 'Thu', patients: 8 },
    { name: 'Fri', patients: 6 },
    { name: 'Sat', patients: 3 },
    { name: 'Sun', patients: 2 },
  ];

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    try {
      const recordData = {
        clientId: selectedPatient.clientId || selectedPatient.id,
        medicId: user?.uid,
        date: new Date().toISOString(),
        diagnosis_en: newRecord.diagnosis_en,
        diagnosis_ka: newRecord.diagnosis_ka,
        treatment_en: newRecord.treatment_en,
        treatment_ka: newRecord.treatment_ka,
        notes_en: newRecord.notes_en,
        notes_ka: newRecord.notes_ka,
        prescriptions_en: newRecord.prescriptions,
        prescriptions_ka: newRecord.prescriptions, // For now same
        toothStatuses: newRecord.toothStatuses,
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'patient_records'), recordData);

      // Automatically send a message to the patient with the results if requested
      await addDoc(collection(db, 'messages'), {
        senderId: user?.uid,
        receiverId: selectedPatient.clientId || selectedPatient.id,
        subject: format('Medical Results - ' + formatDate(new Date(), 'PPP'), 'სამედიცინო დასკვნა - ' + formatDate(new Date(), 'PPP')),
        body: format(
          `Hello, your medical results from today's visit are ready.\n\nDiagnosis: ${newRecord.diagnosis_en}\nTreatment: ${newRecord.treatment_en}\n\nYou can view the full details in your medical records.`,
          `გამარჯობა, თქვენი დღევანდელი ვიზიტის სამედიცინო დასკვნა მზად არის.\n\nდიაგნოზი: ${newRecord.diagnosis_ka}\nმკურნალობა: ${newRecord.treatment_ka}\n\nსრულად ნახვა შეგიძლიათ თქვენს სამედიცინო ბარათებში.`
        ),
        type: 'result',
        createdAt: serverTimestamp(),
        read: false
      });

      toast.success(format('Record added and patient notified', 'ჩანაწერი დაემატა და პაციენტს ეცნობა'));
      setShowRecordModal(false);
      setNewRecord({
        diagnosis_en: '',
        diagnosis_ka: '',
        treatment_en: '',
        treatment_ka: '',
        notes_en: '',
        notes_ka: '',
        prescriptions: [''],
        toothStatuses: {}
      });
    } catch (error) {
      console.error(error);
      toast.error(format('Failed to add record', 'ჩანაწერის დამატება ვერ მოხერხდა'));
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.receiverId || !newMessage.body) return;

    try {
      await addDoc(collection(db, 'messages'), {
        senderId: user?.uid,
        receiverId: newMessage.receiverId,
        subject: newMessage.subject || format('Message from Dr. ' + profile.name, 'შეტყობინება ექიმ ' + profile.name + '-სგან'),
        body: newMessage.body,
        type: newMessage.type,
        createdAt: serverTimestamp(),
        read: false
      });

      toast.success(format('Message sent successfully', 'შეტყობინება გაიგზავნა'));
      setShowMessageModal(false);
      setNewMessage({
        receiverId: '',
        subject: '',
        body: '',
        type: 'general'
      });
    } catch (error) {
      console.error(error);
      toast.error(format('Failed to send message', 'შეტყობინება ვერ გაიგზავნა'));
    }
  };

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : format('Unknown Patient', 'უცნობი პაციენტი');
  };

  const getServiceName = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    return service ? format(service.title_en || service.title, service.title_ka || service.title) : serviceId;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-white border-r border-gray-200 flex flex-col sticky top-0 h-screen z-30"
      >
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xl font-bold text-blue-600 flex items-center gap-2"
            >
              <Stethoscope className="w-6 h-6" />
              Medic Panel
            </motion.span>
          )}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {[
            { id: 'overview', icon: LayoutDashboard, label: format('Overview', 'მიმოხილვა') },
            { id: 'appointments', icon: Calendar, label: format('Appointments', 'ვიზიტები') },
            { id: 'schedule', icon: Clock, label: format('Schedule', 'განრიგი') },
            { id: 'patients', icon: Users, label: format('Patients', 'პაციენტები') },
            { id: 'records', icon: ClipboardList, label: format('Medical Records', 'სამედიცინო ბარათები') },
            { id: 'messages', icon: Mail, label: format('Messages', 'შეტყობინებები') },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all ${
                activeTab === item.id 
                  ? 'bg-blue-50 text-blue-600' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {isSidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 p-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
              {profile.name[0]}
            </div>
            {isSidebarOpen && (
              <div className="overflow-hidden">
                <p className="font-medium text-gray-900 truncate">{profile.name}</p>
                <p className="text-xs text-gray-500 truncate">{profile.specialty || 'Dentist'}</p>
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {format(`Welcome back, Dr. ${profile.name.split(' ')[0]}`, `მოგესალმებით, ექიმო ${profile.name.split(' ')[0]}`)}
            </h1>
            <p className="text-gray-500 mt-1">
              {format(`You have ${todayBookings.length} appointments scheduled for today.`, `დღეს გაქვთ ${todayBookings.length} დაგეგმილი ვიზიტი.`)}
            </p>
          </div>
          <div className="flex gap-4">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
              <Search className="w-4 h-4" />
              <span>{format('Search', 'ძებნა')}</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
              <Plus className="w-4 h-4" />
              <span>{format('New Record', 'ახალი ჩანაწერი')}</span>
            </button>
          </div>
        </header>

        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: format('Total Patients', 'პაციენტების რაოდენობა'), value: clients.length, icon: Users, color: 'blue' },
                { label: format('Today\'s Visits', 'დღევანდელი ვიზიტები'), value: todayBookings.length, icon: Calendar, color: 'emerald' },
                { label: format('Pending Records', 'მოლოდინშია'), value: pendingBookings.length, icon: Clock, color: 'amber' },
                { label: format('Growth', 'ზრდა'), value: '+12%', icon: TrendingUp, color: 'purple' },
              ].map((stat, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
                >
                  <div className={`w-12 h-12 rounded-xl bg-${stat.color}-50 flex items-center justify-center text-${stat.color}-600 mb-4`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
                  <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Chart */}
              <div className="lg:col-span-2 bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-6">{format('Patient Activity', 'პაციენტების აქტივობა')}</h3>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="patients" 
                        stroke="#3b82f6" 
                        strokeWidth={3}
                        fillOpacity={1} 
                        fill="url(#colorPatients)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Today's Schedule */}
              <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-6">{format('Today\'s Schedule', 'დღევანდელი განრიგი')}</h3>
                <div className="space-y-6">
                  {todayBookings.length > 0 ? (
                    todayBookings.map((booking, idx) => (
                      <div key={idx} className="flex items-start gap-4">
                        <div className="text-sm font-bold text-blue-600 shrink-0 w-12 pt-1">
                          {booking.time}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-gray-900">{getClientName(booking.clientId)}</p>
                          <p className="text-sm text-gray-500">{getServiceName(booking.serviceId)}</p>
                        </div>
                        <button 
                          onClick={() => {
                            setSelectedPatient(booking);
                            setShowRecordModal(true);
                          }}
                          className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                      <p className="text-gray-500">{format('No appointments today', 'დღეს ვიზიტები არ არის')}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'appointments' && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">{format('All Appointments', 'ყველა ვიზიტი')}</h3>
              <div className="flex gap-2">
                <button className="px-4 py-2 text-sm font-medium bg-gray-50 text-gray-600 rounded-lg">{format('Filter', 'ფილტრი')}</button>
                <button className="px-4 py-2 text-sm font-medium bg-gray-50 text-gray-600 rounded-lg">{format('Export', 'ექსპორტი')}</button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
                    <th className="px-6 py-4 font-semibold">{format('Patient', 'პაციენტი')}</th>
                    <th className="px-6 py-4 font-semibold">{format('Service', 'სერვისი')}</th>
                    <th className="px-6 py-4 font-semibold">{format('Date & Time', 'თარიღი და დრო')}</th>
                    <th className="px-6 py-4 font-semibold">{format('Status', 'სტატუსი')}</th>
                    <th className="px-6 py-4 font-semibold">{format('Actions', 'მოქმედებები')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">
                            {getClientName(booking.clientId)[0]}
                          </div>
                          <span className="font-medium text-gray-900">{getClientName(booking.clientId)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{getServiceName(booking.serviceId)}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <p className="text-gray-900 font-medium">{booking.date}</p>
                          <p className="text-gray-500">{booking.time}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          booking.status === 'planned' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {booking.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => {
                            setSelectedPatient(booking);
                            setShowRecordModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center gap-1"
                        >
                          <FileText className="w-4 h-4" />
                          {format('Add Record', 'ჩანაწერის დამატება')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'patients' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clients.map((client) => (
              <motion.div
                key={client.id}
                whileHover={{ y: -4 }}
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 text-2xl font-bold">
                    {client.name[0]}
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">{client.name}</h4>
                    <p className="text-sm text-gray-500">{client.email}</p>
                  </div>
                </div>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{format('Last Visit', 'ბოლო ვიზიტი')}</span>
                    <span className="text-gray-900 font-medium">12 Mar 2024</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{format('Total Records', 'ჩანაწერები')}</span>
                    <span className="text-gray-900 font-medium">{records.filter(r => r.clientId === client.id).length}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setSelectedPatient(client)}
                    className="flex-1 py-3 bg-gray-50 text-gray-600 font-bold rounded-xl hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    {format('History', 'ისტორია')}
                  </button>
                  <button 
                    onClick={() => {
                      setNewMessage({ ...newMessage, receiverId: client.id });
                      setShowMessageModal(true);
                    }}
                    className="flex-1 py-3 bg-blue-50 text-blue-600 font-bold rounded-xl hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    {format('Message', 'წერილი')}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {activeTab === 'records' && (
          <div className="space-y-6">
            {records.map((record) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                      <ClipboardList className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-900">{getClientName(record.clientId)}</h4>
                      <p className="text-gray-500 text-sm">{formatDate(new Date(record.date), 'PPP p')}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-2 hover:bg-gray-50 rounded-lg text-gray-400"><Settings className="w-5 h-5" /></button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h5 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Stethoscope className="w-4 h-4" />
                      {format('Diagnosis', 'დიაგნოზი')}
                    </h5>
                    <p className="text-gray-700 leading-relaxed">
                      {format(record.diagnosis_en || '', record.diagnosis_ka || '')}
                    </p>
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <ClipboardList className="w-4 h-4" />
                      {format('Treatment', 'მკურნალობა')}
                    </h5>
                    <p className="text-gray-700 leading-relaxed">
                      {format(record.treatment_en || '', record.treatment_ka || '')}
                    </p>
                  </div>
                </div>

                {record.toothStatuses && Object.keys(record.toothStatuses).length > 0 && (
                  <div className="mt-8 pt-8 border-t border-gray-50">
                    <h5 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4" />
                      {format('Dental Chart Status', 'კბილების მდგომარეობა')}
                    </h5>
                    <DentalChart toothStatuses={record.toothStatuses} />
                  </div>
                )}

                {record.prescriptions_en && record.prescriptions_en.length > 0 && (
                  <div className="mt-8 pt-8 border-t border-gray-50">
                    <h5 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Pill className="w-4 h-4" />
                      {format('Prescriptions', 'რეცეპტები')}
                    </h5>
                    <div className="flex flex-wrap gap-3">
                      {record.prescriptions_en.map((p, i) => (
                        <span key={i} className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {activeTab === 'messages' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-200px)]">
            <div className="lg:col-span-1 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-bold text-gray-900">{format('Conversations', 'საუბრები')}</h3>
                <button 
                  onClick={() => {
                    setNewMessage({ ...newMessage, receiverId: '' });
                    setShowMessageModal(true);
                  }}
                  className="p-2 bg-blue-50 text-blue-600 rounded-lg"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {clients.map(client => (
                  <button
                    key={client.id}
                    onClick={() => setNewMessage({ ...newMessage, receiverId: client.id })}
                    className={`w-full p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors border-b border-gray-50 ${newMessage.receiverId === client.id ? 'bg-blue-50' : ''}`}
                  >
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                      {client.name[0]}
                    </div>
                    <div className="text-left overflow-hidden">
                      <p className="font-bold text-gray-900 truncate">{client.name}</p>
                      <p className="text-xs text-gray-500 truncate">{client.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
              {newMessage.receiverId ? (
                <>
                  <div className="p-6 border-b border-gray-100 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                      {getClientName(newMessage.receiverId)[0]}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{getClientName(newMessage.receiverId)}</h3>
                      <p className="text-xs text-green-500 font-medium">Online</p>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
                    {[...sentMessages, ...receivedMessages]
                      .filter(m => m.senderId === newMessage.receiverId || m.receiverId === newMessage.receiverId)
                      .sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0))
                      .map(msg => (
                        <div key={msg.id} className={`flex ${msg.senderId === user?.uid ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[70%] p-4 rounded-2xl shadow-sm ${
                            msg.senderId === user?.uid 
                              ? 'bg-blue-600 text-white rounded-tr-none' 
                              : 'bg-white text-gray-900 rounded-tl-none'
                          }`}>
                            {msg.subject && <p className="text-xs font-bold opacity-70 mb-1">{msg.subject}</p>}
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.body}</p>
                            <p className={`text-[10px] mt-2 opacity-50 ${msg.senderId === user?.uid ? 'text-right' : 'text-left'}`}>
                              {msg.createdAt?.seconds ? formatDate(new Date(msg.createdAt.seconds * 1000), 'p') : ''}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                  <div className="p-4 bg-white border-t border-gray-100">
                    <form 
                      onSubmit={handleSendMessage}
                      className="flex gap-2"
                    >
                      <input 
                        value={newMessage.body}
                        onChange={e => setNewMessage({ ...newMessage, body: e.target.value })}
                        placeholder={format('Type your message...', 'ჩაწერეთ შეტყობინება...')}
                        className="flex-1 bg-gray-50 border-none rounded-xl px-4 focus:ring-2 focus:ring-blue-500"
                      />
                      <button 
                        type="submit"
                        className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
                  <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mb-6">
                    <Mail className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{format('Select a conversation', 'აირჩიეთ საუბარი')}</h3>
                  <p className="text-gray-500 mt-2 max-w-xs">
                    {format('Choose a patient from the list to start messaging or send medical results.', 'აირჩიეთ პაციენტი სიიდან შეტყობინების გასაგზავნად ან სამედიცინო დასკვნის მისაწოდებლად.')}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900">
                  {formatDate(currentMonth, 'MMMM yyyy')}
                </h3>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    className="p-2 hover:bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <ChevronRight className="w-5 h-5 rotate-180" />
                  </button>
                  <button 
                    onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    className="p-2 hover:bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-sm font-bold text-gray-400 uppercase tracking-wider py-2">
                    {day}
                  </div>
                ))}
                {eachDayOfInterval({
                  start: startOfMonth(currentMonth),
                  end: endOfMonth(currentMonth)
                }).map((day, idx) => {
                  const dayBookings = bookings.filter(b => isSameDay(new Date(b.date), day));
                  return (
                    <div 
                      key={idx}
                      className={`min-h-[120px] p-3 rounded-2xl border transition-all ${
                        isSameDay(day, new Date()) 
                          ? 'bg-blue-50 border-blue-200' 
                          : 'bg-white border-gray-50 hover:border-blue-100'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-sm font-bold ${isSameDay(day, new Date()) ? 'text-blue-600' : 'text-gray-400'}`}>
                          {formatDate(day, 'd')}
                        </span>
                        {dayBookings.length > 0 && (
                          <span className="w-2 h-2 rounded-full bg-blue-600" />
                        )}
                      </div>
                      <div className="space-y-1">
                        {dayBookings.slice(0, 3).map((b, i) => (
                          <div key={i} className="text-[10px] p-1 bg-white border border-gray-100 rounded shadow-sm truncate font-medium text-gray-700">
                            {b.time} - {getClientName(b.clientId).split(' ')[0]}
                          </div>
                        ))}
                        {dayBookings.length > 3 && (
                          <div className="text-[10px] text-blue-600 font-bold pl-1">
                            +{dayBookings.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Record Modal */}
      <AnimatePresence>
        {showRecordModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRecordModal(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-blue-600 text-white">
                <div>
                  <h3 className="text-2xl font-bold">{format('Add Medical Record', 'სამედიცინო ჩანაწერის დამატება')}</h3>
                  <p className="text-blue-100 mt-1">
                    {format(`Patient: ${getClientName(selectedPatient?.clientId || selectedPatient?.id)}`, `პაციენტი: ${getClientName(selectedPatient?.clientId || selectedPatient?.id)}`)}
                  </p>
                </div>
                <button onClick={() => setShowRecordModal(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleAddRecord} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-700">{format('Dental Chart', 'კბილების რუკა')}</label>
                  <DentalChart 
                    toothStatuses={newRecord.toothStatuses}
                    onToothClick={(id) => setSelectedTooth(id)}
                  />
                  {selectedTooth && (
                    <div className="p-4 bg-blue-50 rounded-2xl flex items-center justify-between">
                      <span className="font-bold text-blue-700">Tooth #{selectedTooth}</span>
                      <div className="flex gap-2">
                        {['healthy', 'decay', 'filled', 'crown', 'missing'].map(status => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => {
                              setNewRecord({
                                ...newRecord,
                                toothStatuses: {
                                  ...newRecord.toothStatuses,
                                  [selectedTooth]: status
                                }
                              });
                              setSelectedTooth(null);
                            }}
                            className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                              newRecord.toothStatuses[selectedTooth] === status
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-gray-600 hover:bg-gray-100'
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">{format('Diagnosis (EN)', 'დიაგნოზი (EN)')}</label>
                    <textarea 
                      required
                      value={newRecord.diagnosis_en}
                      onChange={e => setNewRecord({...newRecord, diagnosis_en: e.target.value})}
                      className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">{format('Diagnosis (KA)', 'დიაგნოზი (KA)')}</label>
                    <textarea 
                      required
                      value={newRecord.diagnosis_ka}
                      onChange={e => setNewRecord({...newRecord, diagnosis_ka: e.target.value})}
                      className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">{format('Treatment (EN)', 'მკურნალობა (EN)')}</label>
                    <textarea 
                      required
                      value={newRecord.treatment_en}
                      onChange={e => setNewRecord({...newRecord, treatment_en: e.target.value})}
                      className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">{format('Treatment (KA)', 'მკურნალობა (KA)')}</label>
                    <textarea 
                      required
                      value={newRecord.treatment_ka}
                      onChange={e => setNewRecord({...newRecord, treatment_ka: e.target.value})}
                      className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-bold text-gray-700">{format('Prescriptions', 'რეცეპტები')}</label>
                    <button 
                      type="button"
                      onClick={() => setNewRecord({...newRecord, prescriptions: [...newRecord.prescriptions, '']})}
                      className="text-blue-600 text-sm font-bold flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" />
                      {format('Add Medicine', 'წამლის დამატება')}
                    </button>
                  </div>
                  {newRecord.prescriptions.map((p, i) => (
                    <div key={i} className="flex gap-2">
                      <input 
                        value={p}
                        onChange={e => {
                          const updated = [...newRecord.prescriptions];
                          updated[i] = e.target.value;
                          setNewRecord({...newRecord, prescriptions: updated});
                        }}
                        className="flex-1 p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500"
                        placeholder={format('Medicine name...', 'წამლის დასახელება...')}
                      />
                      <button 
                        type="button"
                        onClick={() => {
                          const updated = newRecord.prescriptions.filter((_, idx) => idx !== i);
                          setNewRecord({...newRecord, prescriptions: updated});
                        }}
                        className="p-4 text-red-500 hover:bg-red-50 rounded-2xl transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setShowRecordModal(false)}
                    className="flex-1 py-4 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-colors"
                  >
                    {format('Cancel', 'გაუქმება')}
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
                  >
                    {format('Save Record', 'შენახვა')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Message Modal */}
      <AnimatePresence>
        {showMessageModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMessageModal(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-blue-600 text-white">
                <div>
                  <h3 className="text-2xl font-bold">{format('Send Message', 'შეტყობინების გაგზავნა')}</h3>
                </div>
                <button onClick={() => setShowMessageModal(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSendMessage} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">{format('Recipient', 'მიმღები')}</label>
                  <select
                    required
                    value={newMessage.receiverId}
                    onChange={e => setNewMessage({ ...newMessage, receiverId: e.target.value })}
                    className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">{format('Select Patient', 'აირჩიეთ პაციენტი')}</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>{client.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">{format('Subject', 'თემა')}</label>
                  <input
                    value={newMessage.subject}
                    onChange={e => setNewMessage({ ...newMessage, subject: e.target.value })}
                    className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500"
                    placeholder={format('Enter subject...', 'ჩაწერეთ თემა...')}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">{format('Message', 'შეტყობინება')}</label>
                  <textarea
                    required
                    value={newMessage.body}
                    onChange={e => setNewMessage({ ...newMessage, body: e.target.value })}
                    className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 h-32 resize-none"
                    placeholder={format('Type your message here...', 'ჩაწერეთ შეტყობინება აქ...')}
                  />
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setShowMessageModal(false)}
                    className="flex-1 py-4 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-colors"
                  >
                    {format('Cancel', 'გაუქმება')}
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
                  >
                    {format('Send', 'გაგზავნა')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MedicDashboard;
