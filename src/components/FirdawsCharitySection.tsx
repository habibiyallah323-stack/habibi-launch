import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  Droplets,
  BookOpen,
  Users,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Send,
  CheckCircle2,
  Gift,
  Coins,
  Globe,
  Award,
  ArrowUpRight,
  Flame,
  Check,
  Mail,
} from 'lucide-react';
import { FirdawsLogo } from './FirdawsLogo';
import { sereneAudio } from '../utils/audioPlayer';
import confetti from 'canvas-confetti';
import { OFFICIAL_INQUIRIES_EMAIL } from '../lib/firebase';

interface FirdawsCharitySectionProps {
  onOpenInquiryModal?: (category: string) => void;
  onOpenVipModal?: () => void;
}

export const FirdawsCharitySection: React.FC<FirdawsCharitySectionProps> = ({
  onOpenInquiryModal,
  onOpenVipModal,
}) => {
  const [selectedPillar, setSelectedPillar] = useState<number>(0);
  const [donationAmount, setDonationAmount] = useState<number>(50);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [donorName, setDonorName] = useState<string>('');
  const [donorEmail, setDonorEmail] = useState<string>('');
  const [donationType, setDonationType] = useState<'Sadaqah Jariyah' | 'Zakat Eligible' | 'Emergency Relief'>('Sadaqah Jariyah');
  const [isDonating, setIsDonating] = useState<boolean>(false);
  const [donationCompleted, setDonationCompleted] = useState<boolean>(false);

  const causes = [
    {
      id: 'water',
      title: 'Clean Water Wells & Solar Pumps',
      subtitle: 'Sadaqah Jariyah that continues giving for generations',
      description: 'Building deep-aquifer clean drinking water wells and solar filtration systems in remote dry villages.',
      icon: Droplets,
      metric: '184+ Wells Drilled',
      costPerUnit: '$350 / Full Well or $25 / Share',
      color: '#38bdf8',
      bgGlow: 'from-[#0284c7]/20',
      badge: 'Continuous Sadaqah',
      impactEstimate: (amt: number) => `Provides ${Math.round(amt * 12)} Liters of pure drinking water to families in need.`,
    },
    {
      id: 'orphans',
      title: 'Orphan & Widow Holistic Sponsorship',
      subtitle: 'Nutritional food, shelter, school tuition & healthcare',
      description: 'Providing monthly financial stipends, psychological support, and school supplies for orphaned children.',
      icon: Heart,
      metric: '1,240+ Orphans Supported',
      costPerUnit: '$45 / Month per child',
      color: '#f43f5e',
      bgGlow: 'from-[#e11d48]/20',
      badge: 'Prophetic Blessing',
      impactEstimate: (amt: number) => `Covers ${Math.max(1, Math.round(amt / 45))} month(s) of schooling & nutrition for a child.`,
    },
    {
      id: 'food',
      title: 'Emergency Food Aid & Ramadan Iftar',
      subtitle: 'Hot meals and staple food parcels for crisis zones',
      description: 'Delivering rice, flour, oil, dates, and baby formula directly to displaced and impoverished households.',
      icon: Users,
      metric: '85,000+ Meals Served',
      costPerUnit: '$30 / Family Food Parcel',
      color: '#34d399',
      bgGlow: 'from-[#10b981]/20',
      badge: 'Zakat Eligible',
      impactEstimate: (amt: number) => `Supplies ${Math.max(1, Math.round(amt / 15))} week(s) of wholesome food rations to a family.`,
    },
    {
      id: 'quran',
      title: 'Quranic Education & Madrassah Classrooms',
      subtitle: 'Empowering children with knowledge, faith, and virtue',
      description: 'Building rural learning centers, printing Mus’hafs, and supporting volunteer Islamic teachers.',
      icon: BookOpen,
      metric: '42 Learning Centers',
      costPerUnit: '$20 / Student Kit',
      color: '#dfb15b',
      bgGlow: 'from-[#d4af37]/20',
      badge: 'Knowledge Legacy',
      impactEstimate: (amt: number) => `Funds ${Math.max(1, Math.round(amt / 20))} Quran learning kits and textbooks.`,
    },
  ];

  const currentCause = causes[selectedPillar];

  const handlePledgeDonation = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAmount = customAmount ? parseFloat(customAmount) : donationAmount;
    if (isNaN(finalAmount) || finalAmount <= 0) return;

    setIsDonating(true);
    sereneAudio.playPrayerChime();

    setTimeout(() => {
      setIsDonating(false);
      setDonationCompleted(true);
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#34d399', '#dfb15b', '#064e3b', '#ffffff'],
      });
    }, 1000);
  };

  const handleResetDonation = () => {
    setDonationCompleted(false);
    setCustomAmount('');
    setDonorName('');
    setDonorEmail('');
  };

  return (
    <section
      id="firdaws-charity"
      className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative scroll-mt-20 overflow-hidden"
    >
      {/* Ambient Emerald & Gold Radiance */}
      <div className="absolute top-1/4 -left-48 w-96 h-96 bg-gradient-to-tr from-[#064e3b]/30 via-[#10b981]/15 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 -right-48 w-96 h-96 bg-gradient-to-bl from-[#dfb15b]/20 via-[#34d399]/15 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Header Banner */}
      <div className="text-center space-y-4 mb-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#08291c] border border-[#1b533b] text-xs font-mono text-[#85e3b3] shadow-md"
        >
          <ShieldCheck className="w-4 h-4 text-[#34d399]" />
          <span>Official Global Humanitarian Partnership</span>
        </motion.div>

        {/* Firdaws Logo Hero Card */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center justify-center pt-2"
        >
          <div className="p-4 sm:p-6 rounded-3xl bg-gradient-to-b from-[#092318] to-[#04130d] border-2 border-[#1e503a] shadow-2xl shadow-black/60 inline-flex flex-col sm:flex-row items-center gap-4 group">
            <FirdawsLogo variant="horizontal" size="xl" />
          </div>
        </motion.div>

        <p className="text-xs sm:text-sm text-[#8fa89b] max-w-2xl mx-auto leading-relaxed pt-2">
          Muslim Deen has partnered with <strong className="text-[#f5f8f6]">Firdaws Charity Organization</strong> to ensure your daily worship translates into real-world blessings for orphans, water-deprived villages, and communities in need worldwide.
        </p>
      </div>

      {/* Key Partnership Pillars & Interactive Cause Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        {/* Left Column: Cause Selector Tabs */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-1 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#dfb15b] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Core Impact Pillars</span>
            </span>
            <span className="text-[11px] text-[#6d8d7d] font-mono">100% Direct Policy</span>
          </div>

          <div className="space-y-3">
            {causes.map((cause, index) => {
              const Icon = cause.icon;
              const isSelected = selectedPillar === index;

              return (
                <motion.div
                  key={cause.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => {
                    setSelectedPillar(index);
                    sereneAudio.playClickSound();
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#0d3424] to-[#09251a] border-[#34d399] shadow-lg shadow-[#10b981]/20'
                      : 'bg-[#081a13]/80 hover:bg-[#0d281d] border-[#183d2e] opacity-80 hover:opacity-100'
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                    style={{
                      backgroundColor: isSelected ? '#144632' : '#0a2218',
                      borderColor: isSelected ? cause.color : '#1f4d3a',
                      color: cause.color,
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#f5f8f6] truncate font-display">
                        {cause.title}
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#0d2c1f] text-[#34d399] border border-[#205e43] shrink-0">
                        {cause.badge}
                      </span>
                    </div>
                    <p className="text-xs text-[#8fa89b] mt-1 line-clamp-2 leading-relaxed">
                      {cause.subtitle}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[11px]">
                      <span className="font-semibold text-[#dfb15b]">{cause.costPerUnit}</span>
                      <span className="text-[#608070]">•</span>
                      <span className="text-[#85e3b3]">{cause.metric}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Quick Partner Inquiry Callout */}
          <div className="mt-4 p-4 rounded-2xl bg-[#061811] border border-[#1d4734] flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[#f5f8f6]">
                Corporate & Community Inquiries
              </div>
              <div className="text-[11px] text-[#719584]">
                Reach our joint coordination team: <a href={`mailto:${OFFICIAL_INQUIRIES_EMAIL}`} className="text-[#dfb15b] hover:underline font-mono">{OFFICIAL_INQUIRIES_EMAIL}</a>
              </div>
            </div>
            {onOpenInquiryModal && (
              <button
                onClick={() => onOpenInquiryModal('Firdaws Charity Partnership')}
                className="px-3 py-1.5 rounded-xl bg-[#113827] hover:bg-[#1a4f37] text-xs font-semibold text-[#85e3b3] border border-[#2b6d4d] transition-all cursor-pointer shrink-0"
              >
                Inquire
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Cause Simulator & Donation Pledge */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentCause.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
              className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#0b241a] via-[#071912] to-[#04100b] border-2 border-[#265e44] shadow-2xl space-y-6 relative overflow-hidden"
            >
              {/* Background cause glow */}
              <div
                className={`absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl ${currentCause.bgGlow} to-transparent rounded-full blur-3xl pointer-events-none`}
              />

              {/* Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#183d2c] pb-4 relative z-10">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#143e2c] border border-[#2b7151] text-[10px] font-bold text-[#34d399] uppercase tracking-wider">
                      Firdaws Project Spotlight
                    </span>
                    <span className="text-xs text-[#dfb15b] font-mono font-bold">
                      {currentCause.badge}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold font-display text-[#f5f8f6] mt-1">
                    {currentCause.title}
                  </h2>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-xs text-[#7d9e8e]">Pledge Standard</div>
                  <div className="text-sm sm:text-base font-bold text-[#dfb15b] font-mono">
                    {currentCause.costPerUnit}
                  </div>
                </div>
              </div>

              {/* Description & Impact Preview */}
              <p className="text-xs sm:text-sm text-[#a4c2b2] leading-relaxed relative z-10">
                {currentCause.description}
              </p>

              {/* Donation Pledge Simulator */}
              {donationCompleted ? (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="p-6 rounded-2xl bg-[#092c1e] border-2 border-[#34d399] text-center space-y-3 relative z-10"
                >
                  <div className="w-12 h-12 rounded-full bg-[#144933] border border-[#34d399] flex items-center justify-center text-[#34d399] mx-auto shadow-lg shadow-[#10b981]/30">
                    <Check className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold font-display text-[#f5f8f6]">
                    JazakAllah Khair for Your Pledge!
                  </h3>
                  <p className="text-xs text-[#8fa89b] max-w-md mx-auto">
                    Your intention of <strong className="text-[#dfb15b]">${customAmount || donationAmount}</strong> for <em>{currentCause.title}</em> has been registered with Firdaws Charity Organization.
                  </p>
                  <div className="pt-2 flex items-center justify-center gap-3">
                    <button
                      onClick={handleResetDonation}
                      className="px-4 py-2 rounded-xl bg-[#143d2c] hover:bg-[#1a4f38] text-xs font-semibold text-[#85e3b3] transition-colors cursor-pointer"
                    >
                      Make Another Pledge
                    </button>
                    {onOpenInquiryModal && (
                      <button
                        onClick={() => onOpenInquiryModal('Firdaws Direct Bank Transfer & Receipt')}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#10b981] text-xs font-bold text-[#08120e] transition-all cursor-pointer"
                      >
                        Request Official Tax Receipt
                      </button>
                    )}
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handlePledgeDonation} className="space-y-5 relative z-10">
                  {/* Donation Type Switcher */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#9cb5a8] block">
                      Intention Type
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['Sadaqah Jariyah', 'Zakat Eligible', 'Emergency Relief'] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => {
                            setDonationType(type);
                            sereneAudio.playClickSound();
                          }}
                          className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer truncate ${
                            donationType === type
                              ? 'bg-[#184834] text-[#34d399] border border-[#34d399] shadow-sm'
                              : 'bg-[#081b13] text-[#719584] hover:text-[#e8eee9] border border-[#183d2c]'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preset Amount Pills */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#9cb5a8] flex items-center justify-between">
                      <span>Select Pledge Amount (USD)</span>
                      <span className="text-[#34d399] font-mono text-xs">
                        Impact: {currentCause.impactEstimate(customAmount ? parseFloat(customAmount) || 0 : donationAmount)}
                      </span>
                    </label>

                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                      {[25, 50, 100, 250, 350].map((amt) => {
                        const isSelected = !customAmount && donationAmount === amt;
                        return (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => {
                              setDonationAmount(amt);
                              setCustomAmount('');
                              sereneAudio.playClickSound();
                            }}
                            className={`py-2.5 rounded-xl font-bold font-mono text-xs sm:text-sm transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-gradient-to-r from-[#dfb15b] to-[#10b981] text-[#08120e] shadow-md shadow-[#10b981]/25 scale-105'
                                : 'bg-[#0a2318] hover:bg-[#103022] text-[#85e3b3] border border-[#1e4e37]'
                            }`}
                          >
                            ${amt}
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-2">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)}
                        placeholder="Or enter custom amount in USD ($)"
                        className="w-full bg-[#071d14] border border-[#1e4e37] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#e8eee9] placeholder-[#4f7362] focus:outline-none focus:border-[#34d399] font-mono"
                      />
                    </div>
                  </div>

                  {/* Optional Donor Information */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <input
                      type="text"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      placeholder="Your Name / Anonymous"
                      className="bg-[#071d14] border border-[#1e4e37] rounded-xl px-3 py-2 text-xs text-[#e8eee9] placeholder-[#4f7362] focus:outline-none focus:border-[#34d399]"
                    />
                    <input
                      type="email"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      placeholder="Email for confirmation (optional)"
                      className="bg-[#071d14] border border-[#1e4e37] rounded-xl px-3 py-2 text-xs text-[#e8eee9] placeholder-[#4f7362] focus:outline-none focus:border-[#34d399]"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="text-[11px] text-[#6d8f7e] flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#34d399]" />
                      <span>Empowering Lives • Shaping Futures with Firdaws</span>
                    </div>

                    <button
                      type="submit"
                      disabled={isDonating}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs sm:text-sm text-[#08120e] bg-gradient-to-r from-[#dfb15b] via-[#34d399] to-[#10b981] hover:from-[#f6be3c] hover:to-[#34d399] shadow-lg shadow-[#10b981]/25 flex items-center justify-center gap-2 transition-all transform active:scale-98 cursor-pointer disabled:opacity-50"
                    >
                      <Heart className="w-4 h-4 fill-[#08120e]" />
                      <span>{isDonating ? 'Pledging...' : `Pledge $${customAmount || donationAmount} for ${currentCause.title.split(' ')[0]}`}</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Trust & Transparency Guarantee Badges */}
      <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 relative z-10">
        <div className="p-4 rounded-2xl bg-[#081e15] border border-[#184431] text-center space-y-1">
          <div className="text-lg font-bold text-[#dfb15b]">100%</div>
          <div className="text-xs font-semibold text-[#f5f8f6]">Donation Policy</div>
          <div className="text-[10px] text-[#719584]">Zero admin deductions on zakat</div>
        </div>

        <div className="p-4 rounded-2xl bg-[#081e15] border border-[#184431] text-center space-y-1">
          <div className="text-lg font-bold text-[#34d399]">Verified</div>
          <div className="text-xs font-semibold text-[#f5f8f6]">On-Ground Fieldwork</div>
          <div className="text-[10px] text-[#719584]">Direct community distribution</div>
        </div>

        <div className="p-4 rounded-2xl bg-[#081e15] border border-[#184431] text-center space-y-1">
          <div className="text-lg font-bold text-[#dfb15b]">Global</div>
          <div className="text-xs font-semibold text-[#f5f8f6]">Emergency Relief</div>
          <div className="text-[10px] text-[#719584]">Rapid response aid teams</div>
        </div>

        <div className="p-4 rounded-2xl bg-[#081e15] border border-[#184431] text-center space-y-1">
          <div className="text-lg font-bold text-[#34d399]">Secure</div>
          <div className="text-xs font-semibold text-[#f5f8f6]">Official Partnership</div>
          <div className="text-[10px] text-[#719584]">Empowering lives together</div>
        </div>
      </div>
    </section>
  );
};
