export type TripHighlight = {
  day: number;
  icon: string;
  text: string;
};

export type TripBundle = {
  id: string;
  destination: string;
  tripType: 'Flight + Stay' | 'Villa' | 'Experience';
  price: number;
  duration: string;
  rating: number;
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  highlights: TripHighlight[];
};

export type TripFeedStatus = 'idle' | 'loading' | 'success' | 'error';
