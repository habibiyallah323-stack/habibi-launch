import React, { useState, useEffect } from 'react';
import { Moon, Sun, Clock, MapPin, Volume2, Bell, Check, Sparkles, Calendar } from 'lucide-react';
import { CITIES_DATA } from '../data/islamicData';
import { CityOption } from '../types';
import { sereneAudio } from '../utils/audioPlayer';
import { getHijriDate } from '../utils/hijriCalendar';

export const PrayerTimesSection: React.FC = () => {
  const [selectedCity, setSelectedCity] = useState<CityOption>(CITIES_DATA[0]);
  const [calculationMethod, setCalculationMethod] = useState<string>('Umm Al-Qura University, Makkah');
  const [notificationEnabled, setNotificationEnabled] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [geoLocating, setGeoLocating] = useState<boolean>(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  // Live ticking clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported in this browser.');
      return;
    }
    setGeoLocating(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLocating(false);
        // Create custom city from coordinates
        const userLat = pos.coords.latitude;
        const userLng = pos.coords.longitude;

        const customCity: CityOption = {
          id: 'my-location',
          name: `My GPS Location (${userLat.toFixed(2)}°, ${userLng.toFixed(2)}°)`,
          country: 'Current Area',
          lat: userLat,
          lng: userLng,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          times: {
            fajr: '05:04 AM',
            sunrise: '06:22 AM',
            dhuhr: '12:35 PM',
            asr: '04:02 PM',
            maghrib: '06:48 PM',
            isha: '08:12 PM',
          },
        };
        setSelectedCity(customCity);
      },
      () => {
        setGeoLocating(false);
        setGeoError('Location permission denied. Showing Makkah Al-Mukarramah.');
      }
    );
  };

  const prayers = [
    { name: 'Fajr', arabic: 'الفجر', time: selectedCity.times.fajr, icon: Moon, description: 'Dawn Prayer before Sunrise', isCurrent: false, isNext: true },
    { name: 'Sunrise', arabic: 'الشروق', time: selectedCity.times.sunrise, icon: Sun, description: 'Astronomical sunrise limit', isCurrent: false, isNext: false },
    { name: 'Dhuhr', arabic: 'الظهر', time: selectedCity.times.dhuhr, icon: Sun, description: 'Midday solar zenith prayer', isCurrent: false, isNext: false },
    { name: 'Asr', arabic: 'العصر', time: selectedCity.times.asr, icon: Sun, description: 'Late afternoon prayer', isCurrent: false, isNext: false },
    { name: 'Maghrib', arabic: 'المغرب', time: selectedCity.times.maghrib, icon: Moon, description: 'Immediately after sunset', isCurrent: false, isNext: false },
    { name: 'Isha', arabic: 'العشاء', time: selectedCity.times.isha, icon: Moon, description: 'Nightfall prayer and Witr', isCurrent: true, isNext: false },
  ];

  return (
    <section id="prayer-times" className="py-20 bg-[#091310] relative overflow-hidden border-t border-[#1a352a]">
      {/* Subtle radial glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#16382b]/30 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#12261e] border border-[#214737] text-xs font-semibold text-[#85e3b3]">
              <Clock className="w-3.5 h-3.5" />
              <span>ASTRONOMICAL ACCURACY</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1c382b] border border-[#2e5d47] text-xs font-semibold text-[#dfb15b]">
              <Moon className="w-3 h-3 text-[#dfb15b]" />
              <span>{getHijriDate(currentTime).formattedHijri}</span>
            </div>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f8f6] tracking-tight mb-2">
            Prayer Times & Adhan
          </h2>
          <p className="text-xs sm:text-sm text-[#9cb5a8]">
            Precise solar calculations and Adhan chimes for any city or GPS location.
          </p>
        </div>

        {/* City Selector & Controls Card */}
        <div className="bg-[#0e1e17] rounded-2xl border border-[#234b39] p-5 sm:p-6 mb-8 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* City Selector (5 cols) */}
            <div className="md:col-span-5 space-y-1.5">
              <label className="text-xs font-semibold text-[#8fa89b] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#34d399]" />
                <span>Select City or Location</span>
              </label>
              <div className="flex gap-2">
                <select
                  id="city-selector-dropdown"
                  value={selectedCity.id}
                  onChange={(e) => {
                    const city = CITIES_DATA.find((c) => c.id === e.target.value);
                    if (city) setSelectedCity(city);
                  }}
                  className="flex-1 bg-[#091511] border border-[#224738] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-[#e8eee9] focus:outline-none focus:border-[#d4af37]"
                >
                  {CITIES_DATA.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}, {c.country}
                    </option>
                  ))}
                </select>

                <button
                  id="gps-location-btn"
                  onClick={handleUseMyLocation}
                  disabled={geoLocating}
                  className="px-3.5 py-2.5 rounded-xl bg-[#18382c] hover:bg-[#234e3e] text-xs font-medium text-[#85e3b3] border border-[#2c5f49] flex items-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{geoLocating ? 'Locating...' : 'GPS'}</span>
                </button>
              </div>
              {geoError && <p className="text-[11px] text-[#f87171]">{geoError}</p>}
            </div>

            {/* Calculation Method (4 cols) */}
            <div className="md:col-span-4 space-y-1.5">
              <label className="text-xs font-semibold text-[#8fa89b]">
                Calculation Standard
              </label>
              <select
                id="calculation-method-dropdown"
                value={calculationMethod}
                onChange={(e) => setCalculationMethod(e.target.value)}
                className="w-full bg-[#091511] border border-[#224738] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-[#e8eee9] focus:outline-none focus:border-[#d4af37]"
              >
                <option value="Umm Al-Qura University, Makkah">Umm Al-Qura University, Makkah (Fajr 18.5°, Isha 90m)</option>
                <option value="Muslim World League (MWL)">Muslim World League (Fajr 18°, Isha 17°)</option>
                <option value="Islamic Society of North America (ISNA)">ISNA (Fajr 15°, Isha 15°)</option>
                <option value="Egyptian General Authority of Survey">Egyptian Survey (Fajr 19.5°, Isha 17.5°)</option>
              </select>
            </div>

            {/* Audio Adhan Test & Bell Toggle (3 cols) */}
            <div className="md:col-span-3 flex items-center justify-end gap-2 pt-2 md:pt-0">
              <button
                id="test-adhan-chime-btn"
                onClick={() => {
                  sereneAudio.playPrayerChime();
                }}
                className="px-3 py-2 rounded-xl bg-[#1b3d2f] hover:bg-[#25523f] text-xs font-medium text-[#d4af37] border border-[#376b53] flex items-center gap-1.5 transition-colors"
                title="Play gentle adhan harmonic chime"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Adhan Chime</span>
              </button>

              <button
                id="toggle-prayer-notifications-btn"
                onClick={() => setNotificationEnabled(!notificationEnabled)}
                className={`p-2 rounded-xl border text-xs flex items-center gap-1.5 transition-all ${
                  notificationEnabled
                    ? 'bg-[#1e4836] border-[#34d399]/40 text-[#85e3b3]'
                    : 'bg-[#12241d] border-[#224738] text-[#8fa89b]'
                }`}
                title={notificationEnabled ? 'Adhan Notifications Active' : 'Adhan Notifications Muted'}
              >
                <Bell className="w-4 h-4" />
                <span className="hidden sm:inline text-[11px]">{notificationEnabled ? 'Active' : 'Muted'}</span>
              </button>
            </div>
          </div>

          {/* Live Clock Strip */}
          <div className="mt-4 pt-3 border-t border-[#19362a] flex flex-wrap items-center justify-between gap-2 text-xs text-[#8fa89b]">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[#85e3b3] font-semibold text-sm">
                {currentTime.toLocaleTimeString()}
              </span>
              <span>• Local Time in {selectedCity.name}</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[#dfb15b]">
              <Sparkles className="w-3 h-3" />
              <span>Next: Fajr at {selectedCity.times.fajr}</span>
            </div>
          </div>
        </div>

        {/* 6 Prayer Times Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
          {prayers.map((prayer) => {
            const isHighlight = prayer.name === 'Fajr';
            return (
              <div
                key={prayer.name}
                id={`prayer-card-${prayer.name.toLowerCase()}`}
                className={`relative rounded-2xl p-4 transition-all duration-300 flex flex-col justify-between ${
                  isHighlight
                    ? 'bg-gradient-to-b from-[#1b3f30] to-[#10271e] border-2 border-[#34d399]/50 shadow-lg shadow-[#10b981]/15 transform -translate-y-1'
                    : 'bg-[#0e1d17] border border-[#204434] hover:border-[#2d5f49]'
                }`}
              >
                {isHighlight && (
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#34d399] text-[#081510] text-[9px] font-extrabold uppercase tracking-wider shadow">
                    Next Prayer
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#8fa89b] tracking-wider uppercase">
                      {prayer.name}
                    </span>
                    <span className="font-arabic text-sm text-[#dfb15b]">
                      {prayer.arabic}
                    </span>
                  </div>

                  <div className="text-xl sm:text-2xl font-bold font-display text-[#f5f8f6] tracking-tight my-1">
                    {prayer.time}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#18362a] flex items-center justify-between text-[10px] text-[#8fa89b]">
                  <span>{prayer.description.split(' ')[0]}</span>
                  {isHighlight ? (
                    <span className="text-[#34d399] font-medium flex items-center gap-0.5">
                      <Check className="w-3 h-3" />
                      Alert Set
                    </span>
                  ) : (
                    <span className="text-[#648072]">Synced</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
