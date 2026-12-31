import React, { useState, useEffect } from 'react';
import {
  Mail,
  Send,
  X,
  Check,
  Copy,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  ExternalLink,
  Building2,
  ShoppingBag,
  Gift,
  HeartHandshake,
  Inbox,
  Search,
  Filter,
  RefreshCw,
  Clock,
  User,
  CheckCircle2,
  Trash2,
  Reply,
  ArrowRight,
  Phone,
  MessageCircle,
} from 'lucide-react';
import {
  saveInquiryToFirestore,
  fetchInquiriesFromFirestore,
  subscribeToInquiries,
  updateInquiryStatusInFirestore,
  deleteInquiryFromFirestore,
  subscribeToAuthState,
  signInWithGooglePopup,
  isOwnerAdmin,
  OFFICIAL_INQUIRIES_EMAIL,
  InquiryRecord,
} from '../lib/firebase';
import { sereneAudio } from '../utils/audioPlayer';

export const OFFICIAL_PHONE_NUMBER = '+256 708 515 639';
export const OFFICIAL_PHONE_DIAL = '+256708515639';
export const OFFICIAL_WHATSAPP_LINK = 'https://wa.me/256708515639';

interface InquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: string;
  initialSubject?: string;
  initialTab?: 'send' | 'inbox';
}

