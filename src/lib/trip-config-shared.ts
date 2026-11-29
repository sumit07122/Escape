export interface TripConfigData {
  id: string;
  tripTitle: string;
  subtitle: string;
  totalCapacity: number;
  packagePrice: number; // Flat price per traveller (₹6,200)
  duoPackagePrice?: number; // Flat price per traveller (₹6,200)
  groupPackagePrice: number; // Flat price per traveller (₹6,200)
  groupDiscountAmount?: number; // 0 (No automatic discount)
  groupSizeThreshold: number; // 9999 (No group discount)
  depositPrice: number; // Advance reservation deposit per head (₹1,000)
  departureDate: string;
  returnDate: string;
  reportingTime: string;
  pickupLocation: string;
  emergencyHelplines: string[];
  announcementBanner?: string | null;
  announcementActive: boolean;
  customSeatsDisplayEnabled?: boolean; // When true, overrides displayed available seat count on public site
  customAvailableSeats?: number; // Custom available seats number to display
  customTotalCapacity?: number; // Custom total capacity number to display
}

export const DEFAULT_TRIP_CONFIG: TripConfigData = {
  id: 'global',
  tripTitle: 'Himalayan Escape',
  subtitle: 'Explore More. Create Memories.',
  totalCapacity: 50,
  packagePrice: 6200,
  duoPackagePrice: 6200,
  groupPackagePrice: 6200,
  groupDiscountAmount: 0,
  groupSizeThreshold: 9999,
  depositPrice: 1000,
  departureDate: '2026-12-23',
  returnDate: '2026-12-28',
  reportingTime: '12:00 PM',
  pickupLocation: 'GLA University, Mathura',
  emergencyHelplines: ['7668972054', '6398412828'],
  announcementBanner: 'Himalayan Escape: Pick up from GLA University, Mathura on 23rd December.',
  announcementActive: false,
  customSeatsDisplayEnabled: false,
  customAvailableSeats: 17,
  customTotalCapacity: 50,
};
