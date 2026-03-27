import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, where } from 'firebase/firestore';
import { db } from '../firebase';
import { SERVICES as staticServices } from '../data/siteData';

export interface Service {
  id: string;
  title: string;
  title_en?: string;
  title_ka?: string;
  description: string;
  description_en?: string;
  description_ka?: string;
  longDescription: string;
  longDescription_en?: string;
  longDescription_ka?: string;
  icon: string;
  benefits: string[];
  benefits_en?: string[];
  benefits_ka?: string[];
  process: { title: string; desc: string; title_en?: string; title_ka?: string; desc_en?: string; desc_ka?: string; }[];
}

export function useServices() {
  const [services, setServices] = useState<Service[]>(staticServices);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'services'), (snapshot) => {
      if (!snapshot.empty) {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service));
        setServices(data);
      }
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { services, loading };
}

export interface TeamMember {
  id: string;
  name: string;
  name_en?: string;
  name_ka?: string;
  role: string;
  role_en?: string;
  role_ka?: string;
  email?: string;
  phone?: string;
  department_en?: string;
  department_ka?: string;
  image: string;
  bio: string;
  bio_en?: string;
  bio_ka?: string;
  specialties: string[];
  specialties_en?: string[];
  specialties_ka?: string[];
  education: string;
  education_en?: string;
  education_ka?: string;
}

export function useTeam() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'team'), (snapshot) => {
      if (!snapshot.empty) {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TeamMember));
        setTeam(data);
      } else {
        // Fallback or empty
        setTeam([]);
      }
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { team, loading };
}

export function useVacancies() {
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'vacancies'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setVacancies(data);
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { vacancies, loading };
}

export function usePricingPlans() {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'pricing_plans'), orderBy('order', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPlans(data);
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { plans, loading };
}

export interface PatientRecord {
  id: string;
  clientId: string;
  medicId: string;
  date: string;
  diagnosis_ka?: string;
  diagnosis_en?: string;
  treatment_ka?: string;
  treatment_en?: string;
  notes_ka?: string;
  notes_en?: string;
  prescriptions_ka?: string[];
  prescriptions_en?: string[];
  toothStatuses?: Record<number, string>;
}

export function usePatientRecords(medicId?: string, clientId?: string, enabled: boolean = true) {
  const [records, setRecords] = useState<PatientRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    let q = query(collection(db, 'patient_records'), orderBy('date', 'desc'));
    
    if (medicId) {
      q = query(q, where('medicId', '==', medicId));
    }
    if (clientId) {
      q = query(q, where('clientId', '==', clientId));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PatientRecord));
      setRecords(data);
      setLoading(false);
    }, (error) => {
      console.error("Patient records listener error:", error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [medicId, clientId, enabled]);

  return { records, loading };
}

export function useClients(enabled: boolean = true) {
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'users'), where('role', '==', 'client'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setClients(data);
      setLoading(false);
    }, (error) => {
      console.error("Clients listener error:", error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [enabled]);

  return { clients, loading };
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  subject?: string;
  body: string;
  attachments?: string[];
  createdAt: any;
  read: boolean;
  type?: 'result' | 'general' | 'follow-up';
}

export function useMessages(userId: string | undefined, type: 'received' | 'sent' = 'received') {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const field = type === 'received' ? 'receiverId' : 'senderId';
    const q = query(
      collection(db, 'messages'), 
      where(field, '==', userId),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
      setMessages(data);
      setLoading(false);
    }, (error) => {
      console.error("Messages listener error:", error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [userId, type]);

  return { messages, loading };
}
