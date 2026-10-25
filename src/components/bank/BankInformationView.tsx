import React, { useState } from 'react';
import {
  Building2,
  QrCode,
  CreditCard,
  PlusCircle,
  Trash2,
  Copy,
  Check,
  TrendingDown,
  TrendingUp,
  Wallet,
  ShieldCheck,
  FileText,
  AlertCircle,
  ExternalLink,
  Edit3,
  Save,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrencyBengali, toBengaliNumerals } from '../../utils/calculations';
import { extractDirectImageUrl } from '../../utils/imageUtils';
import { FoundationExpense } from '../../types';

export const BankInformationView: React.FC = () => {
  const {
    config,
    updateConfig,
    currentUser,
    financialTotals,
    expenses,
    addExpense,
    removeExpense,
    totalExpenses,
    netReserveBalance,
    isGuestMode,
    triggerSuccess,
    triggerWarning,
  } = useApp();

  const isModerator =
    !isGuestMode && (currentUser.role === 'APP_MODERATOR' || currentUser.role === 'MODERATOR');

  // Bank edit state
  const bankDetails = config.bankDetails || {
    bankName: 'সোনালী ব্যাংক পিএলসি',
    accountName: 'বেসিস সমবায় সঞ্চয় তহবিল',
    accountNumber: '120.101.8892',
    branchName: 'উত্তরা মডেল টাউন শাখা, ঢাকা',
    routingNumber: '200261572',
    swiftCode: 'BSONBDDH',
    qrCodeImageUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=BASIS-FOUNDATION-BANK-DEPOSIT-ACC-1201018892',
    bkashNumber: '01712-345678 (মার্চেন্ট)',
    nagadNumber: '01812-345678',
    rocketNumber: '01912-345678-9',
    instructions: 'ব্যাংক ডিপোজিট বা ফান্ড ট্রান্সফারের সময় রেফারেন্স হিসেবে আপনার সদস্য আইডি উল্লেখ করুন।',
  };

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // New QR code edit state
  const [qrInput, setQrInput] = useState(bankDetails.qrCodeImageUrl || '');
  const [isEditingQr, setIsEditingQr] = useState(false);

  // New Expense form modal state
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState<FoundationExpense['category']>('OFFICE');
  const [expAmount, setExpAmount] = useState<number | ''>('');
  const [expDate, setExpDate] = useState(new Date().toISOString().slice(0, 10));
  const [expVoucher, setExpVoucher] = useState('');
  const [expNotes, setExpNotes] = useState('');

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSaveQr = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = extractDirectImageUrl(qrInput);
    updateConfig({
      bankDetails: {
        ...bankDetails,
        qrCodeImageUrl: cleanUrl,
      },
    });
    setIsEditingQr(false);
    triggerSuccess('ব্যাংকের QR কোড লিংক সফলভাবে হালনাগাদ করা হয়েছে!');
  };

  const handleToggleDisplayBalance = (mode: 'GROSS' | 'NET_AFTER_EXPENSE') => {
    updateConfig({
      dashboardBalanceDisplay: mode,
    });
    triggerSuccess(
      mode === 'NET_AFTER_EXPENSE'
        ? 'ড্যাশবোর্ডে খরচ বাদ দিয়ে প্রকৃত অবশিষ্ট তহবিল প্রদর্শিত হবে।'
        : 'ড্যাশবোর্ডে গ্রস মোট জমাকৃত টাকা প্রদর্শিত হবে।'
    );
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim() || !expAmount || Number(expAmount) <= 0) {
      triggerWarning('অসম্পূর্ণ তথ্য', 'সঠিক বিবরণ ও খরচের পরিমাণ প্রদান করুন।');
      return;
    }

    addExpense({
      title: expTitle.trim(),
      category: expCategory,
      amount: Number(expAmount),
      expenseDate: expDate,
      approvedBy: currentUser.name,
      voucherRef: expVoucher.trim() || undefined,
      notes: expNotes.trim() || undefined,
    });

    setExpTitle('');
    setExpAmount('');
    setExpVoucher('');
    setExpNotes('');
    setIsExpenseModalOpen(false);
  };

  const cleanQrCode = extractDirectImageUrl(bankDetails.qrCodeImageUrl);

  return (
    <div className="space-y-6 pb-16">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-black">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white">
                  প্রাতিষ্ঠানিক ব্যাংক হিসাব ও তহবিল খরচ
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  বেসিস ফাউন্ডেশনের অনুমোদিত ব্যাংকিং চ্যানেল, কিউআর কোড স্ক্যান ও তহবিল ব্যয়ের হিসাব।
                </p>
              </div>
            </div>
          </div>

          {isModerator && (
            <button
              onClick={() => setIsExpenseModalOpen(true)}
              className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs shadow-lg shadow-rose-600/30 transition-all flex items-center gap-2 cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              <span>নতুন খরচ / ব্যয় লিপিবদ্ধ করুন</span>
            </button>
          )}
        </div>
      </div>

      {/* Financial Health Summary Cards: Gross Deposits, Expenses, Net Balance (Requirement 11) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Gross Collections */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">সর্বমোট জমাকৃত সঞ্চয় (Gross)</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-400">
            {formatCurrencyBengali(financialTotals.totalApproved)}
          </div>
          <p className="text-[11px] text-slate-500 font-bold">
            সকল সদস্যের অনুমোদিত সঞ্চয় কিস্তির মোট পরিমাণ
          </p>
        </div>

        {/* Card 2: Total Expenses */}
        <div className="bg-slate-900 border border-rose-900/40 rounded-3xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-300">মোট প্রাতিষ্ঠানিক ব্যয় ও খরচ</span>
            <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-rose-400">
            {formatCurrencyBengali(totalExpenses)}
          </div>
          <p className="text-[11px] text-rose-400/80 font-bold">
            মোট <strong className="text-white font-black">{toBengaliNumerals(expenses.length)}</strong> টি খাতে তহবিল খরচ লিপিবদ্ধ
          </p>
        </div>

        {/* Card 3: Net Actual Balance */}
        <div className="bg-gradient-to-br from-slate-900 via-emerald-950/40 to-slate-900 border-2 border-emerald-500/50 rounded-3xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-emerald-300">প্রকৃত অবশিষ্ট তহবিল (Net Balance)</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {formatCurrencyBengali(netReserveBalance)}
          </div>
          <p className="text-[11px] text-emerald-400 font-bold">
            মোট জমা থেকে খরচ বাদ দিয়ে বর্তমান নিট জমা
          </p>
        </div>
      </div>

      {/* Requirement 11 Option: Choose what to show on Dashboard */}
      {isModerator && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <span className="font-black text-white text-sm block">
              ড্যাশবোর্ডে জমার ব্যালেন্স প্রদর্শনের ধরণ (Dashboard Balance Mode):
            </span>
            <p className="text-slate-400">
              আপনি কি ড্যাশবোর্ডে মোট সংগৃহীত টাকা (Gross) দেখাতে চান নাকি খরচ বাদ দিয়ে একচুয়াল জমার টাকা (Net Actual) দেখাতে চান?
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleToggleDisplayBalance('GROSS')}
              className={`py-2 px-3 rounded-xl font-black text-xs transition-all cursor-pointer ${
                config.dashboardBalanceDisplay !== 'NET_AFTER_EXPENSE'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              গ্রস মোট জমা (Gross)
            </button>

            <button
              onClick={() => handleToggleDisplayBalance('NET_AFTER_EXPENSE')}
              className={`py-2 px-3 rounded-xl font-black text-xs transition-all cursor-pointer ${
                config.dashboardBalanceDisplay === 'NET_AFTER_EXPENSE'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              খরচ বাদে প্রকৃত জমা (Net)
            </button>
          </div>
        </div>
      )}

      {/* Bank Account Details & QR Code Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Official Bank Account Specs */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-400" />
              <h3 className="font-black text-white text-base">ব্যাংক একাউন্ট বিবরণী</h3>
            </div>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              অফিসিয়াল একাউন্ট
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {/* Bank Name */}
            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800/80 flex items-center justify-between">
              <div>
                <span className="text-slate-400 block text-[11px] font-bold">ব্যাংকের নাম:</span>
                <strong className="text-white text-sm font-black">{bankDetails.bankName}</strong>
              </div>
            </div>

            {/* Account Name */}
            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800/80 flex items-center justify-between">
              <div>
                <span className="text-slate-400 block text-[11px] font-bold">একাউন্টের নাম:</span>
                <strong className="text-white text-sm font-black">{bankDetails.accountName}</strong>
              </div>
              <button
                onClick={() => handleCopy(bankDetails.accountName, 'accName')}
                className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="কপি করুন"
              >
                {copiedKey === 'accName' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Account Number */}
            <div className="p-3 rounded-2xl bg-slate-950 border border-emerald-900/50 flex items-center justify-between">
              <div>
                <span className="text-slate-400 block text-[11px] font-bold">হিসাব নম্বর (Account Number):</span>
                <span className="text-emerald-400 font-mono text-base font-black tracking-wider">
                  {bankDetails.accountNumber}
                </span>
              </div>
              <button
                onClick={() => handleCopy(bankDetails.accountNumber, 'accNo')}
                className="p-2 rounded-xl bg-emerald-600/30 hover:bg-emerald-600 text-emerald-300 hover:text-white transition-colors cursor-pointer"
                title="হিসাব নম্বর কপি করুন"
              >
                {copiedKey === 'accNo' ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Branch & Routing Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800/80">
                <span className="text-slate-400 block text-[11px] font-bold">শাখা (Branch):</span>
                <strong className="text-slate-200 font-bold">{bankDetails.branchName}</strong>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800/80 flex items-center justify-between">
                <div>
                  <span className="text-slate-400 block text-[11px] font-bold">রাউটিং নম্বর (Routing):</span>
                  <span className="font-mono text-slate-200 font-black">{bankDetails.routingNumber || '200261572'}</span>
                </div>
                <button
                  onClick={() => handleCopy(bankDetails.routingNumber || '200261572', 'routing')}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                >
                  {copiedKey === 'routing' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>

            {/* Mobile Financial Services (MFS) */}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <span className="font-black text-slate-300 text-xs block">মোবাইল ব্যাংকিং চ্যানেলসমূহ:</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="p-2.5 rounded-xl bg-pink-950/20 border border-pink-900/40 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-pink-400 font-bold block">বিকাশ (bKash):</span>
                    <span className="font-mono text-white font-bold">{bankDetails.bkashNumber || '01712-345678'}</span>
                  </div>
                  <button
                    onClick={() => handleCopy(bankDetails.bkashNumber || '01712-345678', 'bkash')}
                    className="p-1 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {copiedKey === 'bkash' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>

                <div className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-900/40 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-amber-400 font-bold block">নগদ (Nagad):</span>
                    <span className="font-mono text-white font-bold">{bankDetails.nagadNumber || '01812-345678'}</span>
                  </div>
                  <button
                    onClick={() => handleCopy(bankDetails.nagadNumber || '01812-345678', 'nagad')}
                    className="p-1 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {copiedKey === 'nagad' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>

                <div className="p-2.5 rounded-xl bg-indigo-950/20 border border-indigo-900/40 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-indigo-400 font-bold block">রকেট (Rocket):</span>
                    <span className="font-mono text-white font-bold">{bankDetails.rocketNumber || '01912-345678-9'}</span>
                  </div>
                  <button
                    onClick={() => handleCopy(bankDetails.rocketNumber || '01912-345678-9', 'rocket')}
                    className="p-1 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {copiedKey === 'rocket' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Hosted QR Code Card with Input Box for Moderator (Requirement 11) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-emerald-400" />
                <h3 className="font-black text-white text-base">স্ক্যান ও পে কিউআর কোড (QR Code)</h3>
              </div>
              {isModerator && (
                <button
                  onClick={() => setIsEditingQr(!isEditingQr)}
                  className="p-1.5 rounded-lg text-emerald-400 hover:bg-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{isEditingQr ? 'বাতিল' : 'QR কোড এডিট'}</span>
                </button>
              )}
            </div>

            {/* Hosted QR Code Image Input for Moderator */}
            {isEditingQr && isModerator && (
              <form onSubmit={handleSaveQr} className="p-3.5 rounded-2xl bg-slate-950 border border-emerald-500/50 space-y-2 text-xs">
                <label className="font-black text-white block">
                  ব্যাংকের হোস্টেড QR কোড লিংক (ImgBB / hosted link / html / bbcode):
                </label>
                <input
                  type="text"
                  placeholder="https://i.ibb.co/.../qr.png অথবা যেকোনো হোস্টেড লিংক"
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                  required
                />
                <p className="text-[10px] text-slate-400">
                  * ImgBB বা যেকোনো সাইটের ভিউয়ার লিংক বা HTML কোড দিলে স্বয়ংক্রিয়ভাবে ডিরেক্ট ছবি এক্সট্রাক্ট হবে।
                </p>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="submit"
                    className="py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>QR লিংক সেভ করুন</span>
                  </button>
                </div>
              </form>
            )}

            {/* QR Image Display */}
            <div className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-inner border border-slate-200">
              {cleanQrCode ? (
                <img
                  src={cleanQrCode}
                  alt="Bank Deposit QR Code"
                  className="w-48 h-48 object-contain rounded-lg"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=BASIS-FOUNDATION-BANK-DEPOSIT-ACC-1201018892';
                  }}
                />
              ) : (
                <div className="w-48 h-48 flex items-center justify-center text-slate-400 text-xs italic">
                  কোনো QR কোড ছবি সংযুক্ত নেই
                </div>
              )}
              <span className="mt-2 text-slate-800 font-bold text-xs">
                যেকোনো ব্যাংকিং অ্যাপ দিয়ে স্ক্যান করে ডিপোজিট করুন
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-400 space-y-1">
              <span className="font-bold text-slate-300 block">জমা প্রদানের নিয়মাবলী:</span>
              <p className="leading-relaxed">
                ১. ডিপোজিট বা ট্রান্সফার করার পর ট্রানজেকশন আইডি ও ভাউচারের স্ক্রিনশট সংরক্ষণ করুন।
              </p>
              <p className="leading-relaxed">
                ২. অ্যাপের <strong>মাসিক সঞ্চয় খাতা</strong> থেকে "টাকা জমা দিন" এ গিয়ে জমা সাবমিট করুন।
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Expenses Table (খরচ ও ব্যয়ের বিস্তারিত বিবরণ) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h3 className="font-black text-white text-base flex items-center gap-2">
              <FileText className="w-5 h-5 text-rose-400" />
              <span>প্রাতিষ্ঠানিক ব্যয়ের খাতা ({toBengaliNumerals(expenses.length)} টি এন্ট্রি)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              ফাউন্ডেশনের বিভিন্ন প্রশাসনিক, সেবা ও ব্যবস্থাপনাগত খরচের পুঙ্খানুপুঙ্খ অডিট ট্রেইল।
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400">সর্বমোট ব্যয়:</span>
            <span className="text-lg font-black text-rose-400 block">
              {formatCurrencyBengali(totalExpenses)}
            </span>
          </div>
        </div>

        {/* Expenses List */}
        <div className="space-y-2.5">
          {expenses.length === 0 ? (
            <div className="p-8 text-center bg-slate-950/60 rounded-2xl border border-slate-800 text-slate-400 text-xs">
              এখনও কোনো খরচের রেকর্ড যুক্ত করা হয়নি।
            </div>
          ) : (
            expenses.map((exp) => (
              <div
                key={exp.id}
                className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <strong className="text-white font-black text-sm">{exp.title}</strong>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      {exp.category === 'OFFICE'
                        ? 'অফিস ব্যয়'
                        : exp.category === 'EVENT'
                        ? 'সভা ও রিফ্রেশমেন্ট'
                        : exp.category === 'BANK_CHARGE'
                        ? 'ব্যাংক ফি'
                        : exp.category === 'WELFARE'
                        ? 'কল্যাণ অনুদান'
                        : 'বিবিধ'}
                    </span>
                    {exp.voucherRef && (
                      <span className="font-mono text-[10px] text-emerald-400 font-bold">
                        ভাউচার: {exp.voucherRef}
                      </span>
                    )}
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    তারিখ: {exp.expenseDate} • অনুমোদনে: {exp.approvedBy} {exp.notes && `• নোট: ${exp.notes}`}
                  </p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className="text-base font-black text-rose-400">
                    -{formatCurrencyBengali(exp.amount)}
                  </span>

                  {isModerator && (
                    <button
                      onClick={() => {
                        if (confirm(`আপনি কি "${exp.title}" খরচের রেকর্ডটি মুছে ফেলতে চান?`)) {
                          removeExpense(exp.id);
                        }
                      }}
                      className="p-1.5 rounded-xl bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                      title="খরচের রেকর্ড মুছুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add New Expense Modal */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-black">
                  <PlusCircle className="w-4 h-4" />
                </div>
                <h3 className="font-black text-white text-base">নতুন ব্যয় / খরচ এন্ট্রি</h3>
              </div>
              <button
                onClick={() => setIsExpenseModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddExpense} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-black text-slate-300">খরচের বিবরণ / খাত:</label>
                <input
                  type="text"
                  placeholder="যেমন: মাসিক অফিস খাতা ও রশিদ প্রিন্টিং খরচ"
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-black text-slate-300">খরচের পরিমাণ (টাকা):</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="৳ 0"
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-rose-400 font-black text-sm"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-black text-slate-300">খরচের ধরণ:</label>
                  <select
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="OFFICE">অফিস ব্যয়</option>
                    <option value="EVENT">সভা ও রিফ্রেশমেন্ট</option>
                    <option value="BANK_CHARGE">ব্যাংক সার্ভিস চার্জ</option>
                    <option value="WELFARE">সদস্য কল্যাণ / সাহায্য</option>
                    <option value="MISC">বিবিধ</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-black text-slate-300">খরচের তারিখ:</label>
                  <input
                    type="date"
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-black text-slate-300">ভাউচার / রসিদ নং:</label>
                  <input
                    type="text"
                    placeholder="VCH-2026-00X"
                    value={expVoucher}
                    onChange={(e) => setExpVoucher(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-black text-slate-300">মন্তব্য (ঐচ্ছিক):</label>
                <input
                  type="text"
                  placeholder="অতিরিক্ত কোনো তথ্য থাকলে লিখুন..."
                  value={expNotes}
                  onChange={(e) => setExpNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsExpenseModalOpen(false)}
                  className="py-2 px-4 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black shadow-md shadow-rose-600/30"
                >
                  খরচ সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
