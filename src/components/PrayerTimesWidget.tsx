import React, { useState, useEffect, useCallback } from 'react';
import { MapPin, Clock, Volume2, RefreshCw } from 'lucide-react';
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

  return (
    <section id="prayer-times" className="relative z-20 -mt-10 sm:-mt-14 pb-10 sm:pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-sanctuary relative overflow-hidden rounded-3xl p-5 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.5)]">
          <div className="gold-hairline absolute top-0 inset-x-10" aria-hidden="true" />
          <div className="space-y-6">
          {/* Summary Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#c7d4cd]">
                <span className="inline-flex items-center gap-1.5 text-[#f8f4ea]">
                  <MapPin className="w-3.5 h-3.5 text-[#dfb15b]" />
                  <span>{schedule?.locationLabel || 'Locating...'}</span>
                </span>
                {schedule?.hijriDate && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#fce09b]">{schedule.hijriDate}</span>
                  </>
                )}
                {(isUsingCache || !isOnline) && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{!isOnline ? 'Offline' : 'Saved'}</span>
                  </>
                )}
              </div>

              {isLoading && !schedule ? (
                <div className="text-lg font-display font-semibold text-[#f8f4ea]">
                  Loading prayer times…
                </div>
              ) : nextPrayer ? (
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#f8f4ea]">
                    Next: <span className="gold-foil-text">{nextPrayer.name}</span>
                  </h2>
                  <span className="font-arabic text-xl text-[#85e3b3]">
                    {nextPrayer.arabic}
                  </span>
                  <span className="font-mono tabular-nums text-lg sm:text-xl font-semibold text-[#f8f4ea]">
                    {nextPrayer.time12}
                  </span>
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              {nextPrayer && (
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[#fce09b]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>in {nextPrayer.countdown}</span>
                </span>
              )}

              <button
                type="button"
                onClick={() => sereneAudio.playPrayerChime()}
                className="min-h-[40px] px-3 rounded-lg text-[#dfd9cc] hover:text-[#fce09b] hover:bg-[#103628] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Preview Adhan Chime"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#85e3b3]" />
                <span>Chime</span>
              </button>

              <button
                type="button"
                onClick={requestUserLocation}
                disabled={isLoading}
                className="min-h-[40px] px-3 rounded-lg text-[#dfd9cc] hover:text-[#f8f4ea] hover:bg-[#103628] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Update Location"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>GPS</span>
              </button>
            </div>
          </div>

          {/* Hairline-Divided 5-Prayer Strip */}
          {schedule && (
            <div className="grid grid-cols-2 sm:grid-cols-5 border-t border-[#dfb15b]/15 pt-5 gap-y-4 sm:gap-y-0 sm:divide-x sm:divide-[#dfb15b]/15">
              {schedule.prayers.map((prayer) => {
                const isNext = nextPrayer?.name === prayer.name;
                return (
                  <div
                    key={prayer.name}
                    className={`sm:px-4 first:sm:pl-0 last:sm:pr-0 space-y-1 ${
                      isNext ? 'text-[#fce09b]' : 'text-[#e5e0d4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={isNext ? 'font-semibold text-[#fce09b]' : 'text-[#b6c7be]'}>
                        {prayer.name}
                      </span>
                      <span className="font-arabic text-xs text-[#85e3b3]/90">
                        {prayer.arabic}
                      </span>
                    </div>
                    <div
                      className={`font-mono tabular-nums text-base sm:text-lg font-semibold ${
                        isNext ? 'text-[#f8f4ea]' : 'text-[#dfd9cc]'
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
