import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  MessageSquarePlus,
  ThumbsUp,
  Send,
  Check,
  Flame,
  Clock,
  Filter,
  CheckCircle2,
  Bell,
  Smartphone,
  BookOpen,
  Watch,
  Heart,
  Users,
  Compass,
  Lightbulb,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { AppFeatureWish, fetchFeatureWishesFromFirestore, saveFeatureWishToFirestore, OFFICIAL_INQUIRIES_EMAIL } from '../lib/firebase';
import { sereneAudio } from '../utils/audioPlayer';

// Curated seed community wishes to give users inspiration
const INITIAL_CURATED_WISHES: AppFeatureWish[] = [
  {
    id: 'seed-1',
    title: 'Apple Watch & Wear OS Complications with Haptic Adhan',
    comment: 'Would love to see the next prayer countdown directly on my watch face and get a gentle, discrete haptic vibration when prayer time enters.',
    authorName: 'Brother Tariq M.',
    authorEmail: 'tariq.tech@example.com',
    category: 'Watch & Widgets',
    upvotes: 84,
    urgency: 'Must-Have Day 1',
    createdAt: new Date(Date.now() - 3600000 * 24 * 2),
  },
  {
    id: 'seed-2',
    title: 'Offline Sheikh Mishary Rashid & Sudais High-Quality Recitations',
    comment: 'Please make sure we can download full Surahs for offline listening during flights or commutes without requiring active WiFi.',
    authorName: 'Sister Layla H.',
    authorEmail: 'layla.h@example.com',
    category: 'Spiritual & Quran',
    upvotes: 72,
    urgency: 'Must-Have Day 1',
    createdAt: new Date(Date.now() - 3600000 * 24 * 3),
  },
  {
    id: 'seed-3',
    title: 'Smart Mosque Silent Mode (Auto-Mute on Prayer Arrival)',
    comment: 'An automated geofenced or time-based setting that mutes phone ringers during Salah and Friday Jumu’ah in the Masjid.',
    authorName: 'Zayd Al-Ansari',
    authorEmail: '',
    category: 'Prayer & Adhan',
    upvotes: 61,
    urgency: 'High Priority',
    createdAt: new Date(Date.now() - 3600000 * 24 * 4),
  },
  {
    id: 'seed-4',
    title: 'Interactive Prophet Stories & Duas for Muslim Kids',
    comment: 'Engaging audio stories with virtuous moral lessons for children to listen to before bedtime.',
    authorName: 'Umm Maryam',
    authorEmail: '',
    category: 'Kids & Family',
    upvotes: 49,
    urgency: 'Great Idea',
    createdAt: new Date(Date.now() - 3600000 * 24 * 5),
  },
  {
    id: 'seed-5',
    title: 'Real-time Halal Ingredients Scanner with Camera AI',
    comment: 'Instant barcode or E-number scanner that checks food additives and confirms halal certification status.',
    authorName: 'Farhan K.',
    authorEmail: '',
    category: 'Halal Lifestyle',
    upvotes: 56,
    urgency: 'Must-Have Day 1',
    createdAt: new Date(Date.now() - 3600000 * 24 * 6),
  },
  {
    id: 'seed-6',
    title: 'ALOHA Community Local Gathering & Halal Food Map',
    comment: 'Integration with ALOHA sanctuary groups so brothers and sisters can find vetted local halal dining and prayer spaces while traveling.',
    authorName: 'Brother Bilal S.',
    authorEmail: '',
    category: 'ALOHA Community',
    upvotes: 38,
    urgency: 'High Priority',
    createdAt: new Date(Date.now() - 3600000 * 24 * 7),
  },
];

interface AppWishlistCommentsSectionProps {
  onOpenLiveAppModal?: () => void;
  onOpenVipModal?: () => void;
}

