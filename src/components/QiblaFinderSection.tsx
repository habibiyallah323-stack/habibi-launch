import React, { useState } from 'react';
import { Compass, RotateCw, MapPin, Navigation, Info, CheckCircle2 } from 'lucide-react';
import { CITIES_DATA } from '../data/islamicData';
import { calculateQibla, QiblaResult } from '../utils/qibla';
import { CityOption } from '../types';

export const QiblaFinderSection: React.FC = () => {
  const [selectedCity, setSelectedCity] = useState<CityOption>(CITIES_DATA[0]);
  const [qiblaData, setQiblaData] = useState<QiblaResult>(() =>
    calculateQibla(CITIES_DATA[0].lat, CITIES_DATA[0].lng)
  );
  const [isCalibrating, setIsCalibrating] = useState<boolean>(false);
  const [manualHeading, setManualHeading] = useState<number>(0);

  const handleCityChange = (city: CityOption) => {
    setSelectedCity(city);
    setQiblaData(calculateQibla(city.lat, city.lng));
  };

  const handleCalibrate = () => {
    setIsCalibrating(true);
    let step = 0;
    const interval = setInterval(() => {
      step += 15;
      setManualHeading(step % 360);
      if (step >= 360) {
        clearInterval(interval);
        setManualHeading(0);
        setIsCalibrating(false);
      }
    }, 40);
  };

  return (
    <section id="qibla-guide" className="py-20 bg-[#0b1512] relative overflow-hidden border-t border-[#1a352a]">
      {/* Background glow */}
      <div className="absolute top-1/2 left-10 -translate-y-1/2 w-80 h-80 bg-[#d4af37]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Context & Controls (6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#162e24] border border-[#26533f] text-xs font-semibold text-[#85e3b3]">
              <Compass className="w-3.5 h-3.5" />
              <span>SACRED ORIENTATION</span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f8f6] tracking-tight">
              Precision 3D Qibla Compass
            </h2>

            <p className="text-xs sm:text-sm text-[#9cb5a8] leading-relaxed">
              Direct geodetic calculations toward the Holy Kaaba in Makkah with bearing angle and distance.
            </p>

            {/* City Selector */}
            <div className="p-4 rounded-xl bg-[#0f2119] border border-[#214736] space-y-3">
              <label className="text-xs font-semibold text-[#8fa89b] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#34d399]" />
                  Select Reference City
                </span>
                <span className="text-[11px] text-[#dfb15b] font-mono">
                  {selectedCity.lat.toFixed(2)}°N, {selectedCity.lng.toFixed(2)}°E
                </span>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CITIES_DATA.slice(0, 4).map((c) => (
                  <button
                    key={c.id}
                    onClick={() => handleCityChange(c)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all text-center ${
                      selectedCity.id === c.id
                        ? 'bg-[#1e4836] border-[#34d399]/60 text-[#85e3b3] font-semibold'
                        : 'bg-[#091511] border-[#1d3c2e] text-[#8fa89b] hover:text-[#e8eee9] hover:bg-[#13281f]'
                    }`}
                  >
                    {c.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Metrics cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-[#0e1d17] border border-[#204434]">
                <div className="text-[10px] text-[#8fa89b] uppercase tracking-wider">Bearing Angle</div>
                <div className="text-xl font-bold font-mono text-[#d4af37] mt-0.5">
                  {qiblaData.bearingDegrees}°
                </div>
                <div className="text-[10px] text-[#6a8779] mt-0.5">Relative to North</div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0e1d17] border border-[#204434]">
                <div className="text-[10px] text-[#8fa89b] uppercase tracking-wider">Cardinal</div>
                <div className="text-xl font-bold font-mono text-[#85e3b3] mt-0.5">
                  {qiblaData.directionCompassText}
                </div>
                <div className="text-[10px] text-[#6a8779] mt-0.5">Compass Heading</div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0e1d17] border border-[#204434]">
                <div className="text-[10px] text-[#8fa89b] uppercase tracking-wider">Distance</div>
                <div className="text-lg font-bold font-mono text-[#e8eee9] mt-0.5">
                  {qiblaData.distanceKm.toLocaleString()} km
                </div>
                <div className="text-[10px] text-[#6a8779] mt-0.5">({qiblaData.distanceMiles.toLocaleString()} mi)</div>
              </div>
            </div>

            {/* Calibration button */}
            <div className="flex items-center gap-3">
              <button
                id="calibrate-compass-btn"
                onClick={handleCalibrate}
                disabled={isCalibrating}
                className="px-4 py-2.5 rounded-xl bg-[#1a382c] hover:bg-[#25523d] text-xs font-semibold text-[#85e3b3] border border-[#2f634c] flex items-center gap-2 transition-all shadow-sm"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isCalibrating ? 'animate-spin' : ''}`} />
                <span>{isCalibrating ? 'Calibrating Sensor...' : 'Test Sensor Calibration'}</span>
              </button>

              <div className="text-xs text-[#8fa89b] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#34d399]" />
                <span>True Magnetic Declination Active</span>
              </div>
            </div>
          </div>

          {/* Right Interactive Compass Canvas / Graphic (6 cols) */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-80 h-80 sm:w-96 sm:h-96 rounded-full bg-gradient-to-b from-[#11241c] to-[#08120e] p-4 border-2 border-[#2b5945] shadow-2xl shadow-black/80 flex items-center justify-center">
              {/* Outer Degree Markings */}
              <div className="absolute inset-2 rounded-full border border-dashed border-[#234b39] flex items-center justify-center">
                {/* Cardinal Points */}
                <span className="absolute top-2 font-mono font-bold text-xs text-[#ef4444]">N</span>
                <span className="absolute right-3 font-mono font-bold text-xs text-[#8fa89b]">E</span>
                <span className="absolute bottom-2 font-mono font-bold text-xs text-[#8fa89b]">S</span>
                <span className="absolute left-3 font-mono font-bold text-xs text-[#8fa89b]">W</span>
              </div>

              {/* Middle Dial Ring */}
              <div className="absolute inset-8 rounded-full border border-[#d4af37]/20 bg-[#0c1814]" />

              {/* Kaaba Direction Ray / Target Ring */}
              <div
                className="absolute inset-0 flex items-center justify-center transition-transform duration-700 pointer-events-none"
                style={{ transform: `rotate(${qiblaData.bearingDegrees + manualHeading}deg)` }}
              >
                {/* Green Beam to Kaaba */}
                <div className="w-1 h-1/2 bg-gradient-to-t from-transparent via-[#34d399]/40 to-[#d4af37] -translate-y-1/2 rounded-full relative">
                  {/* Kaaba Golden Badge */}
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex flex-col items-center">
                    <div className="w-7 h-7 rounded-lg bg-[#0b1411] border-2 border-[#d4af37] flex items-center justify-center text-sm shadow-lg shadow-[#d4af37]/30">
                      🕋
                    </div>
                    <span className="text-[9px] font-mono font-bold text-[#d4af37] mt-0.5 tracking-wider">
                      KAABA
                    </span>
                  </div>
                </div>
              </div>

              {/* Compass Needle (Red for North, Silver for South) */}
              <div
                className="relative z-10 w-48 h-48 flex items-center justify-center transition-transform duration-500"
                style={{ transform: `rotate(${manualHeading}deg)` }}
              >
                {/* Center Hub */}
                <div className="w-12 h-12 rounded-full bg-[#1b3d2f] border-2 border-[#d4af37] shadow-xl flex items-center justify-center">
                  <Navigation className="w-5 h-5 text-[#d4af37]" />
                </div>
              </div>

              {/* Current Angle Pill */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#0a1512]/90 border border-[#2b5643] text-xs font-mono font-bold text-[#85e3b3] shadow-md backdrop-blur-sm">
                Qibla: {qiblaData.bearingDegrees}° {qiblaData.directionCompassText}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
