import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  Lock,
  ShieldCheck,
  KeyRound,
  Eye,
  EyeOff,
  Users,
  Smartphone,
  Package,
  Mail,
  Search,
  Download,
  Upload,
  Trash2,
  Copy,
  Check,
  LogOut,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  BarChart3,
  Globe,
  Monitor,
  Menu,
  X,
  LayoutDashboard,
  TrendingUp,
  ArrowUpRight,
  Compass,
  ExternalLink,
} from 'lucide-react';
import {
  AppReleasesMap,
  PublicAppRelease,
  SiteVisitsSummary,
  DailyVisitPoint,
} from '../types';
import {
  VipSubscriberRecord,
  InquiryRecord,
  SiteVisitRecord,
  subscribeToVipSubscribers,
  deleteVipSubscriberFromFirestore,
  purgeAllFirestoreAccountsAndData,
  subscribeToInquiries,
  updateInquiryStatusInFirestore,
  deleteInquiryFromFirestore,
  subscribeToSiteVisits,
  subscribeToAuthState,
  signInWithGooglePopup,
  isOwnerAdmin,
  LIVE_SITE_URL,
  OWNER_ADMIN_EMAIL,
  FIREBASE_AUTH_USERS_URL,
  FIREBASE_FIRESTORE_URL,
} from '../lib/firebase';
import { getLocalVipRegistry, clearLocalVipCache } from '../utils/vipPass';
import { MUSLIM_HABIBI_APP_ICON, GENERAL_MOSQUE_BG } from '../navigation';
import { sereneAudio } from '../utils/audioPlayer';

export interface AdminSession {
  token: string;
  username: string;
}

export type AdminPageId = 'overview' | 'vip' | 'releases' | 'inquiries';

interface AdminDashboardPageProps {
  session: AdminSession | null;
  onSessionChange: (nextSession: AdminSession | null) => void;
  appReleases: AppReleasesMap;
  onReleasesChanged: () => Promise<void> | void;
  initialPage?: AdminPageId;
  onNavigatePage?: (page: AdminPageId) => void;
  onExitAdmin: () => void;
  onAccountsReset?: () => void;
}

