import React, { useState, useEffect, useCallback } from 'react';
import { MapPin, Clock, Volume2, RefreshCw } from 'lucide-react';
import { ISLAMIC_LANDMARKS } from '../navigation';
import { sereneAudio } from '../utils/audioPlayer';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface PrayerEntry {
  name: string;
  arabic: string;
  time24: string;
}

interface PrayerSchedule {
  locationLabel: string;
  hijriDate: string;
  prayers: PrayerEntry[];
  cachedAt?: string;
}

const PRAYER_CACHE_KEY = 'muslim_habibi_cached_prayer_schedule_v1';

const OFFLINE_BASELINE_SCHEDULE: PrayerSchedule = {
  locationLabel: 'Makkah (Offline Reference)',
  hijriDate: 'Saved Sanctuary Schedule',
  prayers: [
    { name: 'Fajr', arabic: 'الفجر', time24: '05:12' },
    { name: 'Dhuhr', arabic: 'الظهر', time24: '12:18' },
    { name: 'Asr', arabic: 'العصر', time24: '15:32' },
    { name: 'Maghrib', arabic: 'المغرب', time24: '17:58' },
    { name: 'Isha', arabic: 'العشاء', time24: '19:28' },
  ],
};

function readCachedPrayerSchedule(): PrayerSchedule | null {
  try {
    const raw = localStorage.getItem(PRAYER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PrayerSchedule;
    if (
      parsed &&
      typeof parsed.locationLabel === 'string' &&
      Array.isArray(parsed.prayers) &&
      parsed.prayers.length === 5
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function saveCachedPrayerSchedule(schedule: PrayerSchedule): void {
  try {
    localStorage.setItem(
      PRAYER_CACHE_KEY,
      JSON.stringify({
        ...schedule,
        cachedAt: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage quota restrictions
  }
}

function parseTimeToTodayDate(time24: string, addDays: number = 0): Date {
  const clean = time24.split(' ')[0];
  const [hStr, mStr] = clean.split(':');
  const d = new Date();
  d.setDate(d.getDate() + addDays);
  d.setHours(Number(hStr) || 0, Number(mStr) || 0, 0, 0);
  return d;
}

function format12Hour(time24: string): string {
  const clean = time24.split(' ')[0];
  const [hStr, mStr] = clean.split(':');
  const h = Number(hStr);
  const m = mStr || '00';
  if (Number.isNaN(h)) return clean;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${period}`;
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return '00h 00m 00s';
  const totalSec = Math.floor(ms / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export const PrayerTimesWidget: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [schedule, setSchedule] = useState<PrayerSchedule | null>(() => readCachedPrayerSchedule());
  const [isUsingCache, setIsUsingCache] = useState<boolean>(() => Boolean(readCachedPrayerSchedule()));
  const [isLoading, setIsLoading] = useState<boolean>(() => !readCachedPrayerSchedule());
  const [nextPrayer, setNextPrayer] = useState<{
    name: string;
    arabic: string;
    time12: string;
    countdown: string;
  } | null>(null);

  const applyOfflineFallback = useCallback(() => {
    const saved = readCachedPrayerSchedule();
    if (saved) {
      setSchedule(saved);
    } else {
      setSchedule(OFFLINE_BASELINE_SCHEDULE);
    }
    setIsUsingCache(true);
    setIsLoading(false);
  }, []);

  const fetchByCoords = useCallback(
    async (lat: number, lng: number, label?: string) => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lng}&method=4`
        );
        if (!res.ok) throw new Error('Unable to reach prayer timing service');
        const json = await res.json();
        const data = json?.data;
        if (!data?.timings) throw new Error('Invalid prayer timings response');

        const t = data.timings;
        const hijri = data.date?.hijri;
        const hijriFormatted = hijri
          ? `${hijri.day} ${hijri.month?.en || ''} ${hijri.year} AH`
          : '';

        const tz = data.meta?.timezone ? data.meta.timezone.split('/').pop()?.replace(/_/g, ' ') : '';

        const freshSchedule: PrayerSchedule = {
          locationLabel: label || tz || `${lat.toFixed(2)}, ${lng.toFixed(2)}`,
          hijriDate: hijriFormatted,
          prayers: [
            { name: 'Fajr', arabic: 'الفجر', time24: t.Fajr },
            { name: 'Dhuhr', arabic: 'الظهر', time24: t.Dhuhr },
            { name: 'Asr', arabic: 'العصر', time24: t.Asr },
            { name: 'Maghrib', arabic: 'المغرب', time24: t.Maghrib },
            { name: 'Isha', arabic: 'العشاء', time24: t.Isha },
          ],
        };

        setSchedule(freshSchedule);
        setIsUsingCache(false);
        saveCachedPrayerSchedule(freshSchedule);
      } catch {
        applyOfflineFallback();
      } finally {
        setIsLoading(false);
      }
    },
    [applyOfflineFallback]
  );

  const fetchFallbackByCity = useCallback(async () => {
    setIsLoading(true);
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Kampala';
      const cityGuess = tz.split('/').pop()?.replace(/_/g, ' ') || 'Makkah';
      const res = await fetch(
        `https://api.aladhan.com/v1/timingsByAddress?address=${encodeURIComponent(cityGuess)}&method=4`
      );
      if (!res.ok) throw new Error('City lookup failed');
      const json = await res.json();
      const data = json?.data;
      if (!data?.timings) throw new Error('Missing timings');

      const t = data.timings;
      const hijri = data.date?.hijri;
      const hijriFormatted = hijri
        ? `${hijri.day} ${hijri.month?.en || ''} ${hijri.year} AH`
        : '';

      const freshSchedule: PrayerSchedule = {
        locationLabel: cityGuess,
        hijriDate: hijriFormatted,
        prayers: [
          { name: 'Fajr', arabic: 'الفجر', time24: t.Fajr },
          { name: 'Dhuhr', arabic: 'الظهر', time24: t.Dhuhr },
          { name: 'Asr', arabic: 'العصر', time24: t.Asr },
          { name: 'Maghrib', arabic: 'المغرب', time24: t.Maghrib },
          { name: 'Isha', arabic: 'العشاء', time24: t.Isha },
        ],
      };

      setSchedule(freshSchedule);
      setIsUsingCache(false);
      saveCachedPrayerSchedule(freshSchedule);
    } catch {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        applyOfflineFallback();
      } else {
        await fetchByCoords(21.4225, 39.8262, 'Makkah');
      }
    } finally {
      setIsLoading(false);
    }
  }, [fetchByCoords, applyOfflineFallback]);

  const requestUserLocation = useCallback(() => {
    sereneAudio.playClickSound();
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      applyOfflineFallback();
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      setIsLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchByCoords(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          fetchFallbackByCity();
        },
        { timeout: 6000 }
      );
    } else {
      fetchFallbackByCity();
    }
  }, [fetchByCoords, fetchFallbackByCity, applyOfflineFallback]);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      applyOfflineFallback();
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchByCoords(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          fetchFallbackByCity();
        },
        { timeout: 5000 }
      );
    } else {
      fetchFallbackByCity();
    }
  }, [fetchByCoords, fetchFallbackByCity, applyOfflineFallback, isOnline]);

  // Live countdown to the next upcoming prayer
  useEffect(() => {
    if (!schedule) return;

    const computeNext = () => {
      const now = new Date();
      let upcoming: { entry: PrayerEntry; target: Date } | null = null;

      for (const entry of schedule.prayers) {
        const target = parseTimeToTodayDate(entry.time24, 0);
        if (target.getTime() > now.getTime()) {
          upcoming = { entry, target };
          break;
        }
      }

      if (!upcoming && schedule.prayers.length > 0) {
        const first = schedule.prayers[0];
        upcoming = { entry: first, target: parseTimeToTodayDate(first.time24, 1) };
      }

      if (upcoming) {
        setNextPrayer({
          name: upcoming.entry.name,
          arabic: upcoming.entry.arabic,
          time12: format12Hour(upcoming.entry.time24),
          countdown: formatCountdown(upcoming.target.getTime() - now.getTime()),
        });
      }
    };

    computeNext();
    const timer = setInterval(computeNext, 1000);
    return () => clearInterval(timer);
  }, [schedule]);

  const bgImage = ISLAMIC_LANDMARKS[3]?.image || ISLAMIC_LANDMARKS[0].image;

  return (
    <section id="prayer-times" className="py-8 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#2d5a47] bg-[#0e2219] p-4 sm:p-8 shadow-md">
          {/* Luminous Mosque Backdrop */}
          <img
            src={bgImage}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-48"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#07140f]/86 via-[#0a1d15]/68 to-[#0b2118]/45" />

          <div className="relative z-10 space-y-5 sm:space-y-6">
            {/* Top Minimalist Summary Row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-[#85e3b3]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#dfb15b]" />
                    <span>{schedule?.locationLabel || 'Locating...'}</span>
                  </span>
                  {schedule?.hijriDate && (
                    <>
                      <span className="text-[#6a8779]" aria-hidden="true">·</span>
                      <span className="text-[#fce09b]">{schedule.hijriDate}</span>
                    </>
                  )}
                  {(isUsingCache || !isOnline) && (
                    <>
                      <span className="text-[#6a8779]" aria-hidden="true">·</span>
                      <span className="text-[#cbdcd3]">
                        {!isOnline ? 'Offline cached' : 'Saved offline'}
                      </span>
                    </>
                  )}
                </div>

                {isLoading && !schedule ? (
                  <div className="text-lg font-display font-semibold text-[#f5f8f6] pt-1">
                    Loading local prayer schedule...
                  </div>
                ) : nextPrayer ? (
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 pt-1">
                    <h2 className="font-display font-bold text-xl sm:text-3xl text-[#ffffff]">
                      Next Prayer: <span className="text-[#fce09b]">{nextPrayer.name}</span>{' '}
                      <span className="font-arabic text-lg sm:text-2xl text-[#85e3b3] font-normal">
                        {nextPrayer.arabic}
                      </span>
                    </h2>
                    <span className="font-mono text-base sm:text-xl font-bold text-[#ffffff]">
                      {nextPrayer.time12}
                    </span>
                  </div>
                ) : null}
              </div>

              {/* Countdown + Action Controls */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                {nextPrayer && (
                  <div className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#091812]/85 border border-[#dfb15b]/45 flex items-center gap-2 text-xs font-mono text-[#fce09b]">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>in {nextPrayer.countdown}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => sereneAudio.playPrayerChime()}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#163628]/90 hover:bg-[#1e4a37] border border-[#34d399]/40 text-xs font-medium text-[#85e3b3] flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Preview Adhan Chime"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Chime</span>
                </button>

                <button
                  type="button"
                  onClick={requestUserLocation}
                  disabled={isLoading}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#091812]/85 hover:bg-[#173327] border border-[#2d5a47] text-xs font-medium text-[#e1ece5] flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Update Location"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>Use GPS</span>
                </button>
              </div>
            </div>

            {/* Clean 5-Prayer Strip */}
            {schedule && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
                {schedule.prayers.map((prayer) => {
                  const isNext = nextPrayer?.name === prayer.name;
                  return (
                    <div
                      key={prayer.name}
                      className={`p-3 sm:p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-1 ${
                        isNext
                          ? 'bg-[#163829]/90 border-[#dfb15b]/75 shadow-sm'
                          : 'bg-[#091812]/72 border-[#244c3b]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-semibold ${
                            isNext ? 'text-[#fce09b]' : 'text-[#cbdcd3]'
                          }`}
                        >
                          {prayer.name}
                        </span>
                        <span className="font-arabic text-xs text-[#85e3b3]">{prayer.arabic}</span>
                      </div>
                      <div
                        className={`font-mono text-sm sm:text-base font-bold ${
                          isNext ? 'text-[#ffffff]' : 'text-[#e1ece5]'
                        }`}
                      >
                        {format12Hour(prayer.time24)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
