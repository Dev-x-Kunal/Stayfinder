/**
 * StayFinder Phase 1 Temporary UI Preview Store
 * --------------------------------------------------------------------------
 * This file simulates session state, listings, favourites, and enquiries
 * in browser sessionStorage so every Phase 1 UI screen works interactively.
 *
 * IMPORTANT: In Phases 2-5, all functions here will be replaced with real
 * Supabase Authentication, Storage, and PostgreSQL queries.
 */

const STORAGE_KEY = 'stayfinder_phase1_preview_v1';

const DEFAULT_PROPERTIES = [
  {
    id: 'prop-1',
    name: 'GreenLeaf Executive PG',
    type: 'PG',
    location: 'Koramangala, Bengaluru',
    address: '42, 4th Block, Near Sony Signal, Koramangala, Bengaluru 560034',
    rent: 9500,
    roomType: 'Double',
    food: 'Both',
    gender: 'Boys',
    availableBeds: 4,
    isAvailable: true,
    facilities: ['Wi-Fi', 'AC', 'Laundry', 'CCTV', 'Power Backup'],
    description:
      'Well-ventilated executive PG within walking distance of IT parks and coaching hubs. Includes daily housekeeping, high-speed fiber Wi-Fi, and homestyle breakfast & dinner.',
    images: ['./assets/images/placeholder-property.svg'],
    landlordName: 'Rajesh Sharma',
    landlordEmail: 'rajesh.sharma@stayfinder.demo',
    landlordPhone: '+91 98765 43210',
  },
  {
    id: 'prop-2',
    name: 'Annapurna Student Mess & Stay',
    type: 'Mess',
    location: 'Kothrud, Pune',
    address: '18, Paud Road, Near MIT Gate, Kothrud, Pune 411038',
    rent: 4200,
    roomType: 'Shared',
    food: 'Veg',
    gender: 'Co-ed',
    availableBeds: 12,
    isAvailable: true,
    facilities: ['Food', 'Wi-Fi', 'CCTV'],
    description:
      'Hygienic pure-veg student mess with optional tiffin service and shared study rooms. Ideal for college students seeking affordable monthly meal plans.',
    images: ['./assets/images/placeholder-property.svg'],
    landlordName: 'Sunita Kulkarni',
    landlordEmail: 'sunita.k@stayfinder.demo',
    landlordPhone: '+91 98230 11223',
  },
  {
    id: 'prop-3',
    name: 'ScholarHub Girls Hostel',
    type: 'Hostel',
    location: 'North Campus, Delhi',
    address: '7B, Kamla Nagar Main Market, North Campus, Delhi 110007',
    rent: 11500,
    roomType: 'Single',
    food: 'Veg',
    gender: 'Girls',
    availableBeds: 2,
    isAvailable: true,
    facilities: ['Wi-Fi', 'AC', 'Laundry', 'CCTV', 'Power Backup'],
    description:
      'Safe and quiet girls hostel featuring biometric entry, 24x7 security guard, study desks in every room, and freshly cooked vegetarian meals.',
    images: ['./assets/images/placeholder-property.svg'],
    landlordName: 'Meenakshi Verma',
    landlordEmail: 'meenakshi.v@stayfinder.demo',
    landlordPhone: '+91 98111 77889',
  },
  {
    id: 'prop-4',
    name: 'MetroNest Co-Living PG',
    type: 'PG',
    location: 'Hitech City, Hyderabad',
    address: 'Plot 19, Madhapur Main Road, Hitech City, Hyderabad 500081',
    rent: 8200,
    roomType: 'Triple',
    food: 'Both',
    gender: 'Co-ed',
    availableBeds: 6,
    isAvailable: true,
    facilities: ['Wi-Fi', 'Laundry', 'Parking', 'CCTV'],
    description:
      'Modern PG 500m from Hitech City Metro with dedicated two-wheeler parking, washing machines on each floor, and flexible meal plans.',
    images: ['./assets/images/placeholder-property.svg'],
    landlordName: 'Arvind Reddy',
    landlordEmail: 'arvind.r@stayfinder.demo',
    landlordPhone: '+91 90001 55443',
  },
  {
    id: 'prop-5',
    name: 'CampusView Budget Hostel',
    type: 'Hostel',
    location: 'Navrangpura, Ahmedabad',
    address: '105, CG Road Lane 3, Navrangpura, Ahmedabad 380009',
    rent: 6000,
    roomType: 'Double',
    food: 'No Food',
    gender: 'Boys',
    availableBeds: 0,
    isAvailable: false,
    facilities: ['Wi-Fi', 'Parking', 'Power Backup'],
    description:
      'Clean budget hostel close to university campuses and BRTS transit stops. Currently full; check back for next month openings.',
    images: ['./assets/images/placeholder-property.svg'],
    landlordName: 'Hitesh Patel',
    landlordEmail: 'hitesh.p@stayfinder.demo',
    landlordPhone: '+91 98980 22334',
  },
];

