import React, { useState, useEffect } from 'react';
import HistoryPage from './components/HistoryPage';
import AuthModal from './components/AuthModal';
import ReminderModal from './components/ReminderModal';
import AnimatedBackground from './components/AnimatedBackground';
import { auth, db, BudgetData, IncomeSource, Expense } from './lib/firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { collection, query, where, orderBy, limit, getDocs, addDoc, doc, setDoc } from 'firebase/firestore';
import { 
  DollarSign, 
  Plus, 
  Trash2, 
  Target, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  CheckCircle,
  PieChart,
  Calculator,
  BarChart3,
  User,
  Bell,
  LogOut,
  Save,
  Cloud
} from 'lucide-react';



interface BudgetAnalysis {
  totalIncome: number;
  totalExpenses: number;
  remaining: number;
  savingsGoalMet: boolean;
  largestExpenseCategory: string;
  largestExpenseAmount: number;
  suggestions: string[];
  status: 'healthy' | 'warning' | 'danger';
}

function App() {
  const [currentPage, setCurrentPage] = useState<'budget' | 'history'>('budget');
  const [user, setUser] = useState<any>(null); // TODO: Update to Firebase User type
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [incomes, setIncomes] = useState<IncomeSource[]>([
    { id: '1', source: 'Primary Job', amount: 0 }
  ]);
  const [expenses, setExpenses] = useState<Expense[]>([
    { id: '1', category: 'Housing', amount: 0 },
    { id: '2', category: 'Utilities', amount: 0 },
    { id: '3', category: 'Transport', amount: 0 },
    { id: '4', category: 'Upkeep', amount: 0 },
    { id: '5', category: 'Miscellaneous', amount: 0 }
  ]);
  const [savingsGoal, setSavingsGoal] = useState<number>(0);
  const [analysis, setAnalysis] = useState<BudgetAnalysis | null>(null);

  // Check for existing session on mount
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        loadUserBudgetData(firebaseUser.uid);
      }
    });

    return () => unsubscribe();
  }, []);

  // Auto-save functionality
  useEffect(() => {
    if (user && analysis) {
      const timeoutId = setTimeout(() => {
        saveBudgetData();
      }, 2000); // Auto-save 2 seconds after changes

      return () => clearTimeout(timeoutId);
    }
  }, [incomes, expenses, savingsGoal, user]);

  const loadUserBudgetData = async (userId: string) => {
    try {
      const q = query(collection(db, 'budgetData'), where('user_id', '==', userId), orderBy('created_at', 'desc'), limit(1));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        const budgetData = doc.data() as BudgetData;
        setIncomes(budgetData.income_sources || [{ id: '1', source: 'Primary Job', amount: 0 }]);
        setExpenses(budgetData.expenses || [
          { id: '1', category: 'Housing', amount: 0 },
          { id: '2', category: 'Utilities', amount: 0 },
          { id: '3', category: 'Transport', amount: 0 },
          { id: '4', category: 'Upkeep', amount: 0 },
          { id: '5', category: 'Miscellaneous', amount: 0 }
        ]);
        setSavingsGoal(budgetData.savings_goal || 0);
        setLastSaved(new Date(budgetData.created_at || ''));
      }
    } catch (error) {
      console.error('Error loading budget data:', error);
    }
  };

  const saveBudgetData = async () => {
    if (!user || !analysis) return;

    setSaveStatus('saving');
    try {
      const budgetData: Omit<BudgetData, 'id' | 'created_at'> = {
        user_id: user.uid,
        date: new Date().toISOString().split('T')[0],
        total_income: analysis.totalIncome,
        total_expenses: analysis.totalExpenses,
        remaining: analysis.remaining,
        savings_goal: savingsGoal,
        income_sources: incomes,
        expenses: expenses,
        status: analysis.status
      };

      await addDoc(collection(db, 'budgetData'), {
        ...budgetData,
        created_at: new Date()
      });

      setLastSaved(new Date());
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      console.error('Error saving budget data:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const handleAuth = async (email: string, password: string, isSignUp: boolean) => {
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setUser(null);
    // Reset to default data
    setIncomes([{ id: '1', source: 'Primary Job', amount: 0 }]);
    setExpenses([
      { id: '1', category: 'Housing', amount: 0 },
      { id: '2', category: 'Utilities', amount: 0 },
      { id: '3', category: 'Transport', amount: 0 },
      { id: '4', category: 'Upkeep', amount: 0 },
      { id: '5', category: 'Miscellaneous', amount: 0 }
    ]);
    setSavingsGoal(0);
    setLastSaved(null);
  };

  const handleSetReminder = async (frequency: string, time: string) => {
    if (!user) return;

    try {
      await setDoc(doc(db, 'userProfiles', user.uid), {
        id: user.uid,
        email: user.email,
        reminder_frequency: frequency,
        reminder_time: time,
        created_at: new Date()
      });

      // In a real app, you'd set up actual notifications here
      alert(`Reminder set! You'll be notified ${frequency} at ${time} to update your budget.`);
    } catch (error) {
      console.error('Error setting reminder:', error);
      alert('Failed to set reminder. Please try again.');
    }
  };

  const addIncome = () => {
    const newIncome: IncomeSource = {
      id: Date.now().toString(),
      source: '',
      amount: 0
    };
    setIncomes([...incomes, newIncome]);
  };

  const removeIncome = (id: string) => {
    if (incomes.length > 1) {
      setIncomes(incomes.filter(income => income.id !== id));
    }
  };

  const updateIncome = (id: string, field: keyof IncomeSource, value: string | number) => {
    setIncomes(incomes.map(income => 
      income.id === id ? { ...income, [field]: value } : income
    ));
  };

  const addExpense = () => {
    const newExpense: Expense = {
      id: Date.now().toString(),
      category: '',
      amount: 0
    };
    setExpenses([...expenses, newExpense]);
  };

  const removeExpense = (id: string) => {
    if (expenses.length > 1) {
      setExpenses(expenses.filter(expense => expense.id !== id));
    }
  };

  const updateExpense = (id: string, field: keyof Expense, value: string | number) => {
    setExpenses(expenses.map(expense => 
      expense.id === id ? { ...expense, [field]: value } : expense
    ));
  };

  const calculateBudget = () => {
    const totalIncome = incomes.reduce((sum, income) => sum + (income.amount || 0), 0);
    const totalExpenses = expenses.reduce((sum, expense) => sum + (expense.amount || 0), 0);
    const remaining = totalIncome - totalExpenses;

    // Find largest expense category
    const largestExpense = expenses.reduce((max, expense) => 
      (expense.amount || 0) > (max.amount || 0) ? expense : max, 
      { category: '', amount: 0 }
    );

    const suggestions: string[] = [];
    let status: 'healthy' | 'warning' | 'danger' = 'healthy';

    // Check for overspending
    if (remaining < 0) {
      status = 'danger';
      suggestions.push(`🚨 Alert: You are $${Math.abs(remaining).toFixed(2)} over budget. Review your expenses or increase income.`);
    }

    // Large expense category analysis
    if (totalIncome > 0 && (largestExpense.amount / totalIncome) > 0.3) {
      if (status === 'healthy') status = 'warning';
      const percentage = ((largestExpense.amount / totalIncome) * 100).toFixed(1);
      suggestions.push(`💡 Your ${largestExpense.category} spending ($${largestExpense.amount.toFixed(2)}) is ${percentage}% of your income. Consider reducing this category to improve your financial health.`);
    }

    // Savings goal analysis
    const savingsGoalMet = remaining >= savingsGoal;
    if (savingsGoal > 0) {
      if (savingsGoalMet) {
        suggestions.push(`🎉 Excellent! You met your savings goal of $${savingsGoal.toFixed(2)}. Keep up the great work!`);
      } else {
        const shortfall = savingsGoal - remaining;
        if (shortfall > 0) {
          if (status === 'healthy') status = 'warning';
          suggestions.push(`📈 You're $${shortfall.toFixed(2)} short of your $${savingsGoal.toFixed(2)} savings goal. Try cutting discretionary spending or finding additional income sources.`);
        }
      }
    }

    // General recommendations
    if (suggestions.length === 0 && remaining > 0) {
      suggestions.push(`✅ Great job! Your budget is balanced with $${remaining.toFixed(2)} remaining. Consider increasing your savings goal or investing the extra funds.`);
    }

    const budgetAnalysis: BudgetAnalysis = {
      totalIncome,
      totalExpenses,
      remaining,
      savingsGoalMet,
      largestExpenseCategory: largestExpense.category,
      largestExpenseAmount: largestExpense.amount,
      suggestions,
      status
    };

    setAnalysis(budgetAnalysis);
  };

  useEffect(() => {
    calculateBudget();
  }, [incomes, expenses, savingsGoal]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-50 border-green-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'danger': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="w-5 h-5" />;
      case 'warning': return <AlertTriangle className="w-5 h-5" />;
      case 'danger': return <TrendingDown className="w-5 h-5" />;
      default: return <Calculator className="w-5 h-5" />;
    }
  };

  if (currentPage === 'history') {
    return <HistoryPage onBack={() => setCurrentPage('budget')} user={user} />;
  }

  return (
    <div className="min-h-screen relative">
      <AnimatedBackground />
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 relative z-10">
          <div className="text-center flex-1">
            <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center justify-center gap-3">
              <DollarSign className="w-10 h-10 text-blue-600" />
              Budget Optimizer Pro
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Take control of your finances with intelligent budget analysis and personalized recommendations
            </p>
            {user && lastSaved && (
              <div className="flex items-center justify-center gap-2 mt-2 text-sm text-gray-500">
                <Cloud className="w-4 h-4" />
                <span>Last saved: {lastSaved.toLocaleString()}</span>
                {saveStatus === 'saving' && <span className="text-blue-600">Saving...</span>}
                {saveStatus === 'saved' && <span className="text-green-600">✓ Saved</span>}
                {saveStatus === 'error' && <span className="text-red-600">✗ Save failed</span>}
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <button
                  onClick={() => setShowReminderModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors shadow-lg"
                >
                  <Bell className="w-4 h-4" />
                  Reminders
                </button>
                <button
                  onClick={() => setCurrentPage('history')}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors shadow-lg"
                >
                  <BarChart3 className="w-4 h-4" />
                  View History
                </button>
                <button
                  onClick={saveBudgetData}
                  disabled={saveStatus === 'saving'}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-lg disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saveStatus === 'saving' ? 'Saving...' : 'Save'}
                </button>
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg">
                  <User className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-700">{user.email}</span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-lg"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setCurrentPage('history')}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors shadow-lg"
                >
                  <BarChart3 className="w-4 h-4" />
                  View History
                </button>
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
                >
                  <User className="w-4 h-4" />
                  Sign In / Sign Up
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto relative z-10">
          {/* Input Section */}
          <div className="space-y-6">
            {/* Income Sources */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <h2 className="text-xl font-semibold text-gray-900">Income Sources</h2>
              </div>
              <div className="space-y-3">
                {incomes.map((income) => (
                  <div key={income.id} className="flex gap-3">
                    <input
                      type="text"
                      placeholder="Income source (e.g., Primary Job)"
                      value={income.source}
                      onChange={(e) => updateIncome(income.id, 'source', e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <input
                      type="number"
                      placeholder="Amount"
                      value={income.amount || ''}
                      onChange={(e) => updateIncome(income.id, 'amount', parseFloat(e.target.value) || 0)}
                      className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      onClick={() => removeIncome(income.id)}
                      disabled={incomes.length === 1}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addIncome}
                  className="flex items-center gap-2 text-blue-600 hover:bg-blue-50 px-3 py-2 rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Income Source
                </button>
              </div>
            </div>

            {/* Expenses */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center gap-2 mb-4">
                <PieChart className="w-5 h-5 text-purple-600" />
                <h2 className="text-xl font-semibold text-gray-900">Expenses</h2>
              </div>
              <div className="space-y-3">
                {expenses.map((expense) => (
                  <div key={expense.id} className="flex gap-3">
                    <input
                      type="text"
                      placeholder="Category (e.g., Housing, Food, Transport, Utilities)"
                      value={expense.category}
                      onChange={(e) => updateExpense(expense.id, 'category', e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                    <input
                      type="number"
                      placeholder="Amount"
                      value={expense.amount || ''}
                      onChange={(e) => updateExpense(expense.id, 'amount', parseFloat(e.target.value) || 0)}
                      className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                    <button
                      onClick={() => removeExpense(expense.id)}
                      disabled={expenses.length === 1}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addExpense}
                  className="flex items-center gap-2 text-purple-600 hover:bg-purple-50 px-3 py-2 rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Expense Category
                </button>
              </div>
            </div>

            {/* Savings Goal */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-orange-600" />
                <h2 className="text-xl font-semibold text-gray-900">Savings Goal</h2>
              </div>
              <input
                type="number"
                placeholder="Monthly savings target"
                value={savingsGoal || ''}
                onChange={(e) => setSavingsGoal(parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Analysis Section */}
          <div className="space-y-6">
            {analysis && (
              <>
                {/* Summary Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border border-gray-100">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-gray-600">Total Income</span>
                    </div>
                    <p className="text-2xl font-bold text-green-600">
                      ${analysis.totalIncome.toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border border-gray-100">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingDown className="w-4 h-4 text-red-600" />
                      <span className="text-sm font-medium text-gray-600">Total Expenses</span>
                    </div>
                    <p className="text-2xl font-bold text-red-600">
                      ${analysis.totalExpenses.toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* Budget Status */}
                <div className={`rounded-xl p-6 border-2 backdrop-blur-sm ${getStatusColor(analysis.status)}`}>
                  <div className="flex items-center gap-3 mb-4">
                    {getStatusIcon(analysis.status)}
                    <h3 className="text-xl font-semibold">Budget Status</h3>
                  </div>
                  <div className="mb-4">
                    <p className="text-lg font-medium">
                      Remaining: 
                      <span className={`ml-2 ${analysis.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ${analysis.remaining.toFixed(2)}
                      </span>
                    </p>
                    {savingsGoal > 0 && (
                      <div className="mt-2">
                        <div className="flex justify-between text-sm mb-1">
                          <span>Savings Progress</span>
                          <span>
                            ${Math.max(0, analysis.remaining).toFixed(2)} / ${savingsGoal.toFixed(2)}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${analysis.savingsGoalMet ? 'bg-green-500' : 'bg-orange-500'}`}
                            style={{
                              width: `${Math.min(100, (Math.max(0, analysis.remaining) / savingsGoal) * 100)}%`
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Recommendations */}
                <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-gray-100">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-blue-600" />
                    Financial Insights & Recommendations
                  </h3>
                  <div className="space-y-3">
                    {analysis.suggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        className="p-4 bg-gray-50 rounded-lg border-l-4 border-blue-500"
                      >
                        <p className="text-gray-800 leading-relaxed">{suggestion}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 pt-8 border-t border-gray-200 relative z-10">
          <p className="text-gray-500">
            Take control of your financial future with data-driven insights and smart budgeting.
          </p>
        </div>
      </div>

      {/* Modals */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuth={handleAuth}
      />
      <ReminderModal
        isOpen={showReminderModal}
        onClose={() => setShowReminderModal(false)}
        onSetReminder={handleSetReminder}
      />
    </div>
  );
}

export default App;