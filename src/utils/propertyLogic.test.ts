import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBookingReference,
  calculateHomeLoanEmi,
  formatIndianCurrency,
  generateUpcomingDates,
  isValidIndianPhone,
  normalizeIndianPhone,
  validateLeadInput,
  validateSiteVisitInput,
} from './propertyLogic';
import {
  MOHAK_SITE_COORDS,
  VERIFIED_VIRAR_LANDMARKS,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  buildSiteParcelPolygon,
  classifyPlaceCategory,
  dmsToDecimal,
  formatDistanceMeters,
  formatDurationMillis,
  haversineMeters,
  isGmpAuthError,
  isGmpQuotaError,
} from './mapHelpers';

test('normalizes and validates Indian mobile numbers accurately', () => {
  assert.equal(normalizeIndianPhone('+91 91194 66633'), '9119466633');
  assert.equal(normalizeIndianPhone('09820123456'), '9820123456');
  assert.equal(isValidIndianPhone('9119466633'), true);
  assert.equal(isValidIndianPhone('+91 98201-23456'), true);
  assert.equal(isValidIndianPhone('5123456789'), false);
  assert.equal(isValidIndianPhone('12345'), false);
});

test('calculates 1 BHK, 2 BHK, and 3 BHK EMI accurately', () => {
  const oneBhk = calculateHomeLoanEmi({
    basePriceLakhs: 33.9,
    spotDiscountLakhs: 0,
    downPaymentPercent: 20,
    annualInterestRate: 8.5,
    tenureYears: 20,
  });

  assert.equal(oneBhk.effectivePriceLakhs, 33.9);
  assert.equal(oneBhk.effectivePriceRupees, 3390000);
  assert.equal(oneBhk.downPaymentRupees, 678000);
  assert.equal(oneBhk.loanAmountRupees, 2712000);
  assert.ok(oneBhk.monthlyEmiRupees > 23300 && oneBhk.monthlyEmiRupees < 23800);

  const twoBhk = calculateHomeLoanEmi({
    basePriceLakhs: 60.0,
    spotDiscountLakhs: 0,
    downPaymentPercent: 20,
    annualInterestRate: 8.5,
    tenureYears: 20,
  });

  assert.equal(twoBhk.effectivePriceLakhs, 60.0);
  assert.ok(twoBhk.monthlyEmiRupees > 41400 && twoBhk.monthlyEmiRupees < 42000);

  const threeBhk = calculateHomeLoanEmi({
    basePriceLakhs: 77.5,
    spotDiscountLakhs: 0,
    downPaymentPercent: 20,
    annualInterestRate: 8.5,
    tenureYears: 20,
  });

  assert.equal(threeBhk.effectivePriceLakhs, 77.5);
  assert.ok(threeBhk.monthlyEmiRupees > 53500 && threeBhk.monthlyEmiRupees < 54200);
});

test('validates lead capture form and rejects invalid or unconsented input', () => {
  const invalid = validateLeadInput({
    name: 'A',
    phone: '1234',
    configuration: '1 BHK',
    timeline: 'Immediately',
    budgetFit: 'Yes',
    openToVirarEast: 'Yes',
    consent: false,
  });
  assert.ok(invalid.name);
  assert.ok(invalid.phone);
  assert.ok(invalid.consent);

  const valid = validateLeadInput({
    name: 'Aarav Kulkarni',
    phone: '9820456789',
    configuration: '2 BHK',
    timeline: 'Within 3 Months',
    budgetFit: 'Fits Comfortably',
    openToVirarEast: 'Yes, Virar East works well',
    consent: true,
  });
  assert.equal(Object.keys(valid).length, 0);
});

