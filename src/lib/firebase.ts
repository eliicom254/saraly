import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration - Get these values from your Firebase project settings
// 1. Go to https://console.firebase.google.com/
// 2. Select your project (or create a new one)
// 3. Go to Project Settings > General > Your apps
// 4. Add a web app if you haven't already
// 5. Copy the config values below

const firebaseConfig = {
  apiKey: 'AIzaSyDh_gnhQDuiaXFadAtyszN6PmE2tllzLmA',
  authDomain: 'saraly-111d8.firebaseapp.com',
  projectId: 'saraly-111d8',
  storageBucket: 'saraly-111d8.appspot.com',
  messagingSenderId: '1002949127663',
  appId: '1:1002949127663:web:74f8f9d07eb2cf06021a1a',
  measurementId: "G-ECEJR1VKS7"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Types for our database
export interface IncomeSource {
  id: string;
  source: string;
  amount: number;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
}

export interface BudgetData {
  id?: string;
  user_id: string;
  date: string;
  total_income: number;
  total_expenses: number;
  remaining: number;
  savings_goal: number;
  income_sources: IncomeSource[];
  expenses: Expense[];
  status: string;
  created_at?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  reminder_frequency?: string;
  reminder_time?: string;
  created_at?: string;
}