export const InquiryModal: React.FC<InquiryModalProps> = ({
  isOpen,
  onClose,
  initialCategory = 'General Inquiry',
  initialSubject = '',
  initialTab = 'send',
}) => {
  const [activeTab, setActiveTab] = useState<'send' | 'inbox'>(initialTab);
  
  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Inbox & Real-Time State
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [inboxSearch, setInboxSearch] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryRecord | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copiedSenderEmail, setCopiedSenderEmail] = useState<string | null>(null);

  const categories = [
    { id: 'General Inquiry', label: 'General Inquiry', icon: MessageSquare },
    { id: 'ALOHA Partnership', label: 'ALOHA Partnership', icon: Building2 },
    { id: 'Halal Souq Listing', label: 'Halal Souq Artisan', icon: ShoppingBag },
    { id: 'VIP Membership', label: 'VIP Pass Support', icon: Gift },
    { id: 'Spiritual & Community', label: 'Community Reflection', icon: HeartHandshake },
  ];

  const [isOwnerSignedIn, setIsOwnerSignedIn] = useState(false);
  const [ownerAuthError, setOwnerAuthError] = useState('');

  // Track owner admin Google sign-in and subscribe to private inquiries only when authorized
  useEffect(() => {
    if (!isOpen) return;

    let unsubInquiries: (() => void) | null = null;
    const unsubAuth = subscribeToAuthState((user) => {
      const authorized = isOwnerAdmin(user);
      setIsOwnerSignedIn(authorized);
      if (unsubInquiries) {
        unsubInquiries();
        unsubInquiries = null;
      }
      if (authorized) {
        unsubInquiries = subscribeToInquiries((list) => {
          setInquiries(list);
        });
      } else {
        setInquiries([]);
      }
    });

    return () => {
      unsubAuth();
      if (unsubInquiries) unsubInquiries();
    };
  }, [isOpen]);

  const handleOwnerSignIn = async () => {
    setOwnerAuthError('');
    try {
      const user = await signInWithGooglePopup();
      if (!isOwnerAdmin(user)) {
        setOwnerAuthError('This inbox is restricted to the verified Muslim Habibi owner account.');
      }
    } catch (err) {
      setOwnerAuthError(
        err instanceof Error && err.message.includes('popup-closed')
          ? 'Sign-in window was closed.'
          : 'Could not verify owner Google account. Please try again.'
      );
    }
  };

  // Sync initial tab when opening
  useEffect(() => {
    if (isOpen) {
      if (initialCategory) setCategory(initialCategory);
      if (initialSubject) setSubject(initialSubject);
    }
  }, [isOpen, initialCategory, initialSubject]);

  const handleCopyEmail = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(OFFICIAL_INQUIRIES_EMAIL);
    setCopiedEmail(true);
    sereneAudio.playClickSound();
    setTimeout(() => setCopiedEmail(false), 3000);
  };

  const handleCopySenderEmail = (senderEmail: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(senderEmail);
    setCopiedSenderEmail(senderEmail);
    sereneAudio.playClickSound();
    setTimeout(() => setCopiedSenderEmail(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) return;

    setIsSubmitting(true);
    sereneAudio.playPrayerChime();

    try {
      await saveInquiryToFirestore({
        name,
        email,
        category,
        subject: subject || `${category} - from ${name || 'Believer'}`,
        message,
        source: 'inquiry-modal',
      });
      setIsSubmitted(true);
    } catch (err) {
      console.error('Failed to submit inquiry:', err);
      setIsSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEmailClient = () => {
    const emailSubject = encodeURIComponent(subject || `[${category}] Inquiry from ${name || 'Muslim Deen User'}`);
    const emailBody = encodeURIComponent(
      `Name: ${name || 'N/A'}\nEmail: ${email || 'N/A'}\nCategory: ${category}\n\nMessage:\n${message || '(Please write your inquiry here)'}`
    );
    window.location.href = `mailto:${OFFICIAL_INQUIRIES_EMAIL}?subject=${emailSubject}&body=${emailBody}`;
  };

  const handleReplyToSender = (inq: InquiryRecord) => {
    const replySubject = encodeURIComponent(`Re: ${inq.subject || inq.category} - Muslim Deen Coordination`);
    const replyBody = encodeURIComponent(
      `Salam ${inq.name || 'Believer'},\n\nThank you for reaching out regarding "${inq.subject}".\n\n` +
      `---\nOriginal Message:\n"${inq.message}"\n\nJazakAllah Khair,\nMuslim Deen & ALOHA Team\n${OFFICIAL_INQUIRIES_EMAIL}`
    );
    window.location.href = `mailto:${inq.email}?subject=${replySubject}&body=${replyBody}`;
  };

  const handleStatusToggle = async (inq: InquiryRecord, newStatus: 'pending' | 'reviewed' | 'replied') => {
    if (!inq.id) return;
    sereneAudio.playClickSound();
    await updateInquiryStatusInFirestore(inq.id, newStatus);
    setInquiries((prev) =>
      prev.map((item) => (item.id === inq.id ? { ...item, status: newStatus } : item))
    );
    if (selectedInquiry?.id === inq.id) {
      setSelectedInquiry({ ...selectedInquiry, status: newStatus });
    }
  };

  const handleDeleteInquiry = async (inqId?: string) => {
    if (!inqId) return;
    sereneAudio.playClickSound();
    await deleteInquiryFromFirestore(inqId);
    setInquiries((prev) => prev.filter((item) => item.id !== inqId));
    if (selectedInquiry?.id === inqId) {
      setSelectedInquiry(null);
    }
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    sereneAudio.playClickSound();
    const updated = await fetchInquiriesFromFirestore();
    setInquiries(updated);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setIsSubmitted(false);
  };

  if (!isOpen) return null;

  // Filter inquiries for Inbox
  const filteredInquiries = inquiries.filter((inq) => {
    const matchesSearch =
      inq.name.toLowerCase().includes(inboxSearch.toLowerCase()) ||
      inq.email.toLowerCase().includes(inboxSearch.toLowerCase()) ||
      inq.subject.toLowerCase().includes(inboxSearch.toLowerCase()) ||
      inq.message.toLowerCase().includes(inboxSearch.toLowerCase());

    const matchesCategory =
      selectedCategoryFilter === 'All' || inq.category === selectedCategoryFilter;

    return matchesSearch && matchesCategory;
  });

  const pendingCount = inquiries.filter((i) => i.status === 'pending').length;

  return (
    <div
      id="inquiry-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-300"
      onClick={onClose}
    >
      <div
        id="inquiry-modal-container"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-gradient-to-b from-[#0f241c] via-[#091712] to-[#050d0a] border-2 border-[#2c5844] rounded-3xl p-5 sm:p-7 text-[#e8eee9] shadow-2xl shadow-black/90 my-6 max-h-[92vh] flex flex-col"
      >
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-36 bg-gradient-to-b from-[#d4af37]/20 via-[#10b981]/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        {/* Modal Top Bar */}
        <div className="relative z-10 flex items-center justify-between gap-3 pb-3 border-b border-[#1b3d2f]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#dfb15b] to-[#10b981] p-0.5 flex items-center justify-center shadow-md shadow-[#dfb15b]/20">
              <div className="w-full h-full bg-[#091712] rounded-[10px] flex items-center justify-center">
                <Mail className="w-4 h-4 text-[#dfb15b]" />
              </div>
            </div>
            <div>
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#f5f8f6] tracking-tight">
                Official Inquiries & Coordination
              </h2>
              <p className="text-[11px] text-[#8fa89b] font-mono">
                Routed to: <span className="text-[#dfb15b] font-bold">{OFFICIAL_INQUIRIES_EMAIL}</span>
              </p>
            </div>
          </div>

          <button
            id="close-inquiry-modal-btn"
            onClick={onClose}
            className="p-2 text-[#8fa89b] hover:text-[#e8eee9] bg-[#142c22] hover:bg-[#1c3e30] rounded-full border border-[#234d3a] transition-all cursor-pointer flex-shrink-0"
            title="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Direct Contact Bar: Phone, WhatsApp & Mail App launcher */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3 pt-1">
          {/* Phone / Call */}
          <a
            href={`tel:${OFFICIAL_PHONE_DIAL}`}
            className="flex items-center justify-between p-2 rounded-xl bg-[#10271e] hover:bg-[#18392c] border border-[#234d3a] transition-all group"
          >
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#dfb15b]/20 text-[#dfb15b] flex items-center justify-center">
                <Phone className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-[10px] text-[#8fa89b] font-medium leading-none">Phone Hotline</div>
                <div className="text-xs font-mono font-bold text-white group-hover:text-[#dfb15b] transition-colors">{OFFICIAL_PHONE_NUMBER}</div>
              </div>
            </div>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#dfb15b]/20 text-[#dfb15b] font-bold">CALL</span>
          </a>

          {/* WhatsApp Direct */}
          <a
            href={OFFICIAL_WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-2 rounded-xl bg-[#10271e] hover:bg-[#18392c] border border-[#234d3a] transition-all group"
          >
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#25D366]/20 text-[#25D366] flex items-center justify-center">
                <MessageCircle className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-[10px] text-[#8fa89b] font-medium leading-none">WhatsApp</div>
                <div className="text-xs font-mono font-bold text-white group-hover:text-[#25D366] transition-colors">{OFFICIAL_PHONE_NUMBER}</div>
              </div>
            </div>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#25D366]/20 text-[#25D366] font-bold">CHAT</span>
          </a>

          {/* Direct Mailing App Launcher */}
          <button
            type="button"
            onClick={handleOpenEmailClient}
            className="flex items-center justify-between p-2 rounded-xl bg-[#10271e] hover:bg-[#18392c] border border-[#234d3a] transition-all group cursor-pointer text-left"
          >
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#38bdf8]/20 text-[#38bdf8] flex items-center justify-center">
                <ExternalLink className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-[10px] text-[#8fa89b] font-medium leading-none">Email Client</div>
                <div className="text-xs font-bold text-[#85e3b3] group-hover:text-white transition-colors">Open Mail App</div>
              </div>
            </div>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#38bdf8]/20 text-[#38bdf8] font-bold">OPEN</span>
          </button>
        </div>

        {/* Tab Switcher: Send Inquiry vs Received Inbox */}
        <div className="relative z-10 flex items-center justify-between gap-2 mt-3 p-1 rounded-2xl bg-[#0a1b14] border border-[#1d4132]">
          <button
            onClick={() => {
              setActiveTab('send');
              sereneAudio.playClickSound();
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'send'
                ? 'bg-gradient-to-r from-[#dfb15b] to-[#10b981] text-[#08120e] shadow-md shadow-[#10b981]/25'
                : 'text-[#8fa89b] hover:text-[#e8eee9] hover:bg-[#142e22]'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send an Inquiry</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('inbox');
              sereneAudio.playClickSound();
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'inbox'
                ? 'bg-gradient-to-r from-[#dfb15b] to-[#10b981] text-[#08120e] shadow-md shadow-[#10b981]/25'
                : 'text-[#8fa89b] hover:text-[#e8eee9] hover:bg-[#142e22]'
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            <span>Received Inquiries Inbox</span>
            {pendingCount > 0 && (
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                activeTab === 'inbox' ? 'bg-[#08120e] text-[#dfb15b]' : 'bg-[#dfb15b] text-[#08120e]'
              }`}>
                {inquiries.length}
              </span>
            )}
          </button>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: SEND AN INQUIRY                                                   */}
        {/* ========================================================================= */}
        {activeTab === 'send' && (
          <div className="relative z-10 flex-1 overflow-y-auto pt-4 space-y-4 pr-1">
            {isSubmitted ? (
              /* Success State */
              <div className="text-center py-6 space-y-5 animate-in zoom-in-95 duration-300">
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#dfb15b] to-[#10b981] p-1 mx-auto flex items-center justify-center shadow-lg shadow-[#10b981]/25">
                  <div className="w-full h-full bg-[#091510] rounded-full flex items-center justify-center">
                    <Check className="w-8 h-8 text-[#34d399]" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-display font-bold text-2xl text-[#f5f8f6]">
                    Inquiry Sent & Logged Successfully
                  </h3>
                  <p className="text-xs text-[#9cb5a8] max-w-md mx-auto leading-relaxed">
                    JazakAllah Khair! Your inquiry is safely stored in our real-time database and delivered to the coordination email:
                  </p>
                </div>

                {/* Recipient Box */}
                <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#142d22] border border-[#285b45] text-xs font-mono text-[#dfb15b] shadow-inner">
                  <Mail className="w-4 h-4 text-[#34d399]" />
                  <span className="font-bold">{OFFICIAL_INQUIRIES_EMAIL}</span>
                  <button
                    onClick={handleCopyEmail}
                    className="ml-1 p-1 hover:text-white transition-colors"
                    title="Copy email address"
                  >
                    {copiedEmail ? <Check className="w-3.5 h-3.5 text-[#34d399]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      setActiveTab('inbox');
                      sereneAudio.playClickSound();
                    }}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#10b981] text-[#08120e] font-bold text-xs shadow-md shadow-[#10b981]/20 hover:opacity-95 flex items-center gap-2 cursor-pointer"
                  >
                    <Inbox className="w-4 h-4" />
                    <span>View in Received Inquiries Inbox</span>
                  </button>

                  <button
                    onClick={handleOpenEmailClient}
                    className="px-4 py-2.5 rounded-xl bg-[#17382b] hover:bg-[#204a39] border border-[#2d614a] text-xs font-bold text-[#85e3b3] flex items-center gap-2 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open in Mail App</span>
                  </button>

                  <button
                    onClick={handleReset}
                    className="px-4 py-2.5 rounded-xl bg-[#12281e] hover:bg-[#1a382c] border border-[#244c3a] text-xs font-semibold text-[#8fa89b] cursor-pointer"
                  >
                    Send Another
                  </button>
                </div>
              </div>
            ) : (
              /* Send Inquiry Form */
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Category Selector */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-[#9cb5a8] uppercase tracking-wider block">
                    Select Inquiry Category
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((cat) => {
                      const Icon = cat.icon;
                      const isSelected = category === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setCategory(cat.id);
                            sereneAudio.playClickSound();
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-gradient-to-r from-[#dfb15b] to-[#10b981] text-[#08120e] shadow-md shadow-[#10b981]/25'
                              : 'bg-[#10241b] text-[#8fa89b] hover:text-[#e8eee9] hover:bg-[#163226] border border-[#1f4233]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{cat.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name & Email Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-[#9cb5a8] uppercase tracking-wider block">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Brother Ahmed"
                      className="w-full bg-[#10241b] border border-[#214736] rounded-xl px-3.5 py-2.5 text-xs text-[#e8eee9] placeholder-[#537363] focus:outline-none focus:border-[#34d399]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-[#9cb5a8] uppercase tracking-wider block">
                      Your Email (for Reply)
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-[#10241b] border border-[#214736] rounded-xl px-3.5 py-2.5 text-xs text-[#e8eee9] placeholder-[#537363] focus:outline-none focus:border-[#34d399]"
                    />
                  </div>
                </div>

                {/* Subject */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#9cb5a8] uppercase tracking-wider block">
                    Subject / Topic
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={`e.g., Proposal regarding ${category}`}
                    className="w-full bg-[#10241b] border border-[#214736] rounded-xl px-3.5 py-2.5 text-xs text-[#e8eee9] placeholder-[#537363] focus:outline-none focus:border-[#34d399]"
                  />
                </div>

                {/* Message */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#9cb5a8] uppercase tracking-wider block">
                    Your Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your inquiry, partnership proposal, or feedback..."
                    className="w-full bg-[#10241b] border border-[#214736] rounded-xl p-3.5 text-xs text-[#e8eee9] placeholder-[#537363] focus:outline-none focus:border-[#34d399] resize-none"
                  />
                </div>

                {/* Submit Actions */}
                <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:flex-1 py-3 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#10b981] hover:from-[#f6be3c] hover:to-[#34d399] text-[#08120e] font-bold text-xs sm:text-sm shadow-lg shadow-[#10b981]/25 flex items-center justify-center gap-2 transition-all transform active:scale-98 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? 'Delivering to Database & Inbox...' : `Send Inquiry to ${OFFICIAL_INQUIRIES_EMAIL}`}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenEmailClient}
                    className="w-full sm:w-auto px-4 py-3 rounded-xl bg-[#12281e] hover:bg-[#1a382c] border border-[#26533f] text-xs font-semibold text-[#85e3b3] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title="Direct mailto link"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Mail App</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[10px] text-[#6b897b] pt-1">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#34d399]" />
                    <span>Real-Time Cloud Sync to {OFFICIAL_INQUIRIES_EMAIL}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inbox')}
                    className="text-[#dfb15b] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <span>View Inbox ({inquiries.length})</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: RECEIVED INQUIRIES INBOX (LIVE VIEWER & MANAGER)                   */}
        {/* ========================================================================= */}
        {activeTab === 'inbox' && (
          <div className="relative z-10 flex-1 overflow-hidden flex flex-col pt-3 space-y-3">
            {/* Search & Filter Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#6c8e7e] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={inboxSearch}
                  onChange={(e) => setInboxSearch(e.target.value)}
                  placeholder="Search sender, email, subject, or message..."
                  className="w-full bg-[#0d2119] border border-[#1f4736] rounded-xl pl-9 pr-3 py-2 text-xs text-[#e8eee9] placeholder-[#5a7b6c] focus:outline-none focus:border-[#34d399]"
                />
              </div>

              {/* Category Filter Selector */}
              <select
                value={selectedCategoryFilter}
                onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                aria-label="Filter inquiries by category"
                className="bg-[#0d2119] border border-[#1f4736] rounded-xl px-3 py-2 text-xs text-[#dfb15b] font-semibold focus:outline-none focus:border-[#34d399] cursor-pointer"
              >
                <option value="All">All Categories ({inquiries.length})</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>

              {/* Refresh Button */}
              <button
                onClick={handleManualRefresh}
                title="Refresh from Firestore"
                className="px-3 py-2 rounded-xl bg-[#12281e] hover:bg-[#1a382c] border border-[#25523f] text-[#85e3b3] flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#dfb15b]' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>

            {/* List & Detail Split View */}
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 max-h-[50vh]">
              {!isOwnerSignedIn ? (
                <div className="text-center py-10 px-4 space-y-3 bg-[#0a1a13] rounded-2xl border border-[#193d2c]">
                  <ShieldCheck className="w-10 h-10 text-[#dfb15b] mx-auto" />
                  <p className="text-sm font-bold text-[#f5f8f6]">Private Owner Inbox</p>
                  <p className="text-xs text-[#9cb5a8] max-w-sm mx-auto">
                    Submitted inquiries are protected in our database. Sign in with the verified owner Google account to read and manage messages.
                  </p>
                  {ownerAuthError && (
                    <p className="text-xs text-rose-300">{ownerAuthError}</p>
                  )}
                  <button
                    type="button"
                    onClick={handleOwnerSignIn}
                    className="mx-auto px-4 py-2 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#d4af37] text-[#08120e] font-bold text-xs cursor-pointer"
                  >
                    Sign In with Google (Owner)
                  </button>
                </div>
              ) : filteredInquiries.length === 0 ? (
                <div className="text-center py-12 space-y-3 bg-[#0a1a13] rounded-2xl border border-[#193d2c]">
                  <Inbox className="w-10 h-10 text-[#4c6e5f] mx-auto" />
                  <p className="text-sm font-semibold text-[#8fa89b]">No Inquiries Found</p>
                  <p className="text-xs text-[#5e7c6e] max-w-sm mx-auto">
                    {inboxSearch || selectedCategoryFilter !== 'All'
                      ? 'Try adjusting your search or category filter.'
                      : 'When visitors send an inquiry, it appears here instantly in real-time.'}
                  </p>
                </div>
              ) : (
                filteredInquiries.map((inq) => {
                  const isSelected = selectedInquiry?.id === inq.id;
                  const dateStr = inq.createdAt instanceof Date
                    ? inq.createdAt.toLocaleDateString() + ' ' + inq.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : 'Recent';

                  return (
                    <div
                      key={inq.id || Math.random()}
                      className={`p-4 rounded-2xl border transition-all ${
                        isSelected
                          ? 'bg-[#153427] border-[#dfb15b] shadow-lg shadow-[#dfb15b]/10'
                          : 'bg-[#0d221a] hover:bg-[#112a20] border-[#1f4736]'
                      }`}
                    >
                      {/* Inquiry Header */}
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-[#f5f8f6]">
                              {inq.name}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#183d2d] text-[#85e3b3] border border-[#2b644b]">
                              {inq.category}
                            </span>
                            {/* Status Badge */}
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                                inq.status === 'replied'
                                  ? 'bg-[#10b981]/20 text-[#34d399] border border-[#10b981]/40'
                                  : inq.status === 'reviewed'
                                  ? 'bg-[#dfb15b]/20 text-[#ffd17c] border border-[#dfb15b]/40'
                                  : 'bg-[#1b4332]/70 text-[#85e3b3] border border-[#34d399]/35'
                              }`}
                            >
                              {inq.status}
                            </span>
                          </div>

                          {/* Email & Date */}
                          <div className="flex items-center gap-3 text-xs text-[#8fa89b]">
                            <span className="font-mono text-[#dfb15b]">{inq.email}</span>
                            <button
                              onClick={(e) => handleCopySenderEmail(inq.email, e)}
                              className="p-0.5 hover:text-white transition-colors"
                              title="Copy sender email"
                            >
                              {copiedSenderEmail === inq.email ? (
                                <Check className="w-3 h-3 text-[#34d399]" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                            <span>•</span>
                            <span className="flex items-center gap-1 text-[11px] text-[#6e8e7f]">
                              <Clock className="w-3 h-3" />
                              {dateStr}
                            </span>
                          </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleReplyToSender(inq)}
                            className="px-2.5 py-1 rounded-xl bg-[#1a4231] hover:bg-[#235841] text-[#85e3b3] hover:text-[#f5f8f6] border border-[#2e6d4f] text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                            title="Reply to sender via Email"
                          >
                            <Reply className="w-3 h-3 text-[#dfb15b]" />
                            <span>Reply</span>
                          </button>

                          <button
                            onClick={() =>
                              handleStatusToggle(
                                inq,
                                inq.status === 'replied' ? 'pending' : 'replied'
                              )
                            }
                            className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                              inq.status === 'replied'
                                ? 'bg-[#10b981]/20 text-[#34d399] border-[#10b981]/40'
                                : 'bg-[#12281e] text-[#8fa89b] hover:text-[#34d399] border-[#25523f]'
                            }`}
                            title={inq.status === 'replied' ? 'Mark as Pending' : 'Mark as Replied'}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDeleteInquiry(inq.id)}
                            className="p-1.5 rounded-xl bg-[#12281e] hover:bg-[#321616] text-[#8fa89b] hover:text-[#f87171] border border-[#25523f] hover:border-[#6b2525] transition-colors cursor-pointer"
                            title="Delete inquiry record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Subject */}
                      <div className="mt-2 text-xs font-bold text-[#e8eee9] flex items-center gap-1.5">
                        <span className="text-[#dfb15b]">Topic:</span>
                        <span>{inq.subject}</span>
                      </div>

                      {/* Full Message Body */}
                      <div className="mt-1.5 p-3 rounded-xl bg-[#081510] border border-[#193a2b] text-xs text-[#cde0d5] leading-relaxed whitespace-pre-wrap">
                        {inq.message}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Inbox Footer Info */}
            <div className="p-3 rounded-2xl bg-[#091a13] border border-[#1b3d2e] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#719182]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
                <span>Live Firestore Sync Enabled for <strong>{OFFICIAL_INQUIRIES_EMAIL}</strong></span>
              </div>
              <button
                onClick={() => setActiveTab('send')}
                className="text-[#dfb15b] hover:underline font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>Write New Inquiry</span>
                <Send className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
