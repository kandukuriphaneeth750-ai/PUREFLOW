export interface GoogleAuthorAttribution {
  displayName: string;
  uri?: string;
  photoUri?: string;
}

export interface GooglePlacePhoto {
  id: string;
  widthPx: number;
  heightPx: number;
  thumbUrl: string;
  fullUrl: string;
  authorAttributions: GoogleAuthorAttribution[];
}

export interface GooglePlaceReview {
  id: string;
  rating: number;
  text: string;
  relativePublishTimeDescription: string;
  publishTime: string;
  authorName: string;
  authorUri?: string;
  authorPhotoUri?: string;
}

export interface GooglePlaceLinks {
  placeUri: string;
  directionsUri: string;
  reviewsUri: string;
  writeAReviewUri: string;
  photosUri: string;
}

export interface GooglePlaceDetails {
  id: string;
  displayName: string;
  formattedAddress: string | null;
  shortFormattedAddress: string | null;
  location: {lat: number; lng: number} | null;
  rating: number | null;
  userRatingCount: number | null;
  businessStatus: string | null;
  openNow: boolean | null;
  weekdayDescriptions: string[];
  phoneNumber: string | null;
  googleMapsUri: string;
  links: GooglePlaceLinks;
  photos: GooglePlacePhoto[];
  reviews: GooglePlaceReview[];
}

export interface GooglePlaceApiResponse {
  status: 'ok' | 'unconfigured' | 'quota_exceeded' | 'unavailable' | 'rate_limited';
  quotaExceeded: boolean;
  fetchedAt?: string;
  message?: string;
  listingUrl: string;
  place: GooglePlaceDetails | null;
}
