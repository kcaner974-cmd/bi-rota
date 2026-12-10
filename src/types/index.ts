import type { ImageSourcePropType } from 'react-native';

export type PlaceCategory =
  | 'Tarihî Yer'
  | 'Müze'
  | 'Doğal Güzellik'
  | 'Kafe'
  | 'Manzara';

export type PlaceImageSource = string | ImageSourcePropType;

export type PlaceImageFocus =
  | 'center'
  | 'top'
  | 'right'
  | 'bottom'
  | 'left'
  | 'top right'
  | 'top left'
  | 'bottom right'
  | 'bottom left';

export type Place = {
  id: string;
  name: string;
  district: string;
  region: 'Avrupa' | 'Anadolu';
  category: PlaceCategory;
  tags: string[];
  durationMinutes: number;
  priceLabel: string;
  rating: number;
  imageUrl: PlaceImageSource;
  imageFocus?: PlaceImageFocus;
  imageUrls: string[];
  gallery?: ImageSourcePropType[];
  imageCredit?: string;
  description: string;
  openingHours: string;
  latitude: number;
  longitude: number;
  entranceFee?: string;
  studentFee?: string;
  museumCardAccepted?: boolean;
  priceUpdatedAt?: string;
};

export type TabKey = 'discover' | 'saved' | 'plan' | 'profile';

export type TripStop = {
  time: string;
  place: Place;
};

export type TripDay = {
  day: number;
  title: string;
  stops: TripStop[];
};

export type RouteDifficulty = 'Rahat' | 'Orta' | 'Yoğun';

export type RoutePackage = Readonly<{
  id: string;
  title: string;
  shortDescription: string;
  description: string;
  placeIds: readonly string[];
  coverPlaceId: string;
  recommendedStartTime: string;
  difficulty: RouteDifficulty;
  regionLabel: string;
  tags: readonly string[];
  transportNote: string;
}>;

export type PlanSource =
  | Readonly<{ type: 'custom' }>
  | Readonly<{ type: 'package'; packageId: string }>;

export type PlanProgressKey = 'custom' | `package:${string}`;
