/**
 * The rules api.php checks. The server enforces them and the docs page lists
 * them, so both read this one file.
 */

/** Sent, with a value, by every official SSLCommerz library example. */
export const REQUIRED_FIELDS = [
  'total_amount',
  'currency',
  'tran_id',
  'success_url',
  'fail_url',
  'cancel_url',
  'cus_name',
  'cus_email',
  'cus_add1',
  'cus_country',
  'cus_phone',
  'shipping_method',
  'product_name',
  'product_category',
  'product_profile',
];

/** Also needed when shipping_method is YES. */
export const REQUIRED_WHEN_SHIPPED = ['ship_name', 'ship_add1', 'ship_city', 'ship_postcode', 'ship_country'];

/** Also needed for these product_profile values. */
export const REQUIRED_BY_PROFILE: Record<string, string[]> = {
  'airline-tickets': ['hours_till_departure', 'flight_type', 'pnr', 'journey_from_to', 'third_party_booking'],
  'travel-vertical': ['hotel_name', 'length_of_stay', 'check_in_time', 'hotel_city'],
  'telecom-vertical': ['product_type', 'topup_number', 'country_topup'],
};

/** Called mandatory in the official notes, but left out or blank in an official example. */
export const RECOMMENDED_FIELDS = ['cus_city', 'cus_postcode', 'num_of_item', 'emi_option'];

export const MAX_LENGTHS: Record<string, number> = {
  tran_id: 30,
  success_url: 255,
  fail_url: 255,
  cancel_url: 255,
  ipn_url: 255,
  cus_name: 50,
  cus_email: 50,
  cus_add1: 50,
  cus_phone: 20,
  product_name: 256,
  product_category: 100,
  value_a: 255,
  value_b: 255,
  value_c: 255,
  value_d: 255,
};

export const MIN_BDT = 10;
export const MAX_BDT = 500_000;

/** Fixed taka rates, so a test always gives the same numbers. */
export const CURRENCY_RATES: Record<string, number> = {
  BDT: 1,
  USD: 120,
  EUR: 130,
  GBP: 150,
  AUD: 78,
  CAD: 86,
  SGD: 90,
  MYR: 27,
  INR: 1.4,
};