const DEFAULT_BOOKINGS = [
  {
    id: 'req-1',
    propertyId: 'prop-1',
    propertyName: 'GreenLeaf Executive PG',
    tenantName: 'Aarav Mehta',
    tenantEmail: 'aarav.mehta@example.com',
    tenantPhone: '+91 98760 12345',
    moveInDate: '2026-12-05',
    message: 'Looking for a double sharing room from next week. Is lunch tiffin available?',
    status: 'Pending',
    createdAt: '2026-11-28T10:30:00Z',
  },
  {
    id: 'req-2',
    propertyId: 'prop-3',
    propertyName: 'ScholarHub Girls Hostel',
    tenantName: 'Priya Nair',
    tenantEmail: 'priya.nair@example.com',
    tenantPhone: '+91 99110 88776',
    moveInDate: '2026-12-10',
    message: 'Interested in a single room for 6 months semester stay.',
    status: 'Accepted',
    createdAt: '2026-11-26T15:15:00Z',
  },
];

function getInitialState() {
  return {
    user: {
      fullName: 'Demo User',
      email: 'demo@stayfinder.in',
      phone: '+91 98000 00000',
      supportedRoles: ['tenant', 'landlord'],
      activeRole: null,
    },
    properties: structuredClone(DEFAULT_PROPERTIES),
    favourites: ['prop-3'],
    bookings: structuredClone(DEFAULT_BOOKINGS),
  };
}

export function loadPreviewState() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getInitialState();
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return getInitialState();
  }
}

export function savePreviewState(state) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function setPreviewUser(userUpdates) {
  const state = loadPreviewState();
  state.user = { ...state.user, ...userUpdates };
  savePreviewState(state);
  return state.user;
}

export function getPreviewUser() {
  return loadPreviewState().user;
}

export function clearPreviewSession() {
  const state = loadPreviewState();
  state.user.activeRole = null;
  savePreviewState(state);
}

export function getPreviewProperties() {
  return loadPreviewState().properties;
}

export function getPreviewPropertyById(id) {
  return loadPreviewState().properties.find((p) => p.id === id) || null;
}

export function upsertPreviewProperty(propertyData) {
  const state = loadPreviewState();
  const existingIndex = state.properties.findIndex((p) => p.id === propertyData.id);
  if (existingIndex >= 0) {
    state.properties[existingIndex] = { ...state.properties[existingIndex], ...propertyData };
  } else {
    state.properties.unshift({
      ...propertyData,
      id: `prop-${Date.now()}`,
      landlordName: state.user.fullName || 'Landlord',
      landlordEmail: state.user.email || 'landlord@stayfinder.demo',
      landlordPhone: state.user.phone || '+91 98000 00000',
    });
  }
  savePreviewState(state);
  return state.properties;
}

export function deletePreviewProperty(propertyId) {
  const state = loadPreviewState();
  state.properties = state.properties.filter((p) => p.id !== propertyId);
  state.favourites = state.favourites.filter((id) => id !== propertyId);
  state.bookings = state.bookings.filter((b) => b.propertyId !== propertyId);
  savePreviewState(state);
  return state.properties;
}

export function togglePreviewFavourite(propertyId) {
  const state = loadPreviewState();
  const exists = state.favourites.includes(propertyId);
  state.favourites = exists
    ? state.favourites.filter((id) => id !== propertyId)
    : [...state.favourites, propertyId];
  savePreviewState(state);
  return !exists;
}

export function getPreviewFavourites() {
  return loadPreviewState().favourites;
}

export function getPreviewBookings() {
  return loadPreviewState().bookings;
}

export function addPreviewBooking(bookingData) {
  const state = loadPreviewState();
  const newBooking = {
    id: `req-${Date.now()}`,
    status: 'Pending',
    createdAt: new Date().toISOString(),
    tenantName: state.user.fullName || 'Demo Tenant',
    tenantEmail: state.user.email || 'tenant@stayfinder.demo',
    ...bookingData,
  };
  state.bookings.unshift(newBooking);
  savePreviewState(state);
  return newBooking;
}

export function updatePreviewBookingStatus(bookingId, status) {
  const state = loadPreviewState();
  const target = state.bookings.find((b) => b.id === bookingId);
  if (target) {
    target.status = status;
    savePreviewState(state);
  }
  return state.bookings;
}