test('validates site visit booking payload and builds reference codes', () => {
  const bad = validateSiteVisitInput({
    name: '',
    phone: '999',
    configuration: '2 BHK',
    visitMode: 'In-Person Show Flat Tour',
    date: 'invalid',
    timeSlot: '',
    guests: 9,
  });
  assert.equal(Object.keys(bad).length, 5);

  const good = validateSiteVisitInput({
    name: 'Meera Deshmukh',
    phone: '9819223344',
    configuration: '2 BHK',
    visitMode: 'Complimentary Chauffeur Pick-up',
    date: '2026-12-10',
    timeSlot: '11:30 AM',
    guests: 3,
  });
  assert.equal(Object.keys(good).length, 0);
  assert.equal(buildBookingReference(42), 'MGC-0042');
});

test('formats Indian currency and generates upcoming visit dates', () => {
  assert.equal(formatIndianCurrency(300000), '₹3,00,000');
  assert.equal(formatIndianCurrency(5999000), '₹59,99,000');
  const dates = generateUpcomingDates(5, new Date(2026, 11, 6));
  assert.equal(dates.length, 5);
  assert.equal(dates[0].dayLabel, 'Tomorrow');
  assert.equal(dates[0].iso, '2026-12-07');
});

test('converts Mohak Garden City DMS coordinates and computes parcel & route helpers accurately', () => {
  assert.equal(Number(dmsToDecimal(19, 26, 34.3, 'N').toFixed(6)), 19.442861);
  assert.equal(Number(dmsToDecimal(72, 48, 56.8, 'E').toFixed(6)), 72.815778);
  assert.deepEqual(MOHAK_SITE_COORDS, { lat: 19.442861, lng: 72.815778 });

  const polygon = buildSiteParcelPolygon(MOHAK_SITE_COORDS);
  assert.equal(polygon.length, 4);
  assert.ok(haversineMeters(MOHAK_SITE_COORDS, polygon[0]) > 140);
  assert.ok(haversineMeters(MOHAK_SITE_COORDS, polygon[0]) < 220);

  assert.equal(formatDistanceMeters(450), '450 m');
  assert.equal(formatDistanceMeters(1850), '1.9 km');
  assert.equal(formatDurationMillis(5 * 60000), '5 mins');
  assert.equal(formatDurationMillis(75 * 60000), '1 hr 15 min');

  assert.equal(classifyPlaceCategory('train_station'), 'transit');
  assert.equal(classifyPlaceCategory('supermarket'), 'retail');
  assert.equal(classifyPlaceCategory('fast_food_restaurant'), 'dining');
  assert.equal(classifyPlaceCategory('hospital'), 'healthcare');

  assert.equal(isGmpQuotaError(new Error('RESOURCE_EXHAUSTED: 429')), true);
  assert.equal(isGmpQuotaError('OVER_QUERY_LIMIT'), true);
  assert.equal(isGmpQuotaError(new Error('No results found')), false);

  const dirUrl = buildGoogleMapsDirectionsUrl(
    MOHAK_SITE_COORDS,
    { lat: 19.455, lng: 72.812 },
    'WALKING'
  );
  assert.ok(dirUrl.includes('origin=19.442861,72.815778'));
  assert.ok(dirUrl.includes('travelmode=walking'));
});

test('builds zero-key Vercel Google Maps embed URLs and detects referrer/auth errors', () => {
  const defaultEmbed = buildGoogleMapsEmbedUrl({ mapTypeId: 'roadmap' });
  assert.ok(defaultEmbed.startsWith('https://maps.google.com/maps?'));
  assert.ok(defaultEmbed.includes('output=embed'));
  assert.ok(defaultEmbed.includes('t=m'));
  assert.ok(defaultEmbed.includes('19.442861'));

  const satelliteSearchEmbed = buildGoogleMapsEmbedUrl({
    query: 'DMart Virar East',
    mapTypeId: 'hybrid',
    zoom: 16,
  });
  assert.ok(satelliteSearchEmbed.includes('t=k'));
  assert.ok(satelliteSearchEmbed.includes('DMart'));

  assert.equal(isGmpAuthError('Google Maps JavaScript API error: RefererNotAllowedMapError'), true);
  assert.equal(isGmpAuthError('InvalidKeyMapError'), true);
  assert.equal(isGmpAuthError('Network timeout'), false);
  assert.ok(VERIFIED_VIRAR_LANDMARKS.length >= 6);
});
