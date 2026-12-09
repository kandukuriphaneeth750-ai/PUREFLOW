import {useRef, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {ChevronLeft, ChevronRight, ExternalLink, MessageSquarePlus, Star} from 'lucide-react';
import {BUSINESS_INFO} from '../data/business';
import type {GooglePlaceDetails} from '../types/googlePlace';
import {ScrollRevealCopy, ScrollRevealHeading} from './ScrollRevealText';

interface GoogleReviewsSectionProps {
  place: GooglePlaceDetails | null;
  isLoading: boolean;
}

function GoogleWordmark() {
  return (
    <span className="inline-flex items-center font-semibold tracking-tight text-sm" aria-label="Google">
      <span className="text-[#4285F4]">G</span>
      <span className="text-[#EA4335]">o</span>
      <span className="text-[#FBBC05]">o</span>
      <span className="text-[#4285F4]">g</span>
      <span className="text-[#34A853]">l</span>
      <span className="text-[#EA4335]">e</span>
    </span>
  );
}

function StarRow({rating}: {rating: number}) {
  const filled = Math.round(rating);
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({length: 5}).map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${
            i < filled ? 'text-[#FBBC05] fill-[#FBBC05]' : 'text-[#061525]/20'
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function GoogleReviewsSection({place, isLoading}: GoogleReviewsSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeSlide, setActiveSlide] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const reviews = place?.reviews ?? [];
  const rating = place?.rating ?? null;
  const reviewCount = place?.userRatingCount ?? null;
  const reviewsUri = place?.links.reviewsUri || BUSINESS_INFO.googleMapsListingUrl;
  const writeReviewUri = place?.links.writeAReviewUri || BUSINESS_INFO.googleMapsListingUrl;

  const safeSlide = reviews.length > 0 ? activeSlide % reviews.length : 0;

  const goPrev = () => {
    if (reviews.length === 0) return;
    setActiveSlide((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const goNext = () => {
    if (reviews.length === 0) return;
    setActiveSlide((prev) => (prev + 1) % reviews.length);
  };

  const currentReview = reviews[safeSlide] ?? null;

  return (
    <section
      id="reviews"
      className="bg-white text-[#061525] py-20 md:py-28 border-t border-[#061525]/8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <ScrollRevealCopy>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0077FF]">
                <span>Live</span>
                <GoogleWordmark />
                <span>Customer Reviews</span>
              </div>
            </ScrollRevealCopy>
            <ScrollRevealHeading
              text="Verified Feedback from PureFlow Customers in Hyderabad"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061525] text-balance"
            />
            <ScrollRevealCopy delay={0.12}>
              <p className="mt-3 text-base text-[#061525]/72 leading-relaxed">
                Ratings and reviews are loaded directly from PureFlow’s verified Google Business
                listing via the official Google Places API.
              </p>
            </ScrollRevealCopy>
          </div>

          {/* Live Google Rating Summary (Only rendered if verified data returned) */}
          {rating !== null ? (
            <div className="flex items-center gap-5 px-6 py-4 rounded-2xl bg-[#F5FAFF] border border-[#061525]/10 shrink-0">
              <div>
                <div className="font-display font-mono-tabular text-3xl font-bold text-[#061525] leading-none">
                  {rating.toFixed(1)}
                </div>
                <div className="mt-1.5">
                  <StarRow rating={rating} />
                </div>
              </div>
              <div className="h-10 w-px bg-[#061525]/12" aria-hidden="true" />
              <div className="text-xs text-[#061525]/70">
                <div className="flex items-center gap-1.5 font-semibold text-[#061525]">
                  <GoogleWordmark />
                  <span>Rating</span>
                </div>
                {reviewCount !== null ? (
                  <p className="mt-1 font-mono-tabular">
                    Based on {reviewCount} verified {reviewCount === 1 ? 'review' : 'reviews'}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="rounded-2xl bg-[#F5FAFF] border border-[#061525]/8 p-8 sm:p-10 animate-pulse space-y-4">
            <div className="h-5 w-36 bg-[#061525]/10 rounded" />
            <div className="h-20 w-full bg-[#061525]/8 rounded" />
            <div className="h-4 w-48 bg-[#061525]/10 rounded" />
          </div>
        ) : reviews.length > 0 && currentReview ? (
          /* Live Swipeable Google Review Carousel */
          <div>
            <div
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
                const delta = endX - touchStartX.current;
                touchStartX.current = null;
                if (delta > 45) goPrev();
                else if (delta < -45) goNext();
              }}
              className="rounded-2xl bg-[#F5FAFF] border border-[#061525]/10 p-6 sm:p-10"
            >
              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={currentReview.id}
                  initial={prefersReducedMotion ? false : {opacity: 0, x: 14}}
                  animate={{opacity: 1, x: 0}}
                  exit={prefersReducedMotion ? undefined : {opacity: 0, x: -14}}
                  transition={{duration: 0.28, ease: [0.16, 1, 0.3, 1]}}
                  className="flex flex-col justify-between min-h-[190px]"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                      <StarRow rating={currentReview.rating} />
                      <span className="text-xs font-medium text-[#061525]/55">
                        {currentReview.relativePublishTimeDescription || 'Google Review'}
                      </span>
                    </div>

                    <p className="text-base sm:text-lg md:text-xl text-[#061525]/90 leading-relaxed max-w-4xl">
                      {currentReview.text
                        ? `“${currentReview.text}”`
                        : 'Verified star rating submitted on Google Maps.'}
                    </p>
                  </div>

                  <footer className="mt-8 pt-5 border-t border-[#061525]/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {currentReview.authorPhotoUri ? (
                        <img
                          src={currentReview.authorPhotoUri}
                          alt={currentReview.authorName}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-[#061525]/10"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="w-10 h-10 rounded-full bg-[#061525] text-[#F5FAFF] font-display font-bold text-sm flex items-center justify-center"
                        >
                          {currentReview.authorName.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <div>
                        {currentReview.authorUri ? (
                          <a
                            href={currentReview.authorUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-display text-sm font-semibold text-[#061525] hover:text-[#0077FF] transition-colors"
                          >
                            {currentReview.authorName}
                          </a>
                        ) : (
                          <p className="font-display text-sm font-semibold text-[#061525]">
                            {currentReview.authorName}
                          </p>
                        )}
                        <p className="text-xs text-[#061525]/55">Verified Google Maps Review</p>
                      </div>
                    </div>

                    {reviews.length > 1 ? (
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-xs text-[#061525]/55 mr-2">
                          {safeSlide + 1} / {reviews.length}
                        </span>
                        <button
                          type="button"
                          onClick={goPrev}
                          aria-label="Previous review"
                          className="w-10 h-10 rounded-xl border border-[#061525]/15 hover:bg-[#061525] hover:text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077FF]"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={goNext}
                          aria-label="Next review"
                          className="w-10 h-10 rounded-xl border border-[#061525]/15 hover:bg-[#061525] hover:text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077FF]"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    ) : null}
                  </footer>
                </motion.blockquote>
              </AnimatePresence>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-[#061525]/55">
                Reviews sourced from Google Maps. Places API returns up to 5 featured public
                reviews.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={reviewsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-[#061525]/15 hover:border-[#0077FF] text-sm font-semibold text-[#061525] whitespace-nowrap transition-colors"
                >
                  Read More Reviews
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={writeReviewUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0077FF] hover:bg-[#0066db] text-white text-sm font-semibold whitespace-nowrap transition-colors"
                >
                  <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                  Leave a Google Review
                </a>
              </div>
            </div>
          </div>
        ) : (
          /* Honest Verified Listing Fallback — Zero Fabricated Reviews */
          <div className="rounded-2xl bg-[#F5FAFF] border border-[#061525]/10 p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#061525]">
                <GoogleWordmark />
                <span>Business Profile</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-bold text-[#061525]">
                Read &amp; Share Verified PureFlow Reviews on Google Maps
              </h3>
              <p className="mt-2 text-sm text-[#061525]/70 leading-relaxed">
                We only display real customer reviews retrieved from Google’s official API and never
                publish fabricated testimonials. Visit our verified Google Business listing to read
                customer experiences or share your own feedback.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={reviewsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-[#061525]/15 hover:bg-white text-sm font-semibold text-[#061525] whitespace-nowrap transition-colors"
              >
                Read More Reviews
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={writeReviewUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0077FF] hover:bg-[#0066db] text-white text-sm font-semibold whitespace-nowrap transition-colors"
              >
                <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                Leave a Google Review
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
