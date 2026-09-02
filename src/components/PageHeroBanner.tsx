import React, { useState } from 'react';
import { 
  Sparkles, 
  ChevronRight, 
  CheckCircle, 
  Zap, 
  Image as ImageIcon,
  Maximize2,
  X,
  MapPin,
  Palette
} from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';
import { ISLAMIC_LANDMARKS, IslamicLandmark } from '../navigation';
import { useTheme } from '../context/ThemeContext';

export interface PageHeroBannerProps {
  pageId: string;
  badge: string;
  badgeIcon?: React.ReactNode;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix?: string;
  subtitle: string;
  arabicTitle?: string;
  breadcrumb: string;
  backgroundImage?: string;
  backgroundCaption?: string;
  stats?: Array<{ label: string; value: string; color?: string }>;
  primaryAction?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
  floatingPills?: string[];
  mockupType?: 'laptop' | 'compass' | 'quran' | 'market' | 'calendar' | 'charity' | 'community' | 'video';
}

export const PageHeroBanner: React.FC<PageHeroBannerProps> = ({
  pageId,
  badge,
  badgeIcon,
  titlePrefix,
  titleHighlight,
  titleSuffix = '',
  subtitle,
  arabicTitle,
  breadcrumb,
  backgroundImage: initialBgImage,
  backgroundCaption: initialBgCaption,
  stats = [
    { label: 'Active Believers', value: '124K+', color: '#2563EB' },
    { label: 'Accuracy Rating', value: '99.9%', color: '#1E40AF' },
    { label: 'Global Cities', value: '250+', color: '#60A5FA' },
  ],
  primaryAction,
  secondaryAction,
  floatingPills = ['<//> REAL-TIME', 'PREMIUM EDITION', 'AL-MADINAH SANCTUARY'],
}) => {
  const { theme, transparency, setTransparency, setIsThemeModalOpen } = useTheme();

  // Custom user selection for background landmark
  const [activeLandmark, setActiveLandmark] = useState<IslamicLandmark | null>(null);
  
  // High visibility settings: 'vibrant' (90%), 'cinema' (100%), 'subtle' (70%)
  const [visibilityMode, setVisibilityMode] = useState<'vibrant' | 'cinema' | 'subtle'>('vibrant');
  
  // Fullscreen image preview modal
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  
  // Landmark selector bar toggle
  const [showGalleryBar, setShowGalleryBar] = useState(false);

  // Active image and caption resolution
  const currentImage = activeLandmark?.image || initialBgImage || ISLAMIC_LANDMARKS[0].image;
  const currentCaption = activeLandmark?.caption || initialBgCaption || ISLAMIC_LANDMARKS[0].caption;
  const currentLandmarkName = activeLandmark?.name || (initialBgCaption?.split('•')[0]?.trim() || 'Islamic Sanctuary');
  const currentLocation = activeLandmark?.location || (initialBgCaption?.split('•')[1]?.trim() || 'Sacred Heritage Site');

  const isLight = !theme.isDark;

  // Calculate container styles based on transparency and light/dark theme
  const getTransparencyStyles = () => {
    if (isLight) {
      switch (transparency) {
        case 'frameless':
          return {
            container: 'bg-transparent p-2 sm:p-4 rounded-3xl border border-transparent shadow-none',
            textShadow: 'drop-shadow-sm',
            pillBg: 'bg-white/90 backdrop-blur-md border border-[#0A2540]/15',
            statsBg: 'bg-white/90 backdrop-blur-md border border-[#0A2540]/15',
          };
        case 'crystal':
          return {
            container: 'bg-white/70 backdrop-blur-md border border-[#0A2540]/15 shadow-md p-5 sm:p-7 rounded-3xl',
            textShadow: 'drop-shadow-sm',
            pillBg: 'bg-white/80 backdrop-blur-md border border-[#0A2540]/15',
            statsBg: 'bg-white/80 backdrop-blur-md border border-[#0A2540]/15',
          };
        case 'frosted':
          return {
            container: 'bg-white/90 backdrop-blur-lg border border-[#0A2540]/20 shadow-lg p-5 sm:p-7 rounded-3xl',
            textShadow: 'drop-shadow-sm',
            pillBg: 'bg-white/90 backdrop-blur-md border border-[#0A2540]/15',
            statsBg: 'bg-white/90 backdrop-blur-md border border-[#0A2540]/15',
          };
        case 'sheer':
        default:
          return {
            container: 'bg-white/80 backdrop-blur-sm sm:backdrop-blur-md border border-[#0A2540]/15 shadow-md p-5 sm:p-7 rounded-3xl',
            textShadow: 'drop-shadow-sm',
            pillBg: 'bg-white/80 backdrop-blur-md border border-[#0A2540]/15',
            statsBg: 'bg-white/80 backdrop-blur-md border border-[#0A2540]/15',
          };
      }
    } else {
      switch (transparency) {
        case 'frameless':
          return {
            container: 'bg-transparent p-2 sm:p-4 rounded-3xl border border-transparent shadow-none',
            textShadow: 'drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)]',
            pillBg: 'bg-black/40 backdrop-blur-md border border-white/20',
            statsBg: 'bg-black/40 backdrop-blur-md border border-white/15',
          };
        case 'crystal':
          return {
            container: 'bg-black/25 backdrop-blur-md border border-white/20 hover:border-[#2563EB]/40 shadow-[0_8px_32px_rgba(0,0,0,0.35)] p-5 sm:p-7 rounded-3xl',
            textShadow: 'drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]',
            pillBg: 'bg-black/35 backdrop-blur-md border border-white/20',
            statsBg: 'bg-black/35 backdrop-blur-md border border-white/15',
          };
        case 'frosted':
          return {
            container: 'bg-black/40 backdrop-blur-lg border border-white/25 hover:border-[#2563EB]/50 shadow-[0_8px_32px_rgba(0,0,0,0.5)] p-5 sm:p-7 rounded-3xl',
            textShadow: 'drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]',
            pillBg: 'bg-black/45 backdrop-blur-md border border-white/20',
            statsBg: 'bg-black/45 backdrop-blur-md border border-white/15',
          };
        case 'sheer':
        default:
          return {
            container: 'bg-black/15 backdrop-blur-sm sm:backdrop-blur-md border border-white/15 hover:border-[#2563EB]/40 shadow-[0_8px_32px_rgba(0,0,0,0.25)] p-5 sm:p-7 rounded-3xl',
            textShadow: 'drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]',
            pillBg: 'bg-black/30 backdrop-blur-md border border-white/20',
            statsBg: 'bg-black/30 backdrop-blur-md border border-white/15',
          };
      }
    }
  };

  const getImageOverlayConfig = () => {
    switch (visibilityMode) {
      case 'cinema':
        return {
          imgOpacity: 'opacity-100',
          imgFilter: 'contrast-105 brightness-105',
          gradientMask: isLight
            ? 'bg-gradient-to-t from-[#F5EFEB]/90 via-[#F5EFEB]/40 to-transparent'
            : 'bg-gradient-to-t from-black/80 via-transparent to-black/30',
        };
      case 'subtle':
        return {
          imgOpacity: isLight ? 'opacity-40' : 'opacity-70',
          imgFilter: 'brightness-95',
          gradientMask: isLight
            ? 'bg-gradient-to-r from-[#F5EFEB]/95 via-[#F5EFEB]/70 to-[#F5EFEB]/40'
            : 'bg-gradient-to-r from-black/70 via-black/40 to-black/20',
        };
      case 'vibrant':
      default:
        return {
          imgOpacity: isLight ? 'opacity-60 sm:opacity-75' : 'opacity-90 sm:opacity-95',
          imgFilter: 'contrast-105 brightness-100',
          gradientMask: isLight
            ? 'bg-gradient-to-r from-[#F5EFEB]/90 via-[#F5EFEB]/50 to-[#F5EFEB]/20'
            : 'bg-gradient-to-r from-black/65 via-black/30 to-black/10',
        };
    }
  };

  const transStyles = getTransparencyStyles();
  const imageConfig = getImageOverlayConfig();

  return (
    <div 
      className={`relative overflow-hidden pt-24 pb-14 sm:pt-28 sm:pb-20 border-b transition-colors duration-500 group ${
        isLight ? 'bg-[#F5EFEB] text-[#0A2540]' : 'text-[#f5f8f6]'
      }`}
      style={{
        borderColor: theme.palette.borderSubtle,
      }}
    >
      
      {/* 1. Islamic Background Image Layer */}
      {currentImage && (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src={currentImage}
            alt={currentCaption}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover object-center transform transition-all duration-700 ${imageConfig.imgOpacity} ${imageConfig.imgFilter} group-hover:scale-105`}
          />

          <div className={`absolute inset-0 ${imageConfig.gradientMask} transition-all duration-500`} />
          <div className={`absolute inset-x-0 bottom-0 h-36 ${isLight ? 'bg-gradient-to-t from-[#F5EFEB] via-[#F5EFEB]/60 to-transparent' : 'bg-gradient-to-t from-black/85 via-black/40 to-transparent'}`} />
          <div className={`absolute inset-x-0 top-0 h-24 ${isLight ? 'bg-gradient-to-b from-[#F5EFEB]/80 to-transparent' : 'bg-gradient-to-b from-black/60 to-transparent'}`} />
        </div>
      )}

      {/* 2. Cyber Dot Matrix & Geometric Subtle Grid */}
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#2563EB_1px,transparent_1px)] [background-size:32px_32px] z-1" />

      {/* 3. Ambient Glow Orbs in Royal Blue */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl pointer-events-none z-1 bg-[#2563EB]/15" />
      <div className="absolute -bottom-20 right-10 w-96 h-96 rounded-full blur-3xl pointer-events-none z-1 bg-[#1E40AF]/15" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
        
        {/* Top Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          {/* Breadcrumb Navigation */}
          <div className={`flex items-center gap-2 text-xs font-mono px-3.5 py-1.5 rounded-full border backdrop-blur-md shadow-sm ${
            isLight ? 'bg-white/90 text-[#0A2540] border-[#0A2540]/15' : 'bg-black/40 text-[#e2ede7] border-white/15'
          }`}>
            <span className="font-bold text-[#2563EB]">
              MUSLIM HABIBI
            </span>
            <ChevronRight className="w-3.5 h-3.5 opacity-40" />
            <span className="font-semibold text-[#1E40AF]">
              {breadcrumb}
            </span>
          </div>

          {/* Quick Glass & Landmark Controls */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Quick Transparency Switcher Pill */}
            <div className={`flex items-center border p-0.5 rounded-full backdrop-blur-md shadow-md ${
              isLight ? 'bg-white/90 border-[#0A2540]/15' : 'bg-black/45 border-white/20'
            }`}>
              <span className={`px-2 text-[10px] font-mono hidden sm:inline ${isLight ? 'text-[#475569]' : 'text-white/70'}`}>
                Glass:
              </span>
              {(['sheer', 'crystal', 'frameless'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => {
                    sereneAudio.playClickSound();
                    setTransparency(mode);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-medium transition-all cursor-pointer ${
                    transparency === mode
                      ? 'bg-[#0A2540] text-white font-bold shadow-md'
                      : isLight ? 'text-[#475569] hover:text-[#0A2540]' : 'text-white/80 hover:text-white'
                  }`}
                  title={`${mode} transparency`}
                >
                  {mode === 'frameless' ? 'Pure' : mode.charAt(0).toUpperCase() + mode.slice(1)}
                </button>
              ))}
            </div>

            {/* Theme Studio Quick Launcher */}
            <button
              onClick={() => {
                sereneAudio.playClickSound();
                setIsThemeModalOpen(true);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono border backdrop-blur-md transition-all cursor-pointer shadow-sm ${
                isLight ? 'bg-white text-[#0A2540] border-[#0A2540]/20 hover:bg-[#F5EFEB]' : 'bg-black/45 text-white border-white/20 hover:bg-black/60'
              }`}
              title="Open Theme Studio"
            >
              <Palette className="w-3.5 h-3.5 text-[#2563EB]" />
              <span className="hidden sm:inline">{theme.shortName}</span>
            </button>

            {/* Landmark Quick Switcher Button */}
            <button
              onClick={() => {
                sereneAudio.playClickSound();
                setShowGalleryBar(!showGalleryBar);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono border transition-all cursor-pointer backdrop-blur-md ${
                showGalleryBar
                  ? 'bg-[#0A2540] text-white border-[#0A2540] font-bold shadow-lg'
                  : isLight
                  ? 'bg-white text-[#0A2540] border-[#0A2540]/20 hover:bg-[#F5EFEB]'
                  : 'bg-black/45 text-white border-white/20 hover:bg-black/60'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>7 Landmarks</span>
              <ChevronRight className={`w-3 h-3 transition-transform ${showGalleryBar ? 'rotate-90' : ''}`} />
            </button>

            {/* Fullscreen Preview Zoom Button */}
            <button
              onClick={() => {
                sereneAudio.playClickSound();
                setIsPreviewModalOpen(true);
              }}
              title="Expand & Inspect Image"
              className={`p-1.5 rounded-full border backdrop-blur-md transition-all cursor-pointer ${
                isLight ? 'bg-white text-[#0A2540] border-[#0A2540]/20 hover:bg-[#F5EFEB]' : 'bg-black/45 text-white border-white/20 hover:bg-black/60'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#2563EB]" />
            </button>
          </div>
        </div>

        {/* Floating Landmark Quick Selection Bar */}
        {showGalleryBar && (
          <div className={`p-3 sm:p-4 rounded-2xl border-2 border-[#2563EB] backdrop-blur-xl shadow-2xl space-y-2 animate-fadeIn ${
            isLight ? 'bg-white/95' : 'bg-black/85'
          }`}>
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#2563EB] font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Select Any Landmark for this Hero Banner:
              </span>
              <button
                onClick={() => setShowGalleryBar(false)}
                className={`text-xs cursor-pointer ${isLight ? 'text-[#475569] hover:text-[#0A2540]' : 'text-white/70 hover:text-white'}`}
              >
                ✕ Close
              </button>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {ISLAMIC_LANDMARKS.map((lm) => {
                const isSelected = (activeLandmark?.id === lm.id) || (!activeLandmark && initialBgImage === lm.image);

                return (
                  <button
                    key={lm.id}
                    onClick={() => {
                      sereneAudio.playClickSound();
                      setActiveLandmark(lm);
                    }}
                    className={`group/item relative rounded-xl overflow-hidden border text-left p-1.5 transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#2563EB]/10 ring-2 ring-[#2563EB]/60 shadow-lg'
                        : isLight
                        ? 'border-[#0A2540]/15 bg-[#F5EFEB] hover:border-[#2563EB]/60'
                        : 'border-white/15 bg-black/50 hover:border-[#2563EB]/60'
                    }`}
                  >
                    <div className="h-16 w-full rounded-lg overflow-hidden relative">
                      <img
                        src={lm.image}
                        alt={lm.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-500"
                      />
                      {isSelected && (
                        <div className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-[#2563EB] flex items-center justify-center text-white">
                          <CheckCircle className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <div className="pt-1.5 space-y-0.5">
                      <div className={`text-[10px] font-bold truncate group-hover/item:text-[#2563EB] ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
                        {lm.name.split('(')[0].trim()}
                      </div>
                      <div className={`text-[9px] font-mono truncate ${isLight ? 'text-[#64748B]' : 'text-white/70'}`}>
                        {lm.location.split('•')[0].trim()}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2-Column Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          
          {/* Left Column: Blue & Cream Glass Section */}
          <div className={`lg:col-span-7 space-y-5 text-left ${transStyles.container} transition-all duration-500`}>
            
            {/* Category Pill Tag & Landmark Location Badge */}
            <div className="flex flex-wrap items-center gap-2">
              <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full ${transStyles.pillBg} text-xs font-mono font-bold shadow-sm ${
                isLight ? 'text-[#0A2540]' : 'text-white'
              }`}>
                {badgeIcon || <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />}
                <span>{badge}</span>
              </div>

              {/* Active Landmark Location Tag */}
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono backdrop-blur-md ${
                isLight
                  ? 'bg-white border border-[#2563EB]/40 text-[#1E40AF]'
                  : 'bg-[#2563EB]/20 border border-[#2563EB]/50 text-[#93C5FD]'
              }`}>
                <MapPin className="w-3 h-3 text-[#2563EB]" />
                <span className="truncate max-w-[240px] font-semibold">{currentLandmarkName}</span>
              </div>
            </div>

            {/* Arabic Sacred Calligraphy Banner */}
            {arabicTitle && (
              <div className="font-arabic text-2xl sm:text-3xl lg:text-4xl text-[#2563EB] tracking-wide font-bold">
                {arabicTitle}
              </div>
            )}

            {/* High-Contrast Dynamic Title */}
            <h1 className={`font-display font-extrabold text-3xl sm:text-5xl lg:text-5xl tracking-tight leading-[1.15] ${
              isLight ? 'text-[#0A2540]' : 'text-white'
            }`}>
              <span>{titlePrefix} </span>
              <span className="text-[#2563EB]">
                {titleHighlight}
              </span>
              {titleSuffix && <span> {titleSuffix}</span>}
            </h1>

            {/* Subtitle Description */}
            <p className={`text-sm sm:text-base leading-relaxed max-w-2xl font-medium ${
              isLight ? 'text-[#475569]' : 'text-[#e5f0ea]'
            }`}>
              {subtitle}
            </p>

            {/* Background Image Landmark Details Strip */}
            <div className={`flex flex-wrap items-center gap-2 text-[11px] font-mono ${transStyles.pillBg} px-3 py-1.5 rounded-xl`}>
              <ImageIcon className="w-3.5 h-3.5 text-[#2563EB]" />
              <span className={`font-bold ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>{currentLandmarkName}:</span>
              <span className={`truncate ${isLight ? 'text-[#475569]' : 'text-white/90'}`}>{currentCaption}</span>
            </div>

            {/* Key Metrics Stats Bar */}
            <div className="grid grid-cols-3 gap-3 pt-1 max-w-lg">
              {stats.map((s, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-2xl ${transStyles.statsBg} shadow-md`}
                >
                  <div
                    className="font-display font-extrabold text-lg sm:text-2xl drop-shadow-md text-[#2563EB]"
                  >
                    {s.value}
                  </div>
                  <div className={`text-[10px] sm:text-xs font-semibold uppercase tracking-wider truncate ${
                    isLight ? 'text-[#64748B]' : 'text-[#d1e5db]'
                  }`}>
                    {s.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {primaryAction && (
                <button
                  onClick={() => {
                    sereneAudio.playClickSound();
                    primaryAction.onClick();
                  }}
                  className="px-6 py-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-[#0A2540] via-[#1E40AF] to-[#2563EB] hover:from-[#133758] hover:to-[#3B82F6] shadow-lg shadow-[#0A2540]/20 flex items-center gap-2 transition-all transform active:scale-95 cursor-pointer"
                >
                  {primaryAction.icon || <Zap className="w-4 h-4 text-[#93C5FD]" />}
                  <span>{primaryAction.label}</span>
                </button>
              )}

              {secondaryAction && (
                <button
                  onClick={() => {
                    sereneAudio.playClickSound();
                    secondaryAction.onClick();
                  }}
                  className={`px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm border backdrop-blur-md flex items-center gap-2 transition-all cursor-pointer shadow-md ${
                    isLight
                      ? 'bg-white text-[#0A2540] border-[#0A2540]/15 hover:bg-[#F5EFEB]'
                      : 'bg-black/45 text-white border-white/25 hover:bg-black/60'
                  }`}
                >
                  {secondaryAction.icon || <Sparkles className="w-4 h-4 text-[#2563EB]" />}
                  <span>{secondaryAction.label}</span>
                </button>
              )}
            </div>

            {/* Floating Code Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] font-mono">
              {floatingPills.map((pill, i) => (
                <span
                  key={i}
                  className={`px-2.5 py-1 rounded-md border backdrop-blur-sm shadow-sm ${
                    isLight
                      ? 'bg-white text-[#1E40AF] border-[#0A2540]/15'
                      : 'bg-black/40 text-[#93C5FD] border-white/15'
                  }`}
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>

          {/* Right Column: 3D Isometric UI Mockup */}
          <div className="lg:col-span-5 relative flex items-center justify-center pt-4 lg:pt-0">
            <div className="relative w-full max-w-[440px] aspect-[4/3] flex items-center justify-center">
              
              {/* Ambient Reflection */}
              <div className="absolute inset-x-4 bottom-0 h-32 rounded-[40px] blur-2xl transform -rotate-6 scale-95 pointer-events-none bg-gradient-to-t from-[#2563EB]/20 to-transparent" />

              {/* Layer 1: Background Tech Card */}
              <div className={`absolute -top-3 -right-3 sm:-right-4 w-[85%] h-[80%] rounded-2xl border shadow-2xl transform rotate-[6deg] translate-y-3 opacity-80 backdrop-blur-md p-4 flex flex-col justify-between ${
                isLight ? 'bg-white/90 border-[#0A2540]/15' : 'bg-black/50 border-white/20'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                  <span className={`text-[10px] font-mono font-bold ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
                    ISLAMIC DEEN CORE
                  </span>
                </div>
                
                {/* Mini Thumbnail */}
                <div className="h-14 w-full rounded-lg overflow-hidden relative border border-[#0A2540]/15">
                  <img
                    src={currentImage}
                    alt={currentCaption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/20" />
                  <div className="absolute bottom-1 left-2 text-[9px] font-mono text-white font-bold truncate drop-shadow-md">
                    {currentLandmarkName}
                  </div>
                </div>

                <div className="flex gap-2">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono border ${
                    isLight ? 'bg-white text-[#1E40AF] border-[#0A2540]/15' : 'bg-black/60 text-[#93C5FD] border-white/10'
                  }`}>
                    AUTHENTIC • 100%
                  </span>
                </div>
              </div>

              {/* Layer 2: Main Foreground Angled Display Canvas */}
              <div className={`relative z-20 w-[92%] rounded-2xl border-2 shadow-2xl p-4 sm:p-5 transform -rotate-[3deg] transition-transform hover:rotate-0 duration-500 overflow-hidden backdrop-blur-xl ${
                isLight ? 'bg-white/95 border-[#2563EB]' : 'bg-black/70 border-[#2563EB]'
              }`}>
                
                {/* Header Bar */}
                <div className="flex items-center justify-between pb-3 border-b border-[#0A2540]/15">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#0A2540]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#1E40AF]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                  </div>
                  <div className="px-2.5 py-0.5 rounded-full bg-[#F5EFEB] text-[9px] font-mono text-[#0A2540] border border-[#0A2540]/15 font-bold">
                    hub.muslimhabibi.app
                  </div>
                  <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                </div>

                {/* Internal UI */}
                <div className="pt-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className={`text-[10px] font-mono uppercase ${isLight ? 'text-[#64748B]' : 'text-white/70'}`}>
                        Sanctuary Feature
                      </div>
                      <div className={`font-display font-bold text-sm ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
                        {badge}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#2563EB]/10 border border-[#2563EB]/30 text-[#1D4ED8]">
                      LIVE
                    </span>
                  </div>

                  {/* Multi-tier Floating UI Elements */}
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className={`p-2 rounded-xl border space-y-0.5 ${isLight ? 'bg-[#F5EFEB] border-[#0A2540]/15' : 'bg-black/45 border-white/15'}`}>
                      <div className={`text-[9px] font-mono ${isLight ? 'text-[#64748B]' : 'text-white/70'}`}>SANCTUARY</div>
                      <div className="font-bold text-[#1E40AF] truncate text-xs">
                        {currentLandmarkName.split('(')[0]}
                      </div>
                    </div>
                    <div className={`p-2 rounded-xl border space-y-0.5 ${isLight ? 'bg-[#F5EFEB] border-[#0A2540]/15' : 'bg-black/45 border-white/15'}`}>
                      <div className={`text-[9px] font-mono ${isLight ? 'text-[#64748B]' : 'text-white/70'}`}>LATENCY</div>
                      <div className="font-bold text-[#2563EB] text-xs">12ms Global</div>
                    </div>
                  </div>

                  {/* Waveform Visualizer in Royal Blue */}
                  <div className={`h-10 w-full rounded-xl border p-2 flex items-end justify-between gap-1 overflow-hidden ${
                    isLight ? 'bg-[#F5EFEB] border-[#0A2540]/15' : 'bg-black/50 border-white/15'
                  }`}>
                    {[40, 65, 30, 85, 95, 55, 75, 90, 60, 100, 70, 85].map((h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t bg-gradient-to-t from-[#0A2540] to-[#2563EB] opacity-90 transition-all duration-300"
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Floating Pill 1: Theme & Glass */}
              <div 
                onClick={() => {
                  sereneAudio.playClickSound();
                  setIsThemeModalOpen(true);
                }}
                className="absolute -bottom-3 -left-3 sm:-left-5 z-30 px-3.5 py-1.5 rounded-full text-white font-mono font-bold text-[10px] tracking-wider uppercase shadow-xl bg-[#0A2540] border border-[#2563EB]/50 hover:scale-105 transition-transform cursor-pointer"
              >
                ✦ THEME & GLASS
              </div>

              {/* Floating Pill 2 */}
              <div className={`absolute -top-3 left-4 z-30 px-3 py-1 rounded-xl font-mono font-bold text-[10px] shadow-lg border flex items-center gap-1.5 backdrop-blur-md ${
                isLight ? 'bg-white text-[#0A2540] border-[#0A2540]/15' : 'bg-black/70 text-white border-white/20'
              }`}>
                <span className="text-[#2563EB] font-extrabold">&lt;//&gt;</span>
                <span>DEEN CORE</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Landmark Image Modal */}
      {isPreviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-fadeIn">
          <div className="relative w-full max-w-5xl rounded-3xl bg-white border-2 border-[#2563EB] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-4 sm:p-6 bg-[#F5EFEB] border-b border-[#0A2540]/15 flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#2563EB]" />
                  <h3 className="font-display font-bold text-lg sm:text-xl text-[#0A2540]">
                    {currentLandmarkName}
                  </h3>
                </div>
                <div className="text-xs font-mono text-[#1E40AF]">
                  {currentLocation}
                </div>
              </div>

              <button
                onClick={() => setIsPreviewModalOpen(false)}
                className="p-2 rounded-xl bg-white text-[#0A2540] hover:bg-[#EAE2D5] transition-colors cursor-pointer border border-[#0A2540]/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* High-Resolution Full Image Body */}
            <div className="relative flex-grow overflow-hidden flex items-center justify-center bg-black min-h-[360px] sm:min-h-[500px]">
              <img
                src={currentImage}
                alt={currentCaption}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>

            {/* Modal Footer Description */}
            <div className="p-4 sm:p-6 bg-[#F5EFEB] border-t border-[#0A2540]/15 space-y-3">
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {currentCaption}
              </p>
              
              {/* Quick Switch to Other Landmarks in Modal */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <span className="text-[11px] font-mono text-[#64748B] flex-shrink-0">
                  Switch Landmark:
                </span>
                {ISLAMIC_LANDMARKS.map((lm) => (
                  <button
                    key={lm.id}
                    onClick={() => {
                      sereneAudio.playClickSound();
                      setActiveLandmark(lm);
                    }}
                    className={`flex-shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-all cursor-pointer ${
                      (activeLandmark?.id === lm.id) || (!activeLandmark && initialBgImage === lm.image)
                        ? 'bg-[#0A2540] text-white font-bold border-[#0A2540]'
                        : 'bg-white text-[#0A2540] border-[#0A2540]/15 hover:bg-[#EAE2D5]'
                    }`}
                  >
                    {lm.name.split('(')[0].trim()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
