export interface TripConfigData {
  id: string;
  tripTitle: string;
  subtitle: string;
  totalCapacity: number;
  packagePrice: number; // Standard single price per traveller (₹6,200)
  duoPackagePrice?: number; // Couple discounted price per traveller (₹6,000)
  groupPackagePrice: number; // Group 4+ discounted price per traveller (₹6,000)
  groupDiscountAmount?: number; // ₹200 discount per person for couples (2) & groups (4+)
  groupSizeThreshold: number; // 4 (Groups of 4+ & couples of 2)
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
  duoPackagePrice: 6000,
  groupPackagePrice: 6000,
  groupDiscountAmount: 200,
  groupSizeThreshold: 4,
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