export const AppWishlistCommentsSection: React.FC<AppWishlistCommentsSectionProps> = ({
  onOpenLiveAppModal,
  onOpenVipModal,
}) => {
  const [wishes, setWishes] = useState<AppFeatureWish[]>(INITIAL_CURATED_WISHES);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'top' | 'newest'>('top');
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set());

  // Form State
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Spiritual & Quran');
  const [urgency, setUrgency] = useState<'Must-Have Day 1' | 'High Priority' | 'Great Idea' | 'Future Update'>('Must-Have Day 1');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const categories = [
    { id: 'All', label: 'All Wishes', icon: Lightbulb },
    { id: 'Spiritual & Quran', label: 'Spiritual & Quran', icon: BookOpen },
    { id: 'Prayer & Adhan', label: 'Prayer & Adhan', icon: Clock },
    { id: 'Watch & Widgets', label: 'Watch & Widgets', icon: Watch },
    { id: 'Halal Lifestyle', label: 'Halal Lifestyle', icon: Heart },
    { id: 'Kids & Family', label: 'Kids & Family', icon: Users },
    { id: 'ALOHA Community', label: 'ALOHA Community', icon: Compass },
  ];

  // Fetch Firestore community wishes on load
  useEffect(() => {
    async function loadFirestoreWishes() {
      const remoteWishes = await fetchFeatureWishesFromFirestore();
      if (remoteWishes && remoteWishes.length > 0) {
        // Merge with seed wishes avoiding duplicate titles
        setWishes((prev) => {
          const existingTitles = new Set(remoteWishes.map((w) => w.title.toLowerCase()));
          const filteredSeed = prev.filter((s) => !existingTitles.has(s.title.toLowerCase()));
          return [...remoteWishes, ...filteredSeed];
        });
      }
    }
    loadFirestoreWishes();
  }, []);

  const handleUpvote = (id: string) => {
    sereneAudio.playClickSound();
    setUpvotedIds((prev) => {
      const next = new Set(prev);
      const isUpvoted = next.has(id);
      if (isUpvoted) {
        next.delete(id);
        setWishes((w) =>
          w.map((item) => (item.id === id ? { ...item, upvotes: Math.max(1, item.upvotes - 1) } : item))
        );
      } else {
        next.add(id);
        setWishes((w) =>
          w.map((item) => (item.id === id ? { ...item, upvotes: item.upvotes + 1 } : item))
        );
      }
      return next;
    });
  };

  const handleSubmitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !comment.trim()) return;

    setIsSubmitting(true);
    sereneAudio.playPrayerChime();

    const newWishItem: AppFeatureWish = {
      id: 'local-' + Date.now(),
      title: title.trim(),
      comment: comment.trim(),
      authorName: name.trim() || 'Brother/Sister in Faith',
      authorEmail: email.trim(),
      category,
      urgency,
      upvotes: 1,
      createdAt: new Date(),
    };

    // Optimistically add to top of feed
    setWishes((prev) => [newWishItem, ...prev]);
    setUpvotedIds((prev) => new Set(prev).add(newWishItem.id));

    try {
      await saveFeatureWishToFirestore({
        title,
        comment,
        authorName: name,
        authorEmail: email,
        category,
        urgency,
      });
    } catch (err) {
      console.error('Failed saving to firestore', err);
    }

    setIsSubmitting(false);
    setSubmitSuccess(true);
    setTimeout(() => {
      setSubmitSuccess(false);
      setIsFormOpen(false);
      setTitle('');
      setComment('');
      setName('');
      setEmail('');
    }, 2500);
  };

  // Filter and Sort
  const filteredWishes = wishes
    .filter((w) => (activeCategory === 'All' ? true : w.category === activeCategory))
    .sort((a, b) => {
      if (sortBy === 'top') {
        return b.upvotes - a.upvotes;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  return (
    <section
      id="launch-wishlist"
      className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative scroll-mt-20"
    >
      {/* Background Ambience */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-96 bg-gradient-to-r from-[#dfb15b]/10 via-[#10b981]/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Section Header */}
      <div className="text-center space-y-3 mb-10 relative z-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#12281e] border border-[#27533f] text-xs font-mono text-[#85e3b3]">
          <Sparkles className="w-3.5 h-3.5 text-[#dfb15b]" />
          <span>Community Launch Board & Wishlist</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold font-display tracking-tight text-[#f5f8f6]">
          What Do You Want In The App When It&apos;s Out?
        </h2>
        <p className="text-xs sm:text-sm text-[#8fa89b] max-w-2xl mx-auto leading-relaxed">
          Help shape the official release of Muslim Deen. Post your feature suggestions, vote on what matters most for Day 1, and our developers will build the top-voted ideas into the live release.
        </p>
      </div>

      {/* Action CTA & Quick Stats Bar */}
      <div className="mb-8 p-4 sm:p-6 rounded-3xl bg-gradient-to-r from-[#0c2219] via-[#102e22] to-[#0d261c] border border-[#23503b] shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#173a2b] border border-[#31694f] flex items-center justify-center text-[#dfb15b] shadow-inner">
            <MessageSquarePlus className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#f5f8f6]">
                {wishes.length} Community Ideas Submitted
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#183e2e] text-[10px] font-mono text-[#34d399] border border-[#2c654b]">
                Active Voting
              </span>
            </div>
            <p className="text-xs text-[#8fa89b]">
              Reviewed directly by development and ALOHA coordination teams.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            id="open-wish-form-btn"
            onClick={() => {
              setIsFormOpen(!isFormOpen);
              sereneAudio.playClickSound();
            }}
            className="w-full md:w-auto px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-[#08120e] bg-gradient-to-r from-[#dfb15b] to-[#10b981] hover:from-[#f6be3c] hover:to-[#34d399] flex items-center justify-center gap-2 shadow-lg shadow-[#10b981]/25 transition-all transform active:scale-98 cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>{isFormOpen ? 'Close Form' : 'Post Feature Suggestion'}</span>
          </button>
        </div>
      </div>

      {/* Submission Form Dropdown / Drawer */}
      {isFormOpen && (
        <div
          id="feature-wish-submission-form"
          className="mb-10 p-6 sm:p-8 rounded-3xl bg-[#091712] border-2 border-[#2f664d] shadow-2xl relative z-10 animate-in fade-in zoom-in-95 duration-300"
        >
          {submitSuccess ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#dfb15b] to-[#10b981] mx-auto flex items-center justify-center p-0.5 shadow-lg shadow-[#10b981]/30">
                <div className="w-full h-full bg-[#091712] rounded-full flex items-center justify-center">
                  <Check className="w-7 h-7 text-[#34d399]" />
                </div>
              </div>
              <h3 className="text-xl font-bold font-display text-[#f5f8f6]">
                Suggestion Placed on the Board!
              </h3>
              <p className="text-xs text-[#8fa89b] max-w-md mx-auto">
                JazakAllah Khair! Your idea has been logged and published. Other believers can now upvote your suggestion for the day 1 launch.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmitWish} className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#1b3d2f] pb-3">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-[#dfb15b]" />
                  <span className="font-bold text-sm text-[#f5f8f6]">
                    Share What You Want In The App
                  </span>
                </div>
                <span className="text-[11px] text-[#719382] font-mono">
                  Saved to Live Cloud Database
                </span>
              </div>

              {/* Title Input */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#9cb5a8] uppercase tracking-wider block">
                  Feature Title / Summary <span className="text-[#dfb15b]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Apple Watch Live Prayer Tile, Audio Tajweed Tutor, etc."
                  className="w-full bg-[#0f251c] border border-[#244e3b] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#e8eee9] placeholder-[#507060] focus:outline-none focus:border-[#34d399]"
                />
              </div>

              {/* Comment / Description */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#9cb5a8] uppercase tracking-wider block">
                  How should this feature work in the app? <span className="text-[#dfb15b]">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Explain why this feature would be helpful for your daily worship, routine, or community..."
                  className="w-full bg-[#0f251c] border border-[#244e3b] rounded-xl p-3.5 text-xs sm:text-sm text-[#e8eee9] placeholder-[#507060] focus:outline-none focus:border-[#34d399] resize-none"
                />
              </div>

              {/* Category & Urgency Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#9cb5a8] uppercase tracking-wider block">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#0f251c] border border-[#244e3b] rounded-xl px-3 py-2.5 text-xs text-[#e8eee9] focus:outline-none focus:border-[#34d399] cursor-pointer"
                  >
                    <option value="Spiritual & Quran">Spiritual & Quran</option>
                    <option value="Prayer & Adhan">Prayer & Adhan</option>
                    <option value="Watch & Widgets">Watch & Widgets</option>
                    <option value="Halal Lifestyle">Halal Lifestyle</option>
                    <option value="Kids & Family">Kids & Family</option>
                    <option value="ALOHA Community">ALOHA Community</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#9cb5a8] uppercase tracking-wider block">
                    Launch Urgency
                  </label>
                  <select
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as any)}
                    className="w-full bg-[#0f251c] border border-[#244e3b] rounded-xl px-3 py-2.5 text-xs text-[#e8eee9] focus:outline-none focus:border-[#34d399] cursor-pointer"
                  >
                    <option value="Must-Have Day 1">Must-Have Day 1 (Critical Launch Feature)</option>
                    <option value="High Priority">High Priority (Early Update)</option>
                    <option value="Great Idea">Great Idea (Community Suggestion)</option>
                    <option value="Future Update">Future Update (Roadmap)</option>
                  </select>
                </div>
              </div>

              {/* Name and Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#9cb5a8] uppercase tracking-wider block">
                    Your Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Brother Tariq or Anonymous"
                    className="w-full bg-[#0f251c] border border-[#244e3b] rounded-xl px-3.5 py-2 text-xs text-[#e8eee9] placeholder-[#507060] focus:outline-none focus:border-[#34d399]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#9cb5a8] uppercase tracking-wider block">
                    Email for Launch Notification (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-[#0f251c] border border-[#244e3b] rounded-xl px-3.5 py-2 text-xs text-[#e8eee9] placeholder-[#507060] focus:outline-none focus:border-[#34d399]"
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2 text-[11px] text-[#719382]">
                  <ShieldCheck className="w-4 h-4 text-[#34d399]" />
                  <span>Submissions routed to developer & {OFFICIAL_INQUIRIES_EMAIL}</span>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-[#11241c] hover:bg-[#183529] text-xs font-semibold text-[#8fa89b] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-[#08120e] bg-gradient-to-r from-[#dfb15b] to-[#10b981] hover:from-[#f6be3c] hover:to-[#34d399] flex items-center justify-center gap-2 shadow-md shadow-[#10b981]/25 transition-all transform active:scale-98 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? 'Posting...' : 'Post Wishlist Idea'}</span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Filter and Sorting Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 relative z-10">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0 w-full sm:w-auto scrollbar-none">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id);
                  sereneAudio.playClickSound();
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#1a3d2e] text-[#f5f8f6] border border-[#377b5d] shadow-sm'
                    : 'bg-[#0d1d16] text-[#7d998b] hover:text-[#e8eee9] hover:bg-[#132b21] border border-[#1b3a2c]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#dfb15b]' : 'text-[#648474]'}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Sort Switcher */}
        <div className="flex items-center gap-1 bg-[#0d1d16] p-1 rounded-xl border border-[#1b3a2c] text-xs font-semibold self-end sm:self-auto">
          <button
            onClick={() => {
              setSortBy('top');
              sereneAudio.playClickSound();
            }}
            className={`px-3 py-1 rounded-lg flex items-center gap-1 transition-all cursor-pointer ${
              sortBy === 'top'
                ? 'bg-[#1a3d2e] text-[#dfb15b] shadow-sm'
                : 'text-[#7d998b] hover:text-[#e8eee9]'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Most Voted</span>
          </button>
          <button
            onClick={() => {
              setSortBy('newest');
              sereneAudio.playClickSound();
            }}
            className={`px-3 py-1 rounded-lg flex items-center gap-1 transition-all cursor-pointer ${
              sortBy === 'newest'
                ? 'bg-[#1a3d2e] text-[#34d399] shadow-sm'
                : 'text-[#7d998b] hover:text-[#e8eee9]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Newest</span>
          </button>
        </div>
      </div>

      {/* Grid of Wishlist Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 relative z-10">
        {filteredWishes.map((wish) => {
          const isUpvoted = upvotedIds.has(wish.id);
          const isDay1 = wish.urgency === 'Must-Have Day 1';

          return (
            <div
              key={wish.id}
              className="p-5 rounded-2xl bg-gradient-to-b from-[#0e2118] to-[#091610] border border-[#1d4131] hover:border-[#2f664e] transition-all flex flex-col justify-between group shadow-lg shadow-black/40 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                {/* Header Tag and Urgency */}
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#142d21] border border-[#27533f] text-[10px] font-semibold text-[#85e3b3]">
                    {wish.category}
                  </span>

                  <span
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                      isDay1
                        ? 'bg-[#2b240f] text-[#dfb15b] border border-[#52441a]'
                        : 'bg-[#13271e] text-[#9cb5a8] border border-[#214736]'
                    }`}
                  >
                    {wish.urgency}
                  </span>
                </div>

                {/* Feature Title */}
                <h3 className="font-display font-bold text-base text-[#f5f8f6] group-hover:text-[#dfb15b] transition-colors leading-snug">
                  {wish.title}
                </h3>

                {/* Comment Text */}
                <p className="text-xs text-[#8fa89b] leading-relaxed line-clamp-3">
                  &ldquo;{wish.comment}&rdquo;
                </p>
              </div>

              {/* Card Footer: Author + Upvote */}
              <div className="mt-5 pt-3 border-t border-[#183628] flex items-center justify-between">
                <div className="text-[11px] text-[#6d8a7c]">
                  <span className="font-medium text-[#9cb5a8]">{wish.authorName}</span>
                </div>

                {/* Upvote Button */}
                <button
                  onClick={() => handleUpvote(wish.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isUpvoted
                      ? 'bg-gradient-to-r from-[#dfb15b] to-[#10b981] text-[#08120e] shadow-md shadow-[#10b981]/25 scale-105'
                      : 'bg-[#132a20] hover:bg-[#1a382c] text-[#85e3b3] border border-[#24503d]'
                  }`}
                  title="Upvote this feature request"
                >
                  <ThumbsUp className={`w-3.5 h-3.5 ${isUpvoted ? 'fill-[#08120e]' : ''}`} />
                  <span>{wish.upvotes}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Callout Banner */}
      <div className="mt-12 p-6 rounded-3xl bg-[#0b1b14] border border-[#204936] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left relative z-10">
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-[#dfb15b] flex items-center justify-center sm:justify-start gap-1.5">
            <Bell className="w-3.5 h-3.5" />
            <span>Launch Day Early Access</span>
          </div>
          <p className="text-xs text-[#9cb5a8]">
            Want to test these features early? Register your email and claim a lifetime VIP code to get the beta build directly.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-center">
          {onOpenVipModal && (
            <button
              onClick={onOpenVipModal}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#08120e] bg-gradient-to-r from-[#edd382] to-[#dfb15b] hover:opacity-90 shadow-md shadow-[#dfb15b]/20 transition-all cursor-pointer whitespace-nowrap"
            >
              Claim VIP Beta Pass
            </button>
          )}

          {onOpenLiveAppModal && (
            <button
              onClick={onOpenLiveAppModal}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#85e3b3] bg-[#142d21] hover:bg-[#1d4030] border border-[#295742] flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
            >
              <span>Current Live Build</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