const CHUNK_SIZE_BYTES = 2 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateDisplay(value: Date | string): string {
  const dateObj = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(dateObj.getTime())) return 'Recent';
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatDateTimeDisplay(value: Date | string): string {
  const dateObj = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(dateObj.getTime())) return 'Recent';
  return dateObj.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function escapeCsvCell(raw: string): string {
  const text = String(raw ?? '');
  const guarded = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${guarded.replace(/"/g, '""')}"`;
}

function buildVisitsFromFirestore(records: SiteVisitRecord[]): SiteVisitsSummary {
  const todayKey = new Date().toISOString().slice(0, 10);
  const dailyMap = new Map<string, { visits: number; mobile: number; desktop: number }>();
  const sectionMap = new Map<string, number>();
  const referrerMap = new Map<string, number>();
  const uniqueTags = new Set<string>();

  let mobileVisits = 0;
  let desktopVisits = 0;

  records.forEach((rec) => {
    const dateKey = rec.createdAt.toISOString().slice(0, 10);
    const bucket = dailyMap.get(dateKey) || { visits: 0, mobile: 0, desktop: 0 };
    bucket.visits += 1;
    if (rec.device === 'mobile') {
      bucket.mobile += 1;
      mobileVisits += 1;
    } else {
      bucket.desktop += 1;
      desktopVisits += 1;
    }
    dailyMap.set(dateKey, bucket);

    if (rec.visitorTag) uniqueTags.add(rec.visitorTag);
    const sec = rec.page || 'overview';
    sectionMap.set(sec, (sectionMap.get(sec) || 0) + 1);

    let source = rec.referrer || 'Direct';
    if (source !== 'Direct') {
      try {
        source = new URL(source).hostname.replace(/^www\./, '') || 'Direct';
      } catch {
        source = source.slice(0, 48);
      }
    }
    referrerMap.set(source, (referrerMap.get(source) || 0) + 1);
  });

  const last30Days: DailyVisitPoint[] = [];
  for (let offset = 29; offset >= 0; offset--) {
    const d = new Date(Date.now() - offset * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const bucket = dailyMap.get(key) || { visits: 0, mobile: 0, desktop: 0 };
    last30Days.push({
      date: key,
      label,
      visits: bucket.visits,
      mobile: bucket.mobile,
      desktop: bucket.desktop,
    });
  }

  let peakDay: { label: string; visits: number } | null = null;
  let sum30 = 0;
  let activeDays = 0;
  for (const day of last30Days) {
    sum30 += day.visits;
    if (day.visits > 0) activeDays += 1;
    if (!peakDay || day.visits > peakDay.visits) {
      peakDay = { label: day.label, visits: day.visits };
    }
  }

  const topSections = Array.from(sectionMap.entries())
    .map(([section, count]) => ({ section, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const topReferrers = Array.from(referrerMap.entries())
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    totalVisits: records.length,
    todayVisits: dailyMap.get(todayKey)?.visits || 0,
    uniqueVisitors: uniqueTags.size,
    mobileVisits,
    desktopVisits,
    totalSectionViews: records.length,
    avgDailyVisits: activeDays > 0 ? Number((sum30 / activeDays).toFixed(1)) : 0,
    peakDay: peakDay && peakDay.visits > 0 ? peakDay : null,
    last7Days: last30Days.slice(-7),
    last30Days,
    topSections,
    topReferrers,
    recentVisits: records.slice(0, 25).map((r) => ({
      id: r.id,
      timestamp: r.createdAt.toISOString(),
      page: r.page,
      device: r.device,
      referrer: r.referrer,
    })),
  };
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  session,
  onSessionChange,
  appReleases,
  onReleasesChanged,
  initialPage = 'overview',
  onNavigatePage,
  onExitAdmin,
  onAccountsReset,
}) => {
  // Auth state
  const [statusLoading, setStatusLoading] = useState(false);
  const [needsSetup, setNeedsSetup] = useState<boolean>(false);
  const [configuredViaEnv, setConfiguredViaEnv] = useState<boolean>(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  // Navigation & Charts state
  const [activePage, setActivePage] = useState<AdminPageId>(initialPage);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [trafficRange, setTrafficRange] = useState<7 | 14 | 30>(7);
  const [hoveredDayIndex, setHoveredDayIndex] = useState<number | null>(null);
  const [visitSearch, setVisitSearch] = useState('');

  // Data state
  const [serverVisits, setServerVisits] = useState<SiteVisitsSummary | null>(null);
  const [firestoreVisits, setFirestoreVisits] = useState<SiteVisitRecord[]>([]);
  const [visitsLoading, setVisitsLoading] = useState(false);

  const [firestoreVips, setFirestoreVips] = useState<VipSubscriberRecord[]>([]);
  const [vipSearch, setVipSearch] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<
    'all' | 'pending' | 'reviewed' | 'replied' | 'archived'
  >('all');
  const [isFirebaseOwner, setIsFirebaseOwner] = useState(false);
  const [firebaseOwnerErr, setFirebaseOwnerErr] = useState('');

  // Full fresh-start reset state (owner admin only)
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');
  const [isResettingAll, setIsResettingAll] = useState(false);
  const [resetNotice, setResetNotice] = useState<{
    type: 'success' | 'error';
    message: string;
    totalDeleted?: number;
  } | null>(null);

  // APK & AAB Upload state
  const [apkVersion, setApkVersion] = useState('1.0.0');
  const [apkNotes, setApkNotes] = useState('');
  const [apkUploading, setApkUploading] = useState(false);
  const [apkProgress, setApkProgress] = useState(0);

  const [aabVersion, setAabVersion] = useState('1.0.0');
  const [aabNotes, setAabNotes] = useState('');
  const [aabUploading, setAabUploading] = useState(false);
  const [aabProgress, setAabProgress] = useState(0);

  const [releaseFeedback, setReleaseFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const apkInputRef = useRef<HTMLInputElement>(null);
  const aabInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setActivePage(initialPage);
  }, [initialPage]);

  const switchPage = (page: AdminPageId) => {
    sereneAudio.playClickSound();
    setActivePage(page);
    setIsMobileNavOpen(false);
    onNavigatePage?.(page);
  };

  const fetchServerVisits = useCallback(async () => {
    if (!session?.token) return;
    setVisitsLoading(true);
    try {
      const res = await fetch('/api/admin/visits', {
        headers: { Authorization: `Bearer ${session.token}` },
      });
      if (res.status === 401) {
        onSessionChange(null);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as SiteVisitsSummary;
        setServerVisits(data);
      }
    } catch {
      // Fall back smoothly to Firestore statistics
    } finally {
      setVisitsLoading(false);
    }
  }, [session?.token, onSessionChange]);

  useEffect(() => {
    let cancelled = false;
    const inspectStatus = async () => {
      setStatusLoading(true);
      setAuthError('');
      try {
        const res = await fetch('/api/admin/status');
        if (res.ok) {
          const data = (await res.json()) as {
            needsSetup?: boolean;
            configuredViaEnv?: boolean;
          };
          if (!cancelled) {
            setNeedsSetup(Boolean(data.needsSetup));
            setConfiguredViaEnv(Boolean(data.configuredViaEnv));
          }
        }
        if (session?.token) {
          const meRes = await fetch('/api/admin/me', {
            headers: { Authorization: `Bearer ${session.token}` },
          });
          if (!meRes.ok && !cancelled) {
            onSessionChange(null);
          }
        }
      } catch {
        if (!cancelled) {
          setAuthError('Unable to reach the admin server right now.');
        }
      } finally {
        if (!cancelled) {
          setStatusLoading(false);
        }
      }
    };

    inspectStatus();
    return () => {
      cancelled = true;
    };
  }, [session?.token, onSessionChange]);

  useEffect(() => {
    const unsubAuth = subscribeToAuthState((user) => {
      setIsFirebaseOwner(isOwnerAdmin(user));
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!session?.token) return;

    fetchServerVisits();
    onReleasesChanged();

    if (!isFirebaseOwner) {
      setFirestoreVips([]);
      setInquiries([]);
      setFirestoreVisits([]);
      return;
    }

    const unsubVip = subscribeToVipSubscribers((records) => {
      setFirestoreVips(records);
    });
    const unsubInq = subscribeToInquiries((records) => {
      setInquiries(records);
    });
    const unsubVisits = subscribeToSiteVisits((records) => {
      setFirestoreVisits(records);
    });

    return () => {
      unsubVip();
      unsubInq();
      unsubVisits();
    };
  }, [session?.token, isFirebaseOwner, fetchServerVisits, onReleasesChanged]);

  const handleConnectFirebaseOwner = async () => {
    setFirebaseOwnerErr('');
    try {
      const user = await signInWithGooglePopup();
      if (!isOwnerAdmin(user)) {
        setFirebaseOwnerErr(`Please sign in with ${OWNER_ADMIN_EMAIL} to unlock live database access.`);
      }
    } catch (err) {
      setFirebaseOwnerErr(
        err instanceof Error && err.message.includes('popup-closed')
          ? 'Google sign-in window was closed.'
          : 'Could not connect owner Google account right now.'
      );
    }
  };

  const handleResetAllAccounts = async () => {
    if (resetConfirmText.trim().toUpperCase() !== 'RESET' || isResettingAll) return;
    setIsResettingAll(true);
    setResetNotice(null);

    try {
      let totalDeleted = 0;
      let failed: string[] = [];

      if (isFirebaseOwner) {
        const res = await purgeAllFirestoreAccountsAndData();
        totalDeleted = res.totalDeleted;
        failed = res.failedCollections;
      }

      clearLocalVipCache();
      setFirestoreVips([]);
      setInquiries([]);
      setFirestoreVisits([]);
      setServerVisits(null);
      onAccountsReset?.();

      if (session?.token) {
        try {
          await fetch('/api/admin/visits/reset', {
            method: 'POST',
            headers: { Authorization: `Bearer ${session.token}` },
          });
        } catch {}
      }

      setResetConfirmText('');
      setShowResetConfirm(false);

      if (!isFirebaseOwner) {
        setResetNotice({
          type: 'error',
          message:
            'Local cache and server visit counters were cleared. Sign in with the owner Google account above and run Reset again to wipe cloud Firestore records.',
        });
      } else if (failed.length > 0) {
        setResetNotice({
          type: 'error',
          message: `Deleted ${totalDeleted} cloud records, but some collections could not be cleared (${failed.join(', ')}). Check your connection and try again.`,
          totalDeleted,
        });
      } else {
        setResetNotice({
          type: 'success',
          message: `Fresh reset complete. Removed ${totalDeleted} database record${totalDeleted === 1 ? '' : 's'} (VIP passes, code claims, inquiries, feature wishes, and visit logs) plus local caches.`,
          totalDeleted,
        });
      }
    } catch (err) {
      setResetNotice({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Could not complete the account reset right now.',
      });
    } finally {
      setIsResettingAll(false);
    }
  };

  const mergedVips = useMemo(() => {
    const map = new Map<string, VipSubscriberRecord>();
    firestoreVips.forEach((rec) => {
      const key = (rec.email || rec.id).toLowerCase().trim();
      map.set(key, rec);
    });

    const localList = getLocalVipRegistry();
    localList.forEach((localPass) => {
      const key = localPass.userEmail.toLowerCase().trim();
      if (!map.has(key)) {
        map.set(key, {
          id: key,
          email: localPass.userEmail,
          name: localPass.userName,
          vipCode: localPass.code,
          tier: localPass.tier || '1-Month Free VIP',
          durationDays: 30,
          createdAt: new Date(localPass.issuedAt || Date.now()),
          platform: 'web-and-android-apk',
          appUrl: LIVE_SITE_URL,
        });
      }
    });

    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [firestoreVips]);

  const visitsSummary: SiteVisitsSummary = useMemo(() => {
    const fsSummary = buildVisitsFromFirestore(firestoreVisits);
    if (serverVisits && serverVisits.totalVisits >= fsSummary.totalVisits) {
      return serverVisits;
    }
    return fsSummary;
  }, [serverVisits, firestoreVisits]);

  const chartSeries: DailyVisitPoint[] = useMemo(() => {
    const full30 =
      visitsSummary.last30Days && visitsSummary.last30Days.length > 0
        ? visitsSummary.last30Days
        : visitsSummary.last7Days;
    return full30.slice(-trafficRange);
  }, [visitsSummary, trafficRange]);

  const rangeStats = useMemo(() => {
    const sum = chartSeries.reduce((acc, d) => acc + d.visits, 0);
    const mobile = chartSeries.reduce((acc, d) => acc + d.mobile, 0);
    const desktop = chartSeries.reduce((acc, d) => acc + d.desktop, 0);
    const avg = chartSeries.length > 0 ? (sum / chartSeries.length).toFixed(1) : '0.0';
    let peak: DailyVisitPoint | null = null;
    for (const day of chartSeries) {
      if (!peak || day.visits > peak.visits) peak = day;
    }
    return { sum, mobile, desktop, avg, peak };
  }, [chartSeries]);

  const filteredRecentVisits = useMemo(() => {
    const q = visitSearch.trim().toLowerCase();
    if (!q) return visitsSummary.recentVisits;
    return visitsSummary.recentVisits.filter(
      (v) =>
        v.page.toLowerCase().includes(q) ||
        v.device.toLowerCase().includes(q) ||
        v.referrer.toLowerCase().includes(q)
    );
  }, [visitsSummary.recentVisits, visitSearch]);

  const filteredVips = useMemo(() => {
    const q = vipSearch.trim().toLowerCase();
    if (!q) return mergedVips;
    return mergedVips.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.vipCode.toLowerCase().includes(q)
    );
  }, [mergedVips, vipSearch]);

  const filteredInquiries = useMemo(() => {
    if (inquiryStatusFilter === 'all') return inquiries;
    return inquiries.filter((inq) => inq.status === inquiryStatusFilter);
  }, [inquiries, inquiryStatusFilter]);

  const totalDownloads =
    (appReleases.apk?.downloadCount || 0) + (appReleases.aab?.downloadCount || 0);
  const activeBuildsCount = (appReleases.apk ? 1 : 0) + (appReleases.aab ? 1 : 0);
  const pendingInquiriesCount = inquiries.filter((i) => i.status === 'pending').length;

  const mobilePercent =
    visitsSummary.totalVisits > 0
      ? Math.round((visitsSummary.mobileVisits / visitsSummary.totalVisits) * 100)
      : 0;
  const desktopPercent = visitsSummary.totalVisits > 0 ? 100 - mobilePercent : 0;

  const vipConversionRate =
    visitsSummary.uniqueVisitors > 0
      ? Math.min(
          100,
          Number(((mergedVips.length / visitsSummary.uniqueVisitors) * 100).toFixed(1))
        )
      : 0;

  const downloadConversionRate =
    visitsSummary.totalVisits > 0
      ? Math.min(
          100,
          Number(((totalDownloads / visitsSummary.totalVisits) * 100).toFixed(1))
        )
      : 0;

  const maxChartVisits = Math.max(1, ...chartSeries.map((d) => d.visits));
  const maxSectionCount = Math.max(
    1,
    ...(visitsSummary.topSections.map((s) => s.count) || [1])
  );
  const maxReferrerCount = Math.max(
    1,
    ...((visitsSummary.topReferrers || []).map((r) => r.count) || [1])
  );

  // Donut Ring Geometry (radius = 42, circumference ~ 263.89)
  const ringCircumference = 2 * Math.PI * 42;
  const mobileStrokeLen = (mobilePercent / 100) * ringCircumference;
  const desktopStrokeLen = (desktopPercent / 100) * ringCircumference;

  // Area Chart Coordinates
  const chartSvgWidth = 640;
  const chartSvgHeight = 160;
  const areaPoints = useMemo(() => {
    if (chartSeries.length === 0) return { line: '', area: '', coords: [] as Array<{ x: number; y: number }> };
    const coords = chartSeries.map((day, idx) => {
      const x =
        chartSeries.length === 1
          ? chartSvgWidth / 2
          : 18 + (idx / (chartSeries.length - 1)) * (chartSvgWidth - 36);
      const y = chartSvgHeight - 16 - (day.visits / maxChartVisits) * (chartSvgHeight - 36);
      return { x, y };
    });
    const line = coords
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
    const area = `${line} L ${coords[coords.length - 1].x.toFixed(1)} ${
      chartSvgHeight - 16
    } L ${coords[0].x.toFixed(1)} ${chartSvgHeight - 16} Z`;
    return { line, area, coords };
  }, [chartSeries, maxChartVisits]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const trimmedUser = usernameInput.trim();
    if (!trimmedUser || !passwordInput) {
      setAuthError('Enter both username and passcode.');
      return;
    }

    if (needsSetup) {
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('Passcodes do not match.');
        return;
      }
      if (passwordInput.length < 4) {
        setAuthError('Passcode must be at least 4 characters.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: trimmedUser,
          password: passwordInput,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        username?: string;
        error?: string;
      };

      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }

      sereneAudio.playPrayerChime();
      onSessionChange({
        token: data.token,
        username: data.username || trimmedUser,
      });
      setNeedsSetup(false);
      setPasswordInput('');
      setConfirmPasswordInput('');
    } catch {
      setAuthError('Network error while verifying credentials.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSignOut = () => {
    onSessionChange(null);
    setUsernameInput('');
    setPasswordInput('');
    setConfirmPasswordInput('');
    setAuthError('');
    setReleaseFeedback(null);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleExportVipCsv = () => {
    const headers = ['Name', 'Email', 'VIP Code', 'Tier', 'Duration (Days)', 'Platform', 'Issued'];
    const rows = filteredVips.map((v) =>
      [
        escapeCsvCell(v.name),
        escapeCsvCell(v.email),
        escapeCsvCell(v.vipCode),
        escapeCsvCell(v.tier),
        escapeCsvCell(String(v.durationDays)),
        escapeCsvCell(v.platform),
        escapeCsvCell(formatDateDisplay(v.createdAt)),
      ].join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `muslim-habibi-vip-codes-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportAnalyticsCsv = () => {
    const headers = ['Date', 'Total Visits', 'Mobile Visits', 'Desktop Visits'];
    const rows = chartSeries.map((day) =>
      [
        escapeCsvCell(day.date),
        escapeCsvCell(String(day.visits)),
        escapeCsvCell(String(day.mobile)),
        escapeCsvCell(String(day.desktop)),
      ].join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `muslim-habibi-traffic-${trafficRange}d-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadBuild = async (file: File, fileType: 'apk' | 'aab') => {
    if (!session?.token) return;

    const expectedExt = fileType === 'apk' ? '.apk' : '.aab';
    if (!file.name.toLowerCase().endsWith(expectedExt)) {
      setReleaseFeedback({
        type: 'error',
        message: `Please select a valid ${expectedExt} file.`,
      });
      return;
    }

    const setUploading = fileType === 'apk' ? setApkUploading : setAabUploading;
    const setProgress = fileType === 'apk' ? setApkProgress : setAabProgress;
    const version = (fileType === 'apk' ? apkVersion : aabVersion).trim() || '1.0.0';
    const releaseNotes = (fileType === 'apk' ? apkNotes : aabNotes).trim();

    setReleaseFeedback(null);
    setUploading(true);
    setProgress(2);

    try {
      const initRes = await fetch('/api/admin/app-release/init', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({
          fileType,
          fileName: file.name,
          version,
          releaseNotes,
          totalSize: file.size,
        }),
      });

      const initData = (await initRes.json()) as { uploadId?: string; error?: string };
      if (!initRes.ok || !initData.uploadId) {
        if (initRes.status === 401) onSessionChange(null);
        throw new Error(initData.error || 'Could not initialize build upload.');
      }

      const uploadId = initData.uploadId;
      let offset = 0;

      while (offset < file.size) {
        const end = Math.min(offset + CHUNK_SIZE_BYTES, file.size);
        const sliceBuffer = await file.slice(offset, end).arrayBuffer();

        const chunkRes = await fetch('/api/admin/app-release/chunk', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/octet-stream',
            'x-upload-id': uploadId,
            Authorization: `Bearer ${session.token}`,
          },
          body: sliceBuffer,
        });

        if (!chunkRes.ok) {
          const errJson = (await chunkRes.json().catch(() => ({}))) as { error?: string };
          throw new Error(errJson.error || 'Chunk upload failed.');
        }

        offset = end;
        setProgress(Math.min(95, Math.round((offset / file.size) * 95)));
      }

      const completeRes = await fetch('/api/admin/app-release/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({ uploadId }),
      });

      const completeData = (await completeRes.json()) as {
        success?: boolean;
        error?: string;
      };
      if (!completeRes.ok || !completeData.success) {
        throw new Error(completeData.error || 'Failed to publish uploaded build.');
      }

      setProgress(100);
      sereneAudio.playPrayerChime();
      setReleaseFeedback({
        type: 'success',
        message: `${file.name} (v${version}) is now live in the website's Download App section.`,
      });
      await onReleasesChanged();
    } catch (err) {
      setReleaseFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Upload failed.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteRelease = async (fileType: 'apk' | 'aab') => {
    if (!session?.token) return;
    setReleaseFeedback(null);
    try {
      const res = await fetch(`/api/admin/app-release/${fileType}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${session.token}` },
      });
      if (!res.ok) {
        if (res.status === 401) onSessionChange(null);
        throw new Error('Could not remove release file.');
      }
      setReleaseFeedback({
        type: 'success',
        message: `${fileType.toUpperCase()} package removed from public downloads.`,
      });
      await onReleasesChanged();
    } catch (err) {
      setReleaseFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Delete failed.',
      });
    }
  };

  const renderReleaseSlot = (
    fileType: 'apk' | 'aab',
    current: PublicAppRelease | null,
    versionVal: string,
    setVersionVal: (v: string) => void,
    notesVal: string,
    setNotesVal: (v: string) => void,
    uploading: boolean,
    progress: number,
    inputRef: React.RefObject<HTMLInputElement | null>
  ) => {
    const ext = fileType === 'apk' ? '.apk' : '.aab';
    const isApk = fileType === 'apk';
    const title = isApk ? 'Android Installer Package (.apk)' : 'Play Store App Bundle (.aab)';
    const subtitle = isApk
      ? 'Direct mobile installer hosted in your Download App hub.'
      : 'Signed Android App Bundle for distribution & release archives.';

    return (
      <div className="rounded-2xl bg-[#0b1f18] border border-[#244c3c] hover:border-[#34d399]/35 p-5 sm:p-6 space-y-5 flex flex-col justify-between transition-colors">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                  isApk
                    ? 'bg-gradient-to-br from-[#17402e] to-[#0f2b1f] border-[#34d399]/40'
                    : 'bg-gradient-to-br from-[#2d2614] to-[#1a160c] border-[#dfb15b]/45'
                }`}
              >
                {isApk ? (
                  <Smartphone className="w-5 h-5 text-[#6ee7b7]" />
                ) : (
                  <Package className="w-5 h-5 text-[#fce09b]" />
                )}
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-[#ffffff]">{title}</h3>
                <p className="text-xs text-[#9eb9ab]">{subtitle}</p>
              </div>
            </div>
            <span
              className={`text-[11px] font-mono font-semibold shrink-0 ${
                current ? 'text-[#6ee7b7]' : 'text-[#7c998a]'
              }`}
            >
              {current ? 'Live' : 'Empty'}
            </span>
          </div>

          {current ? (
            <div className="py-3.5 border-y border-[#1e4232] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-mono font-semibold text-[#fce09b] truncate">
                    {current.fileName}
                  </div>
                  <div className="text-xs text-[#9eb9ab] mt-0.5 font-mono tabular-nums">
                    v{current.version} · {formatFileSize(current.sizeBytes)} ·{' '}
                    {formatDateDisplay(current.uploadedAt)}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-lg font-mono tabular-nums font-bold text-[#6ee7b7]">
                    {current.downloadCount}
                  </div>
                  <div className="text-[11px] text-[#7c998a]">downloads</div>
                </div>
              </div>
              {current.releaseNotes && (
                <p className="text-xs text-[#d6e4dc]">{current.releaseNotes}</p>
              )}
              <div className="flex items-center gap-2.5">
                <a
                  href={current.downloadUrl}
                  download={current.fileName}
                  className="flex-1 min-h-[44px] py-2 px-4 rounded-xl bg-[#163829] hover:bg-[#1f4d39] border border-[#2f654e] text-xs font-semibold text-[#ffffff] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-[#6ee7b7]" />
                  <span>Test Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleDeleteRelease(fileType)}
                  className="min-h-[44px] py-2 px-4 rounded-xl bg-[#291316] hover:bg-[#3d1b20] border border-rose-500/30 text-xs font-semibold text-rose-200 flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="py-5 border-y border-dashed border-[#264e3e] text-xs text-[#8da89b] text-center">
              No {ext} file uploaded yet. Upload below to enable direct downloads on your site.
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-[#9eb9ab] mb-1">
                Version
              </label>
              <input
                type="text"
                value={versionVal}
                onChange={(e) => setVersionVal(e.target.value)}
                placeholder="1.0.0"
                disabled={uploading}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#07130e] border border-[#224737] text-base sm:text-xs font-mono text-[#ffffff] focus:outline-none focus:border-[#dfb15b]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-[#9eb9ab] mb-1">
                Release Notes
              </label>
              <input
                type="text"
                value={notesVal}
                onChange={(e) => setNotesVal(e.target.value)}
                placeholder="Summary of changes in this build"
                disabled={uploading}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#07130e] border border-[#224737] text-base sm:text-xs text-[#ffffff] focus:outline-none focus:border-[#dfb15b]"
              />
            </div>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept={ext}
            className="hidden"
            onChange={(e) => {
              const selected = e.target.files?.[0];
              if (selected) {
                handleUploadBuild(selected, fileType);
              }
              e.target.value = '';
            }}
          />

          {uploading ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#fce09b]">
                <span>Uploading {ext} build...</span>
                <span className="font-mono tabular-nums font-bold">{progress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#07130e] overflow-hidden border border-[#224737]">
                <div
                  className="h-full bg-gradient-to-r from-[#dfb15b] to-[#34d399] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#d4af37] hover:from-[#fce09b] hover:to-[#dfb15b] text-[#08120e] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all whitespace-nowrap shadow-sm"
            >
              <Upload className="w-4 h-4" />
              <span>{current ? `Replace ${ext.toUpperCase()} File` : `Upload ${ext.toUpperCase()} File`}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  // FULL-PAGE LUMINOUS AUTHENTICATION PORTAL
  if (!session) {
    return (
      <div className="min-h-screen bg-[#06110d] text-[#f5f8f6] flex flex-col relative overflow-hidden">
        {/* Background Layer */}
        <div className="fixed inset-0 pointer-events-none">
          <img
            src={GENERAL_MOSQUE_BG}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover opacity-25 scale-[1.03]"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#06110d]/85 via-[#071510]/88 to-[#050e0b]" />
          <div className="absolute -top-32 right-1/4 w-[420px] h-[420px] rounded-full bg-[#dfb15b]/10 blur-[130px]" />
          <div className="absolute bottom-0 left-1/4 w-[420px] h-[420px] rounded-full bg-[#34d399]/10 blur-[130px]" />
        </div>

        <header className="relative z-10 px-4 sm:px-8 py-3 sm:py-4 border-b border-[#1c3e30]/70 flex items-center justify-between gap-2 backdrop-blur-md bg-[#06110d]/70">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={MUSLIM_HABIBI_APP_ICON}
              alt="Muslim Habibi"
              className="w-9 h-9 object-contain shrink-0"
              decoding="async"
              referrerPolicy="no-referrer"
            />
            <span className="font-display font-bold text-sm sm:text-base text-[#ffffff] truncate">
              Muslim Habibi · Owner Portal
            </span>
          </div>

          <button
            type="button"
            onClick={onExitAdmin}
            className="min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl bg-[#0d2119] hover:bg-[#153428] border border-[#264e3e] text-xs font-medium text-[#d6e4dc] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#6ee7b7]" />
            <span>Back to Site</span>
          </button>
        </header>

        <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-8">
          <form
            onSubmit={handleAuthSubmit}
            className="w-full max-w-md rounded-3xl bg-[#0b1f18]/95 backdrop-blur-xl border border-[#dfb15b]/35 p-6 sm:p-8 space-y-6 shadow-2xl"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1b4332] to-[#0e261c] border border-[#dfb15b]/55 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-[#fce09b]" />
              </div>
              <div>
                <h1 className="font-display font-bold text-xl text-[#ffffff]">
                  {needsSetup ? 'Initialize Owner Access' : 'Owner Sign-In'}
                </h1>
                <p className="text-xs text-[#9eb9ab] mt-0.5">
                  {needsSetup
                    ? 'Claim your private credentials to unlock site analytics and app builds.'
                    : 'Enter your private credentials to view live statistics and manage releases.'}
                </p>
              </div>
            </div>

            {statusLoading ? (
              <div className="py-8 flex items-center justify-center gap-2 text-xs text-[#9eb9ab]">
                <RefreshCw className="w-4 h-4 animate-spin text-[#dfb15b]" />
                <span>Checking server status...</span>
              </div>
            ) : (
              <>
                {authError && (
                  <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#d6e4dc] mb-1.5">
                      Username
                    </label>
                    <input
                      type="text"
                      autoComplete="username"
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      placeholder="Enter username"
                      required
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#06110d] border border-[#244c3c] text-base sm:text-sm text-[#ffffff] focus:outline-none focus:border-[#dfb15b] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#d6e4dc] mb-1.5">
                      Passcode
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={needsSetup ? 'new-password' : 'current-password'}
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="Enter passcode"
                        required
                        className="w-full min-h-[44px] pl-3.5 pr-12 py-2.5 rounded-xl bg-[#06110d] border border-[#244c3c] text-base sm:text-sm text-[#ffffff] focus:outline-none focus:border-[#dfb15b] transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide passcode' : 'Show passcode'}
                        className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-[#8da89b] hover:text-[#ffffff] cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {needsSetup && (
                    <div>
                      <label className="block text-xs font-medium text-[#d6e4dc] mb-1.5">
                        Confirm Passcode
                      </label>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPasswordInput}
                        onChange={(e) => setConfirmPasswordInput(e.target.value)}
                        placeholder="Confirm passcode"
                        required
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#06110d] border border-[#244c3c] text-base sm:text-sm text-[#ffffff] focus:outline-none focus:border-[#dfb15b] transition-colors"
                      />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#d4af37] hover:from-[#fce09b] hover:to-[#dfb15b] disabled:opacity-60 text-[#08120e] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>
                    {authSubmitting
                      ? 'Verifying...'
                      : needsSetup
                      ? 'Save Credentials & Open Console'
                      : 'Sign In to Admin'}
                  </span>
                </button>

                {configuredViaEnv && (
                  <p className="text-[11px] text-center text-[#7c998a]">
                    Protected by server environment secrets.
                  </p>
                )}
              </>
            )}
          </form>
        </main>
      </div>
    );
  }

  const navItems: Array<{
    id: AdminPageId;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }> = [
    {
      id: 'overview',
      label: 'Overview & Analytics',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'vip',
      label: 'VIP Code Recipients',
      icon: <Users className="w-4 h-4" />,
      count: mergedVips.length,
    },
    {
      id: 'releases',
      label: 'APK & AAB Releases',
      icon: <Package className="w-4 h-4" />,
      count: activeBuildsCount,
    },
    {
      id: 'inquiries',
      label: 'Inquiries Inbox',
      icon: <Mail className="w-4 h-4" />,
      count: inquiries.length,
    },
  ];

  const pageTitleMap: Record<AdminPageId, string> = {
    overview: 'Overview & Traffic Analytics',
    vip: 'VIP Code Recipients',
    releases: 'APK & AAB Release Manager',
    inquiries: 'Community Inquiries',
  };

  return (
    <div className="min-h-screen bg-[#06110d] text-[#f5f8f6] flex flex-col lg:flex-row relative">
      {/* Ambient Emerald & Gold Glow */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 right-1/4 w-[500px] h-[500px] rounded-full bg-[#34d399]/[0.06] blur-[150px]" />
        <div className="absolute bottom-0 left-1/3 w-[440px] h-[440px] rounded-full bg-[#dfb15b]/[0.06] blur-[150px]" />
        <div className="absolute inset-0 bg-islamic-pattern opacity-25" />
      </div>

      {/* Desktop Sidebar */}
      <aside className="relative z-10 hidden lg:flex lg:w-[264px] lg:flex-col lg:shrink-0 bg-[#081712]/95 border-r border-[#1c3e30] justify-between backdrop-blur-md">
        <div className="p-5 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-[#1a3a2d]">
            <img
              src={MUSLIM_HABIBI_APP_ICON}
              alt="Muslim Habibi"
              className="w-10 h-10 object-contain shrink-0"
              decoding="async"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <div className="font-display font-bold text-sm text-[#ffffff] truncate">
                Muslim Habibi
              </div>
              <div className="text-[11px] text-[#9eb9ab] truncate">
                Owner · {session.username}
              </div>
            </div>
          </div>

          <nav className="space-y-1.5" aria-label="Admin Navigation">
            {navItems.map((item) => {
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchPage(item.id)}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-gradient-to-r from-[#173d2d] to-[#122e22] text-[#fce09b] border border-[#dfb15b]/45 shadow-sm'
                      : 'text-[#cde0d6] hover:bg-[#0e241b] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className={active ? 'text-[#dfb15b]' : 'text-[#6ee7b7]/80'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && (
                    <span
                      className={`font-mono tabular-nums text-[11px] ${
                        active ? 'text-[#fce09b]' : 'text-[#6ee7b7]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Quick Summary Box inside Sidebar */}
          <div className="pt-4 border-t border-[#1a3a2d] space-y-2.5 text-xs">
            <div className="text-[11px] font-medium text-[#8da89b]">Live Snapshot</div>
            <div className="flex items-center justify-between">
              <span className="text-[#cde0d6]">Today’s Visits</span>
              <span className="font-mono tabular-nums font-bold text-[#6ee7b7]">
                {visitsSummary.todayVisits}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#cde0d6]">VIP Rate</span>
              <span className="font-mono tabular-nums font-bold text-[#fce09b]">
                {vipConversionRate}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#cde0d6]">APK / AAB</span>
              <span className="font-mono tabular-nums font-bold text-[#38bdf8]">
                {totalDownloads} dl
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-[#1a3a2d] space-y-2">
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full py-2.5 px-3.5 rounded-xl bg-[#0d2219] hover:bg-[#153528] border border-[#264e3e] text-xs font-semibold text-[#ffffff] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#6ee7b7]" />
            <span>Back to Website</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full py-2.5 px-3.5 rounded-xl bg-[#091510] hover:bg-[#241316] border border-[#204234] hover:border-rose-500/35 text-xs font-medium text-[#9eb9ab] hover:text-rose-200 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock Console</span>
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {isMobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setIsMobileNavOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-[265px] bg-[#081712] border-r border-[#1c3e30] flex flex-col justify-between p-4 z-10">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#1a3a2d]">
                <span className="font-display font-bold text-sm text-[#ffffff]">
                  Owner Console
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileNavOpen(false)}
                  aria-label="Close navigation"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#0d2219] text-[#9eb9ab] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => switchPage(item.id)}
                      className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between cursor-pointer ${
                        active
                          ? 'bg-[#173d2d] text-[#fce09b] border border-[#dfb15b]/45'
                          : 'text-[#cde0d6] hover:bg-[#0e241b]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {item.icon}
                        <span>{item.label}</span>
                      </span>
                      {typeof item.count === 'number' && (
                        <span className="font-mono tabular-nums text-[11px] text-[#6ee7b7]">
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="space-y-2 pt-3 border-t border-[#1a3a2d]">
              <button
                type="button"
                onClick={onExitAdmin}
                className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-[#0d2219] border border-[#264e3e] text-xs font-semibold text-[#ffffff] flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#6ee7b7]" />
                <span>Back to Website</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full min-h-[44px] py-2 px-3 rounded-xl bg-[#091510] border border-[#204234] text-xs text-[#9eb9ab] flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Lock Console</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Top Bar with Breadcrumbs */}
        <header className="px-3.5 sm:px-8 py-2.5 sm:py-4 bg-[#081712]/90 border-b border-[#1c3e30] flex items-center justify-between gap-3 sticky top-0 z-20 backdrop-blur-md">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(true)}
              aria-label="Open Admin Menu"
              className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#0d2219] border border-[#264e3e] text-[#ffffff] cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-[#8da89b] hidden sm:inline">Owner Console</span>
              <span className="text-[#4c695b] hidden sm:inline">/</span>
              <h1 className="font-display font-bold text-[#ffffff] truncate">
                {pageTitleMap[activePage]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {activePage === 'overview' && (
              <button
                type="button"
                onClick={handleExportAnalyticsCsv}
                className="hidden sm:flex min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0d2219] hover:bg-[#153528] border border-[#264e3e] text-xs font-medium text-[#6ee7b7] items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Report</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                fetchServerVisits();
                onReleasesChanged();
              }}
              aria-label="Refresh analytics"
              className="min-h-[44px] min-w-[44px] sm:min-w-0 px-3 sm:px-3.5 py-2 rounded-xl bg-[#0d2219] hover:bg-[#153528] border border-[#264e3e] text-xs font-medium text-[#cde0d6] flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${visitsLoading ? 'animate-spin text-[#dfb15b]' : ''}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#d4af37] hover:from-[#fce09b] hover:to-[#dfb15b] text-[#08120e] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-3.5 sm:p-8 max-w-7xl w-full mx-auto space-y-5 sm:space-y-6">
          {/* Mobile Quick 1-Tap Page Switcher */}
          <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {navItems.map((item) => {
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchPage(item.id)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                    active
                      ? 'bg-[#173d2d] text-[#fce09b] border-[#dfb15b]/55'
                      : 'bg-[#0b1f18] text-[#cde0d6] border-[#224737]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {typeof item.count === 'number' && (
                    <span className="font-mono tabular-nums text-[11px] text-[#6ee7b7]">
                      ({item.count})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Owner Google Auth Banner for Protected Firestore Live Sync */}
          {!isFirebaseOwner && (
            <div className="p-4 rounded-2xl bg-[#10261d] border border-[#dfb15b]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 text-xs">
                <div className="font-bold text-[#fce09b] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Protected Database Sync</span>
                </div>
                <p className="text-[#cde0d6]">
                  Connect with owner Google account (<span className="font-mono">{OWNER_ADMIN_EMAIL}</span>) to unlock live VIP passes, inquiries, and visitor records.
                </p>
                {firebaseOwnerErr && (
                  <p className="text-rose-300 pt-0.5">{firebaseOwnerErr}</p>
                )}
              </div>
              <button
                type="button"
                onClick={handleConnectFirebaseOwner}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#d4af37] text-[#08120e] font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In with Google
              </button>
            </div>
          )}

          {/* PAGE 1: OVERVIEW & ENHANCED STATISTICS */}
          {activePage === 'overview' && (
            <div className="space-y-6">
              {/* Luminous Owner Hero Banner */}
              <div className="relative overflow-hidden rounded-3xl border border-[#dfb15b]/35 bg-[#0b1f18] p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <img
                  src={GENERAL_MOSQUE_BG}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover opacity-20"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#07140f]/95 via-[#0a1d16]/85 to-[#0b221a]/70" />
                <div className="relative z-10 space-y-1.5">
                  <div className="text-xs font-mono text-[#fce09b]">
                    Sanctuary Performance · {session.username}
                  </div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-[#ffffff]">
                    Live Site Traffic, VIP Conversions &amp; App Distribution
                  </h2>
                  <p className="text-xs sm:text-sm text-[#cde0d6]">
                    Monitoring {visitsSummary.uniqueVisitors} unique visitors across{' '}
                    {visitsSummary.totalVisits} sessions, {mergedVips.length} issued VIP passes,
                    and {totalDownloads} direct app downloads.
                  </p>
                </div>
                <div className="relative z-10 flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => switchPage('releases')}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#d4af37] hover:from-[#fce09b] hover:to-[#dfb15b] text-[#08120e] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload APK / AAB</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchPage('vip')}
                    className="px-4 py-2.5 rounded-xl bg-[#112c22] hover:bg-[#193d2f] border border-[#34d399]/35 text-xs font-semibold text-[#6ee7b7] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>VIP List</span>
                  </button>
                </div>
              </div>

              {/* Primary 5-Column KPI Strip with Color-Coded Semantic Borders */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-[#0e271d] to-[#0a1c15] border border-[#34d399]/35 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#6ee7b7]">
                    <span>Total Site Visits</span>
                    <Globe className="w-4 h-4" />
                  </div>
                  <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#ffffff]">
                    {visitsSummary.totalVisits}
                  </div>
                  <div className="text-[11px] text-[#9eb9ab] font-mono tabular-nums">
                    {visitsSummary.todayVisits} today · {visitsSummary.uniqueVisitors} unique
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-[#1d1c10] to-[#0b1b15] border border-[#dfb15b]/40 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#fce09b]">
                    <span>VIP Codes Issued</span>
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#ffffff]">
                    {mergedVips.length}
                  </div>
                  <div className="text-[11px] text-[#d6e4dc] font-mono tabular-nums">
                    {vipConversionRate}% visitor conversion
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-[#0d222b] to-[#0a1a16] border border-[#38bdf8]/35 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#7dd3fc]">
                    <span>App Downloads</span>
                    <Download className="w-4 h-4" />
                  </div>
                  <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#ffffff]">
                    {totalDownloads}
                  </div>
                  <div className="text-[11px] text-[#9eb9ab] font-mono tabular-nums">
                    {downloadConversionRate}% visit-to-install
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-[#0b1f18] border border-[#244c3c] space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#6ee7b7]">
                    <span>Daily Avg / Peak</span>
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#ffffff]">
                    {rangeStats.avg}
                  </div>
                  <div className="text-[11px] text-[#9eb9ab] font-mono truncate">
                    {rangeStats.peak && rangeStats.peak.visits > 0
                      ? `Peak: ${rangeStats.peak.visits} (${rangeStats.peak.label})`
                      : 'Awaiting traffic'}
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-[#0b1f18] border border-[#244c3c] space-y-2 col-span-2 md:col-span-1">
                  <div className="flex items-center justify-between text-xs text-[#fbbf24]">
                    <span>Inquiries</span>
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#ffffff]">
                    {inquiries.length}
                  </div>
                  <div className="text-[11px] text-[#9eb9ab] font-mono tabular-nums">
                    {pendingInquiriesCount} pending · {activeBuildsCount}/2 builds
                  </div>
                </div>
              </div>

              {/* Interactive Traffic Chart (7D / 14D / 30D) + Device Donut Ring */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Area + Interactive Hover Chart */}
                <div className="lg:col-span-8 p-5 sm:p-6 rounded-2xl bg-[#0b1f18] border border-[#244c3c] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display font-bold text-base text-[#ffffff] flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-[#34d399]" />
                        <span>Site Visits Trend</span>
                      </h2>
                      <div className="flex items-center gap-2 text-xs text-[#9eb9ab] font-mono tabular-nums mt-0.5">
                        <span>{rangeStats.sum} sessions in range</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#6ee7b7]">{rangeStats.mobile} mobile</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#7dd3fc]">{rangeStats.desktop} desktop</span>
                      </div>
                    </div>

                    {/* Interactive Range Selector */}
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-[#07130e] border border-[#1f4233] self-start sm:self-auto">
                      {([7, 14, 30] as const).map((days) => (
                        <button
                          key={days}
                          type="button"
                          onClick={() => {
                            setTrafficRange(days);
                            setHoveredDayIndex(null);
                          }}
                          className={`min-h-[36px] min-w-[44px] px-3 py-1 rounded-lg text-xs font-mono font-medium cursor-pointer transition-colors whitespace-nowrap ${
                            trafficRange === days
                              ? 'bg-[#1b4332] text-[#fce09b]'
                              : 'text-[#8da89b] hover:text-[#ffffff]'
                          }`}
                        >
                          {days}D
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Hover Tooltip Strip */}
                  <div className="h-7 flex items-center justify-between px-3 rounded-xl bg-[#07130e]/90 border border-[#1a3a2d] text-xs font-mono tabular-nums">
                    {hoveredDayIndex !== null && chartSeries[hoveredDayIndex] ? (
                      <>
                        <span className="text-[#fce09b]">
                          {chartSeries[hoveredDayIndex].label}
                        </span>
                        <span className="text-[#ffffff]">
                          {chartSeries[hoveredDayIndex].visits} total ·{' '}
                          <span className="text-[#6ee7b7]">
                            {chartSeries[hoveredDayIndex].mobile} mobile
                          </span>{' '}
                          ·{' '}
                          <span className="text-[#7dd3fc]">
                            {chartSeries[hoveredDayIndex].desktop} desktop
                          </span>
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-[#8da89b]">Hover or tap any day below for detail</span>
                        <span className="text-[#6ee7b7]">
                          {visitsSummary.todayVisits} visits today
                        </span>
                      </>
                    )}
                  </div>

                  {/* SVG Smooth Area Chart */}
                  <div className="w-full overflow-hidden">
                    <svg
                      viewBox={`0 0 ${chartSvgWidth} ${chartSvgHeight}`}
                      className="w-full h-44 select-none"
                      role="img"
                      aria-label="Site traffic chart"
                    >
                      <defs>
                        <linearGradient id="visitAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#34d399" stopOpacity="0.42" />
                          <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.14" />
                          <stop offset="100%" stopColor="#06110d" stopOpacity="0" />
                        </linearGradient>
                      </defs>

                      {/* Horizontal subtle grid lines */}
                      {[0.25, 0.5, 0.75, 1].map((step) => {
                        const y = chartSvgHeight - 16 - step * (chartSvgHeight - 36);
                        return (
                          <line
                            key={step}
                            x1={12}
                            y1={y}
                            x2={chartSvgWidth - 12}
                            y2={y}
                            stroke="rgba(148, 196, 173, 0.1)"
                            strokeDasharray="3 4"
                          />
                        );
                      })}

                      {areaPoints.area && (
                        <path d={areaPoints.area} fill="url(#visitAreaGrad)" />
                      )}
                      {areaPoints.line && (
                        <path
                          d={areaPoints.line}
                          fill="none"
                          stroke="#6ee7b7"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )}

                      {areaPoints.coords.map((pt, idx) => {
                        const isHovered = hoveredDayIndex === idx;
                        const day = chartSeries[idx];
                        return (
                          <g
                            key={day.date}
                            onMouseEnter={() => setHoveredDayIndex(idx)}
                            onMouseLeave={() => setHoveredDayIndex(null)}
                            onClick={() => setHoveredDayIndex(idx)}
                            className="cursor-pointer"
                          >
                            <rect
                              x={pt.x - 14}
                              y={0}
                              width={28}
                              height={chartSvgHeight}
                              fill="transparent"
                            />
                            {isHovered && (
                              <line
                                x1={pt.x}
                                y1={12}
                                x2={pt.x}
                                y2={chartSvgHeight - 16}
                                stroke="rgba(252, 224, 155, 0.45)"
                                strokeDasharray="3 3"
                              />
                            )}
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={isHovered ? 5 : day.visits > 0 ? 3.2 : 2}
                              fill={isHovered ? '#fce09b' : day.visits > 0 ? '#34d399' : '#244c3c'}
                              stroke="#06110d"
                              strokeWidth="1.5"
                            />
                          </g>
                        );
                      })}
                    </svg>

                    {/* Axis labels */}
                    <div className="flex items-center justify-between px-2 text-[10px] font-mono text-[#8da89b]">
                      <span>{chartSeries[0]?.label}</span>
                      <span>
                        {chartSeries[Math.floor(chartSeries.length / 2)]?.label}
                      </span>
                      <span className="text-[#fce09b]">
                        {chartSeries[chartSeries.length - 1]?.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Device Donut Chart + Funnel Metrics */}
                <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-[#0b1f18] border border-[#244c3c] flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <h2 className="font-display font-bold text-base text-[#ffffff]">
                      Audience Devices
                    </h2>

                    <div className="flex items-center gap-5">
                      {/* Crisp SVG Donut Ring */}
                      <div className="relative w-28 h-28 shrink-0">
                        <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
                          <circle
                            cx="55"
                            cy="55"
                            r="42"
                            fill="none"
                            stroke="#132e23"
                            strokeWidth="12"
                          />
                          {mobilePercent > 0 && (
                            <circle
                              cx="55"
                              cy="55"
                              r="42"
                              fill="none"
                              stroke="#34d399"
                              strokeWidth="12"
                              strokeDasharray={`${mobileStrokeLen} ${ringCircumference}`}
                              strokeLinecap="round"
                            />
                          )}
                          {desktopPercent > 0 && (
                            <circle
                              cx="55"
                              cy="55"
                              r="42"
                              fill="none"
                              stroke="#38bdf8"
                              strokeWidth="12"
                              strokeDasharray={`${desktopStrokeLen} ${ringCircumference}`}
                              strokeDashoffset={-mobileStrokeLen}
                              strokeLinecap="round"
                            />
                          )}
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="font-mono tabular-nums text-lg font-bold text-[#ffffff]">
                            {visitsSummary.totalVisits}
                          </span>
                          <span className="text-[10px] text-[#8da89b]">visits</span>
                        </div>
                      </div>

                      <div className="flex-1 space-y-3 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-[#e1ece5]">
                              <Smartphone className="w-3.5 h-3.5 text-[#34d399]" />
                              <span>Mobile</span>
                            </span>
                            <span className="font-mono tabular-nums font-bold text-[#6ee7b7]">
                              {mobilePercent}%
                            </span>
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-[#8da89b]">
                            {visitsSummary.mobileVisits} sessions
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-[#e1ece5]">
                              <Monitor className="w-3.5 h-3.5 text-[#38bdf8]" />
                              <span>Desktop</span>
                            </span>
                            <span className="font-mono tabular-nums font-bold text-[#7dd3fc]">
                              {desktopPercent}%
                            </span>
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-[#8da89b]">
                            {visitsSummary.desktopVisits} sessions
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Funnel & Conversion Ratios */}
                  <div className="pt-4 border-t border-[#1b3d2f] space-y-3">
                    <div className="text-xs font-semibold text-[#fce09b]">
                      Conversion Metrics
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[#cde0d6]">Unique Visitor Share</span>
                        <span className="font-mono tabular-nums text-[#6ee7b7]">
                          {visitsSummary.totalVisits > 0
                            ? `${Math.min(
                                100,
                                Math.round(
                                  (visitsSummary.uniqueVisitors / visitsSummary.totalVisits) * 100
                                )
                              )}%`
                            : '0%'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#cde0d6]">VIP Sign-In Conversion</span>
                        <span className="font-mono tabular-nums text-[#fce09b]">
                          {vipConversionRate}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#cde0d6]">APK/AAB Download Rate</span>
                        <span className="font-mono tabular-nums text-[#7dd3fc]">
                          {downloadConversionRate}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section Engagement + Traffic Sources */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-5 sm:p-6 rounded-2xl bg-[#0b1f18] border border-[#244c3c] space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-sm sm:text-base text-[#ffffff] flex items-center gap-2">
                      <Compass className="w-4 h-4 text-[#dfb15b]" />
                      <span>Section Engagement</span>
                    </h2>
                    <span className="text-xs font-mono tabular-nums text-[#8da89b]">
                      {visitsSummary.totalSectionViews || visitsSummary.totalVisits} interactions
                    </span>
                  </div>

                  {visitsSummary.topSections.length === 0 ? (
                    <p className="text-xs text-[#8da89b] py-4">
                      Section clicks and navigation activity appear here automatically.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {visitsSummary.topSections.slice(0, 5).map((sec) => {
                        const pct = Math.max(8, Math.round((sec.count / maxSectionCount) * 100));
                        return (
                          <div key={sec.section} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-mono text-[#e1ece5]">#{sec.section}</span>
                              <span className="font-mono tabular-nums text-[#fce09b]">
                                {sec.count}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-[#07130e] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#dfb15b] to-[#34d399]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="p-5 sm:p-6 rounded-2xl bg-[#0b1f18] border border-[#244c3c] space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-sm sm:text-base text-[#ffffff] flex items-center gap-2">
                      <ArrowUpRight className="w-4 h-4 text-[#38bdf8]" />
                      <span>Traffic Sources</span>
                    </h2>
                    <span className="text-xs font-mono text-[#8da89b]">Referrers</span>
                  </div>

                  {(visitsSummary.topReferrers || []).length === 0 ? (
                    <p className="text-xs text-[#8da89b] py-4">
                      Direct visits and external referral domains will appear here.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {(visitsSummary.topReferrers || []).map((ref) => {
                        const pct = Math.max(8, Math.round((ref.count / maxReferrerCount) * 100));
                        return (
                          <div key={ref.source} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-mono text-[#e1ece5] truncate">
                                {ref.source}
                              </span>
                              <span className="font-mono tabular-nums text-[#7dd3fc]">
                                {ref.count}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-[#07130e] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#34d399]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Filterable Recent Visits Log + Quick VIP Snapshot */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl bg-[#0b1f18] border border-[#244c3c] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#1c3e30] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h2 className="font-display font-bold text-sm sm:text-base text-[#ffffff]">
                      Recent Visitor Sessions
                    </h2>
                    <div className="relative w-full sm:w-56">
                      <Search className="w-3.5 h-3.5 text-[#8da89b] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={visitSearch}
                        onChange={(e) => setVisitSearch(e.target.value)}
                        placeholder="Filter by page, device..."
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#07130e] border border-[#224737] text-xs text-[#ffffff] focus:outline-none focus:border-[#dfb15b]"
                      />
                    </div>
                  </div>
                  {filteredRecentVisits.length === 0 ? (
                    <div className="p-6 text-center text-xs text-[#8da89b]">
                      No matching visitor sessions recorded yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#0e261d] text-[#9eb9ab] border-b border-[#1e4232]">
                          <tr>
                            <th className="py-2.5 px-4 font-semibold">Time</th>
                            <th className="py-2.5 px-4 font-semibold">Entry</th>
                            <th className="py-2.5 px-4 font-semibold">Device</th>
                            <th className="py-2.5 px-4 font-semibold">Source</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#173327]">
                          {filteredRecentVisits.slice(0, 10).map((visit) => (
                            <tr key={visit.id} className="hover:bg-[#10291f]/75">
                              <td className="py-2.5 px-4 font-mono tabular-nums text-[#cde0d6] whitespace-nowrap">
                                {formatDateTimeDisplay(visit.timestamp)}
                              </td>
                              <td className="py-2.5 px-4 font-mono text-[#fce09b] whitespace-nowrap">
                                #{visit.page}
                              </td>
                              <td
                                className={`py-2.5 px-4 capitalize whitespace-nowrap font-medium ${
                                  visit.device === 'mobile' ? 'text-[#6ee7b7]' : 'text-[#7dd3fc]'
                                }`}
                              >
                                {visit.device}
                              </td>
                              <td className="py-2.5 px-4 text-[#9eb9ab] truncate max-w-[160px]">
                                {visit.referrer}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Recent VIP Recipients Summary */}
                <div className="lg:col-span-5 rounded-2xl bg-[#0b1f18] border border-[#244c3c] p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display font-bold text-sm sm:text-base text-[#ffffff]">
                        Latest VIP Codes
                      </h2>
                      <button
                        type="button"
                        onClick={() => switchPage('vip')}
                        className="text-xs font-semibold text-[#dfb15b] hover:underline cursor-pointer"
                      >
                        Manage All ({mergedVips.length})
                      </button>
                    </div>
                    {mergedVips.length === 0 ? (
                      <p className="text-xs text-[#8da89b] py-4">No VIP passes issued yet.</p>
                    ) : (
                      <div className="divide-y divide-[#173327]">
                        {mergedVips.slice(0, 5).map((vip) => (
                          <div
                            key={vip.id}
                            className="py-2.5 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="font-medium text-[#ffffff] truncate">{vip.name}</div>
                              <div className="text-[11px] font-mono text-[#8da89b] truncate">
                                {vip.email}
                              </div>
                            </div>
                            <span className="font-mono text-[#fce09b] shrink-0">
                              {vip.vipCode}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => switchPage('releases')}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#133326] hover:bg-[#1a4433] border border-[#34d399]/35 text-xs font-semibold text-[#6ee7b7] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Manage APK &amp; AAB Builds</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PAGE 2: VIP CODE RECIPIENTS */}
          {activePage === 'vip' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#8da89b] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={vipSearch}
                    onChange={(e) => setVipSearch(e.target.value)}
                    placeholder="Search by name, email, or VIP code..."
                    className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl bg-[#0b1f18] border border-[#244c3c] text-base sm:text-xs text-[#ffffff] focus:outline-none focus:border-[#dfb15b]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleExportVipCsv}
                  disabled={filteredVips.length === 0}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#163829] hover:bg-[#1f4d39] disabled:opacity-50 border border-[#34d399]/40 text-xs font-semibold text-[#6ee7b7] flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV ({filteredVips.length})</span>
                </button>
              </div>

              {filteredVips.length === 0 ? (
                <div className="p-10 rounded-2xl bg-[#0b1f18] border border-[#224737] text-center space-y-2">
                  <Users className="w-8 h-8 text-[#dfb15b]/60 mx-auto" />
                  <div className="text-sm font-semibold text-[#ffffff]">
                    No VIP code claims recorded yet
                  </div>
                  <p className="text-xs text-[#9eb9ab]">
                    Whenever a member signs in to receive their 1-month pass, their record appears here immediately.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-[#244c3c] overflow-hidden bg-[#0b1f18]">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#0e261d] text-[#9eb9ab] border-b border-[#1e4232]">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Member</th>
                          <th className="py-3 px-4 font-semibold">Email</th>
                          <th className="py-3 px-4 font-semibold">Unique Code</th>
                          <th className="py-3 px-4 font-semibold">Access Tier</th>
                          <th className="py-3 px-4 font-semibold">Issued</th>
                          <th className="py-3 px-4 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#173327]">
                        {filteredVips.map((rec) => (
                          <tr key={rec.id} className="hover:bg-[#10291f]/70 transition-colors">
                            <td className="py-3 px-4 font-medium text-[#ffffff] whitespace-nowrap">
                              {rec.name}
                            </td>
                            <td className="py-3 px-4 font-mono text-[#cde0d6] whitespace-nowrap">
                              {rec.email}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleCopyCode(rec.vipCode)}
                                className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#07130e] border border-[#dfb15b]/40 font-mono font-semibold text-[#fce09b] hover:border-[#fce09b] cursor-pointer"
                              >
                                <span>{rec.vipCode}</span>
                                {copiedCode === rec.vipCode ? (
                                  <Check className="w-3 h-3 text-[#6ee7b7]" />
                                ) : (
                                  <Copy className="w-3 h-3 text-[#9eb9ab]" />
                                )}
                              </button>
                            </td>
                            <td className="py-3 px-4 text-[#6ee7b7] whitespace-nowrap">
                              {rec.tier} ({rec.durationDays}d)
                            </td>
                            <td className="py-3 px-4 font-mono tabular-nums text-[#9eb9ab] whitespace-nowrap">
                              {formatDateDisplay(rec.createdAt)}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => deleteVipSubscriberFromFirestore(rec.id, rec.vipCode)}
                                title="Delete VIP record"
                                aria-label={`Delete VIP record for ${rec.email}`}
                                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-rose-300/75 hover:text-rose-200 hover:bg-rose-950/50 cursor-pointer transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Fresh Start Reset Panel (Owner Admin Only) */}
              <div className="p-5 rounded-2xl bg-[#180d10] border border-rose-500/35 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-rose-200 flex items-center gap-2">
                      <Trash2 className="w-4 h-4 text-rose-400" />
                      <span>Remove All Accounts &amp; Start Fresh</span>
                    </h3>
                    <p className="text-xs text-rose-100/80 leading-relaxed max-w-2xl">
                      Permanently deletes all issued VIP passes (including old codes), code claim locks, archived subscribers, inquiries, feature wishes, and visit logs so new members start fresh with <span className="font-mono text-[#fce09b]">MH-VIP-XXXX-XXXX</span> codes.
                    </p>
                  </div>
                  {!showResetConfirm && (
                    <button
                      type="button"
                      onClick={() => {
                        setResetNotice(null);
                        setResetConfirmText('');
                        setShowResetConfirm(true);
                      }}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600/25 hover:bg-rose-600/40 border border-rose-400/50 text-xs font-semibold text-rose-100 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      Reset All Accounts
                    </button>
                  )}
                </div>

                {resetNotice && (
                  <div
                    className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                      resetNotice.type === 'success'
                        ? 'bg-[#123324] border-[#34d399]/50 text-[#6ee7b7]'
                        : 'bg-rose-950/70 border-rose-500/45 text-rose-200'
                    }`}
                  >
                    {resetNotice.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{resetNotice.message}</span>
                  </div>
                )}

                {showResetConfirm && (
                  <div className="p-4 rounded-xl bg-[#0d0608] border border-rose-500/40 space-y-3">
                    {!isFirebaseOwner && (
                      <div className="text-xs text-[#fce09b]">
                        Connect with <span className="font-mono">{OWNER_ADMIN_EMAIL}</span> above first so Firestore cloud records are also wiped.
                      </div>
                    )}
                    <label className="block text-xs text-rose-100">
                      Type <span className="font-mono font-bold text-rose-300">RESET</span> to confirm removing all stored accounts and data:
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        value={resetConfirmText}
                        onChange={(e) => setResetConfirmText(e.target.value)}
                        placeholder="Type RESET"
                        autoComplete="off"
                        className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-[#07130e] border border-rose-500/45 text-sm font-mono text-white focus:outline-none focus:border-rose-300"
                      />
                      <button
                        type="button"
                        onClick={handleResetAllAccounts}
                        disabled={resetConfirmText.trim().toUpperCase() !== 'RESET' || isResettingAll}
                        className="min-h-[42px] px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                      >
                        {isResettingAll ? 'Deleting All Records...' : 'Confirm Full Reset'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowResetConfirm(false);
                          setResetConfirmText('');
                        }}
                        disabled={isResettingAll}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0b1f18] border border-[#244c3c] text-xs font-semibold text-[#cde0d6] cursor-pointer whitespace-nowrap"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-1 border-t border-rose-500/20 text-[11px] text-rose-100/75">
                  <span>To also delete Google Sign-In Auth user profiles:</span>
                  <a
                    href={FIREBASE_AUTH_USERS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#fce09b] hover:underline font-medium"
                  >
                    <span>Firebase Auth Users</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={FIREBASE_FIRESTORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#6ee7b7] hover:underline font-medium"
                  >
                    <span>Firestore Database</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* PAGE 3: APK & AAB APP RELEASES */}
          {activePage === 'releases' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-[#0b1f18] border border-[#244c3c] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-[#ffffff] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#6ee7b7]" />
                    <span>Public Site Download Hub Sync</span>
                  </div>
                  <p className="text-xs text-[#9eb9ab]">
                    Any `.apk` or `.aab` package uploaded below becomes immediately downloadable from the website’s Download App section.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onExitAdmin}
                  className="px-4 py-2 rounded-xl bg-[#163829] hover:bg-[#1f4d39] border border-[#34d399]/40 text-xs font-semibold text-[#6ee7b7] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View Download Section
                </button>
              </div>

              {releaseFeedback && (
                <div
                  className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
                    releaseFeedback.type === 'success'
                      ? 'bg-[#123324] border-[#34d399]/50 text-[#6ee7b7]'
                      : 'bg-rose-950/60 border-rose-500/40 text-rose-200'
                  }`}
                >
                  {releaseFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{releaseFeedback.message}</span>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {renderReleaseSlot(
                  'apk',
                  appReleases.apk,
                  apkVersion,
                  setApkVersion,
                  apkNotes,
                  setApkNotes,
                  apkUploading,
                  apkProgress,
                  apkInputRef
                )}
                {renderReleaseSlot(
                  'aab',
                  appReleases.aab,
                  aabVersion,
                  setAabVersion,
                  aabNotes,
                  setAabNotes,
                  aabUploading,
                  aabProgress,
                  aabInputRef
                )}
              </div>
            </div>
          )}

          {/* PAGE 4: COMMUNITY INQUIRIES */}
          {activePage === 'inquiries' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#081712] border border-[#1c3e30] max-w-full overflow-x-auto">
                {(['all', 'pending', 'reviewed', 'replied', 'archived'] as const).map(
                  (statusKey) => (
                    <button
                      key={statusKey}
                      type="button"
                      onClick={() => setInquiryStatusFilter(statusKey)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer transition-colors whitespace-nowrap ${
                        inquiryStatusFilter === statusKey
                          ? 'bg-[#1b4332] text-[#fce09b]'
                          : 'text-[#9eb9ab] hover:text-[#ffffff]'
                      }`}
                    >
                      {statusKey}
                    </button>
                  )
                )}
              </div>

              {filteredInquiries.length === 0 ? (
                <div className="p-10 rounded-2xl bg-[#0b1f18] border border-[#224737] text-center text-xs text-[#9eb9ab]">
                  No inquiries match this filter.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredInquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="p-4 sm:p-5 rounded-2xl bg-[#0b1f18] border border-[#224737] space-y-2.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#ffffff]">{inq.subject}</div>
                          <div className="text-xs text-[#9eb9ab] break-words">
                            {inq.name} · <span className="font-mono break-all">{inq.email}</span> ·{' '}
                            {inq.category}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-xs font-mono text-[#fce09b] capitalize">
                            <Clock className="w-3.5 h-3.5" />
                            {inq.status}
                          </span>
                          {inq.id && !inq.id.startsWith('seed-inq-') && (
                            <>
                              <select
                                value={inq.status}
                                onChange={(e) =>
                                  updateInquiryStatusInFirestore(
                                    inq.id as string,
                                    e.target.value as
                                      | 'pending'
                                      | 'reviewed'
                                      | 'replied'
                                      | 'archived'
                                  )
                                }
                                aria-label="Update inquiry status"
                                className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-[#07130e] border border-[#244c3c] text-xs text-[#ffffff] cursor-pointer"
                              >
                                <option value="pending">Pending</option>
                                <option value="reviewed">Reviewed</option>
                                <option value="replied">Replied</option>
                                <option value="archived">Archived</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => deleteInquiryFromFirestore(inq.id as string)}
                                aria-label="Delete inquiry"
                                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-rose-300/75 hover:text-rose-200 hover:bg-rose-950/50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-[#cde0d6] leading-relaxed">
                        {inq.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
