import React, { useState } from 'react';
import { ShoppingBag, Star, ShieldCheck, Tag, Heart, Check, ArrowRight, Sparkles, Mail, MessageSquare } from 'lucide-react';
import { SOUQ_PRODUCTS } from '../data/islamicData';
import { SouqProduct, VipPass } from '../types';
import { sereneAudio } from '../utils/audioPlayer';
import { OFFICIAL_INQUIRIES_EMAIL } from '../lib/firebase';

interface MarketplaceSectionProps {
  vipPass: VipPass | null;
  onOpenVipModal: () => void;
  onOpenInquiryModal?: (category?: string) => void;
}

export const MarketplaceSection: React.FC<MarketplaceSectionProps> = ({
  vipPass,
  onOpenVipModal,
  onOpenInquiryModal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProduct, setActiveProduct] = useState<SouqProduct | null>(null);
  const [cartNotification, setCartNotification] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);

  const categories = ['All', 'Attar & Fragrance', 'Prayer Essentials', 'Books & Journals', 'Islamic Art', 'Modest Lifestyle'];

  const filteredProducts = selectedCategory === 'All'
    ? SOUQ_PRODUCTS
    : SOUQ_PRODUCTS.filter((p) => p.category === selectedCategory);

  const toggleWishlist = (id: string) => {
    sereneAudio.playClickSound();
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddToCart = (product: SouqProduct) => {
    sereneAudio.playClickSound();
    setCartNotification(`Added "${product.title}" to your Souq bag.`);
    setTimeout(() => setCartNotification(null), 3000);
  };

  return (
    <section id="halal-souq" className="py-20 bg-[#091310] relative overflow-hidden border-t border-[#1a352a]">
      {/* Background radial glow */}
      <div className="absolute top-1/3 right-10 w-96 h-96 bg-[#d4af37]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#162f22] border border-[#27533f] text-xs font-semibold text-[#85e3b3] mb-3">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>HALAL SOUQ</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f8f6] tracking-tight mb-2">
            Artisan Islamic Marketplace
          </h2>
          <p className="text-xs sm:text-sm text-[#9cb5a8]">
            Ethical, artisanal prayer mats, natural attar scents, and inspiring Islamic literature.
          </p>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#2d5f49] text-[#e8f7ee] font-semibold border border-[#34d399]/40 shadow-sm'
                    : 'bg-[#0e1d17] text-[#8fa89b] hover:text-[#e8eee9] border border-[#1e3b2f]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Cart Notification banner */}
        {cartNotification && (
          <div className="max-w-md mx-auto mb-6 p-3 rounded-xl bg-[#183d2d] border border-[#34d399]/40 text-xs font-medium text-[#85e3b3] flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#34d399]" />
              <span>{cartNotification}</span>
            </div>
            <span className="text-[10px] text-[#dfb15b] font-mono">In Cart</span>
          </div>
        )}

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const isWish = wishlist.includes(product.id);
            const discountPrice = vipPass ? (product.price * 0.8).toFixed(2) : null;

            return (
              <div
                key={product.id}
                id={`product-card-${product.id}`}
                className="rounded-2xl bg-[#0e1d17] border border-[#224738] overflow-hidden hover:border-[#356e52] transition-all flex flex-col justify-between group shadow-lg"
              >
                <div>
                  {/* Image container */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#070e0b]">
                    <img
                      src={product.image}
                      alt={product.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0e1d17] via-transparent to-transparent" />

                    {/* Category badge */}
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#0b1411]/85 backdrop-blur-sm text-[#85e3b3] text-[10px] font-semibold border border-[#244c3b]">
                      {product.category}
                    </span>

                    {/* Wishlist toggle */}
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#0b1411]/85 backdrop-blur-sm flex items-center justify-center text-[#e8eee9] hover:text-[#f43f5e] transition-colors border border-[#244c3b]"
                    >
                      <Heart className={`w-4 h-4 ${isWish ? 'fill-current text-[#f43f5e]' : ''}`} />
                    </button>
                  </div>

                  {/* Body Content */}
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 mb-1.5 text-xs">
                      <span className="text-[#8fa89b] font-medium">{product.seller}</span>
                      <div className="flex items-center gap-1 text-[#d4af37]">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="font-bold text-[11px]">{product.rating}</span>
                        <span className="text-[#688577] text-[10px]">({product.reviewsCount})</span>
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-[#f5f8f6] group-hover:text-[#d4af37] transition-colors line-clamp-1 mb-2">
                      {product.title}
                    </h3>

                    <p className="text-xs text-[#9cb5a8] leading-relaxed line-clamp-2 mb-4">
                      {product.description}
                    </p>
                  </div>
                </div>

                {/* Pricing and Action Strip */}
                <div className="p-5 pt-0">
                  <div className="pt-3 border-t border-[#1a382c] flex items-center justify-between">
                    <div>
                      {vipPass ? (
                        <div>
                          <div className="text-lg font-bold font-mono text-[#34d399]">
                            ${discountPrice}
                          </div>
                          <div className="text-[10px] text-[#dfb15b] font-mono line-through">
                            ${product.price.toFixed(2)} (VIP 20% Applied)
                          </div>
                        </div>
                      ) : (
                        <div className="text-lg font-bold font-mono text-[#e8eee9]">
                          ${product.price.toFixed(2)}
                        </div>
                      )}
                    </div>

                    <button
                      id={`buy-btn-${product.id}`}
                      onClick={() => handleAddToCart(product)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#0b1411] bg-gradient-to-r from-[#edd382] via-[#d4af37] to-[#c29828] hover:from-[#fce09b] hover:to-[#dfb15b] transition-all flex items-center gap-1.5 shadow-md shadow-[#d4af37]/20"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Add to Bag</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Souq VIP Perk & Artisan Inquiry Callout Banner */}
        <div className="mt-10 p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#122b20] via-[#1a3d2e] to-[#0e2219] border border-[#2b5945] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1 max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#dfb15b]">
              <Sparkles className="w-4 h-4 text-[#d4af37]" />
              <span>COMMUNITY DISCOUNT & ARTISAN HUB</span>
            </div>
            <h3 className="text-lg font-bold font-display text-[#f5f8f6]">
              Claim Free VIP Code for 20% Off or List Your Artisan Products
            </h3>
            <p className="text-xs text-[#9cb5a8]">
              Are you an ethical Muslim creator or artisan? Send vendor listing inquiries to <span className="font-mono text-[#dfb15b] font-bold">{OFFICIAL_INQUIRIES_EMAIL}</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {onOpenInquiryModal && (
              <button
                onClick={() => onOpenInquiryModal('Halal Souq Listing')}
                className="px-4 py-2.5 rounded-xl font-semibold text-xs text-[#85e3b3] bg-[#0c1f17] hover:bg-[#142e23] border border-[#265741] transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5 text-[#dfb15b]" />
                <span>Vendor Inquiries</span>
              </button>
            )}

            <button
              onClick={onOpenVipModal}
              className="px-4 py-2.5 rounded-xl font-bold text-xs text-[#0b1411] bg-gradient-to-r from-[#edd382] to-[#d4af37] hover:from-[#fce09b] hover:to-[#dfb15b] shadow-md shadow-[#d4af37]/30 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>{vipPass ? `VIP Active: ${vipPass.code}` : 'Get VIP Pass Code'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
