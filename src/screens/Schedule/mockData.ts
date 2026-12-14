import { VisitItem, AvailabilitySetting, ScheduleSyncState } from '../../types/schedule';
import dayjs from 'dayjs';

export const SCHEDULE_MOCK_VISITS: VisitItem[] = [
  {
    id: 'v-101',
    claimId: 'IN98-FRPS-2608-0136',
    time: '10:30 AM',
    endTime: '11:30 AM',
    insuranceCompany: 'Shree Insurance Co.',
    insuredName: 'Ramesh Patel',
    insuredPhone: '+91 98765 43210',
    distance: '2.4 km',
    lob: 'Motor',
    status: 'on_time',
    date: '2026-09-07',
    lossLocation: {
      address: 'Plot No. 124, Near Sai Mandir',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      pincode: '414001',
      latitude: 19.0948,
      longitude: 74.7480,
    },
    coSurveyors: [
      { id: 'cs-1', name: 'Sahil Khan', initials: 'SK', role: 'Lead Surveyor' },
      { id: 'cs-2', name: 'Ritesh Jain', initials: 'RJ', role: 'Technical Assessor' },
    ],
    adminInstructions: 'Check for previous claim history and capture wide angle photos of impact points.',
    lossType: 'Motor Vehicle Collision & Structural Damage',
    description: 'Front bumper collision with severe impact to radiator housing and structural subframe.',
    insuredEmail: 'ramesh.patel@example.com',
    contactName: 'Anil Verma (Workshop Manager)',
    contactPhone: '+91 97110 88231',
    travelToNext: {
      duration: '35 min',
      distance: '2.4 km',
      trafficCondition: 'normal',
    },
  },
  {
    id: 'v-102',
    claimId: 'IN98-FRPS-2608-0137',
    time: '12:15 PM',
    endTime: '01:30 PM',
    insuranceCompany: 'ABC General Insurance',
    insuredName: 'Priya Sharma',
    insuredPhone: '+91 98220 12345',
    distance: '5.8 km',
    lob: 'Home',
    status: 'on_time',
    date: '2026-09-07',
    lossLocation: {
      address: 'Flat 402, Green Meadows, Pipeline Road',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      pincode: '414003',
      latitude: 19.1020,
      longitude: 74.7550,
    },
    coSurveyors: [
      { id: 'cs-1', name: 'Sahil Khan', initials: 'SK', role: 'Lead Surveyor' },
    ],
    adminInstructions: 'Verify water damage marks on ceiling and wall fixtures.',
    lossType: 'Residential Water Leakage & Ceiling Damage',
    description: 'Plumbing line seepage from upper floor causing ceiling plaster dampness and electrical fixture damage.',
    insuredEmail: 'priya.sharma@example.com',
    travelToNext: {
      duration: '45 min',
      distance: '5.8 km',
      trafficCondition: 'moderate',
    },
  },
  {
    id: 'v-103',
    claimId: 'IN98-FRPS-2608-0138',
    time: '03:00 PM',
    endTime: '04:15 PM',
    insuranceCompany: 'Oriental Insurance',
    insuredName: 'Suresh Kumar',
    insuredPhone: '+91 97654 32190',
    distance: '3.2 km',
    lob: 'Health',
    status: 'upcoming',
    date: '2026-09-07',
    lossLocation: {
      address: 'City Care Hospital, Station Road',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      pincode: '414001',
      latitude: 19.0880,
      longitude: 74.7390,
    },
    coSurveyors: [
      { id: 'cs-2', name: 'Ritesh Jain', initials: 'RJ', role: 'Technical Assessor' },
    ],
    adminInstructions: 'Collect indoor admission case papers and verified itemized pharmacy bills.',
  },
  // Week Schedule Items
  {
    id: 'v-104',
    claimId: 'IN98-FRPS-2608-0139',
    time: '09:00 AM',
    insuranceCompany: 'Tata AIG',
    insuredName: 'Amit Shah',
    insuredPhone: '+91 98111 22334',
    distance: '1.8 km',
    lob: 'Motor',
    status: 'completed',
    date: '2026-09-07',
    lossLocation: {
      address: 'MIDC Phase 2, Shed 14',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      latitude: 19.1100,
      longitude: 74.7600,
    },
    coSurveyors: [],
    adminInstructions: 'Standard motor inspection.',
  },
  {
    id: 'v-105',
    claimId: 'IN98-FRPS-2608-0140',
    time: '03:00 PM',
    insuranceCompany: 'HDFC ERGO',
    insuredName: 'Neha Verma',
    insuredPhone: '+91 99223 34455',
    distance: '6.1 km',
    lob: 'Fire',
    status: 'overdue',
    date: '2026-09-07',
    lossLocation: {
      address: 'Market Yard Godown No. 8',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      latitude: 19.0950,
      longitude: 74.7450,
    },
    coSurveyors: [],
    adminInstructions: 'SLA breached by 2 hours. Inspect immediately.',
  },
  {
    id: 'v-106',
    claimId: 'IN98-FRPS-2608-0141',
    time: '11:00 AM',
    insuranceCompany: 'Bajaj Allianz',
    insuredName: 'Vikas Patil',
    insuredPhone: '+91 98901 23456',
    distance: '4.0 km',
    lob: 'Motor',
    status: 'on_time',
    date: '2026-09-08',
    lossLocation: {
      address: 'Navi Peth, Shop No. 5',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      latitude: 19.0930,
      longitude: 74.7420,
    },
    coSurveyors: [],
    adminInstructions: 'Capture odometer reading and chassis number clearly.',
  },
  {
    id: 'v-107',
    claimId: 'IN98-FRPS-2608-0142',
    time: '01:00 PM',
    insuranceCompany: 'ICICI Lombard',
    insuredName: 'Kunal Deshmukh',
    insuredPhone: '+91 98234 56789',
    distance: '3.5 km',
    lob: 'Home',
    status: 'at_risk',
    date: '2026-09-08',
    lossLocation: {
      address: 'Gulmohar Road, Bungalow 12',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      latitude: 19.1050,
      longitude: 74.7500,
    },
    coSurveyors: [],
    adminInstructions: 'Verify burglary report and damaged lock mechanism.',
  },
  {
    id: 'v-108',
    claimId: 'IN98-FRPS-2608-0143',
    time: '03:00 PM',
    insuranceCompany: 'New India Assurance',
    insuredName: 'Sunita Joshi',
    insuredPhone: '+91 97660 11223',
    distance: '7.2 km',
    lob: 'Health',
    status: 'at_risk',
    date: '2026-09-08',
    lossLocation: {
      address: 'Noble Hospital, Savedi',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      latitude: 19.1120,
      longitude: 74.7480,
    },
    coSurveyors: [],
    adminInstructions: 'Patient discharge pending. Verify original investigation reports.',
  },
  {
    id: 'v-109',
    claimId: 'IN98-FRPS-2608-0144',
    time: '09:00 AM',
    insuranceCompany: 'SBI General',
    insuredName: 'Ganesh More',
    insuredPhone: '+91 98555 44332',
    distance: '2.1 km',
    lob: 'Motor',
    status: 'on_time',
    date: '2026-09-09',
    lossLocation: {
      address: 'Near Old Bus Stand',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      latitude: 19.0900,
      longitude: 74.7400,
    },
    coSurveyors: [],
    adminInstructions: 'Two-wheeler third party property survey.',
  },
  {
    id: 'v-110',
    claimId: 'IN98-FRPS-2608-0145',
    time: '01:00 PM',
    insuranceCompany: 'National Insurance',
    insuredName: 'Deepak Shinde',
    insuredPhone: '+91 98888 77665',
    distance: '8.4 km',
    lob: 'Marine',
    status: 'on_time',
    date: '2026-09-09',
    lossLocation: {
      address: 'Container Depot, Nagar-Pune Highway',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      latitude: 19.0800,
      longitude: 74.7200,
    },
    coSurveyors: [],
    adminInstructions: 'Cargo transit damage assessment. Check consignment note.',
  },
  {
    id: 'v-111',
    claimId: 'IN98-FRPS-2608-0146',
    time: '11:00 AM',
    insuranceCompany: 'Reliance General',
    insuredName: 'Meera Rao',
    insuredPhone: '+91 97123 45678',
    distance: '5.0 km',
    lob: 'Fire',
    status: 'completed',
    date: '2026-09-10',
    lossLocation: {
      address: 'Kapda Bazaar, Shop 88',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      latitude: 19.0940,
      longitude: 74.7440,
    },
    coSurveyors: [],
    adminInstructions: 'Commercial stock loss estimation.',
  },
  {
    id: 'v-112',
    claimId: 'IN98-FRPS-2608-0147',
    time: '09:00 AM',
    insuranceCompany: 'Future Generali',
    insuredName: 'Kishore Jadhav',
    insuredPhone: '+91 98450 98765',
    distance: '3.1 km',
    lob: 'Motor',
    status: 'at_risk',
    date: '2026-09-10',
    lossLocation: {
      address: 'Authorized Service Center, Nagar Road',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      latitude: 19.0980,
      longitude: 74.7500,
    },
    coSurveyors: [],
    adminInstructions: 'Disassembled motor parts re-inspection.',
  },
  {
    id: 'v-113',
    claimId: 'IN98-FRPS-2608-0148',
    time: '03:00 PM',
    insuranceCompany: 'Cholamandalam MS',
    insuredName: 'Pooja Kulkarni',
    insuredPhone: '+91 99112 23344',
    distance: '4.8 km',
    lob: 'Home',
    status: 'overdue',
    date: '2026-09-11',
    lossLocation: {
      address: 'Silver Oak Society, Savedi',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      latitude: 19.1150,
      longitude: 74.7490,
    },
    coSurveyors: [],
    adminInstructions: 'Electrical short circuit appraisal.',
  },
  {
    id: 'v-114',
    claimId: 'IN98-FRPS-2608-0149',
    time: '01:00 PM',
    insuranceCompany: 'Shree Insurance Co.',
    insuredName: 'Mahesh Thombare',
    insuredPhone: '+91 98221 12233',
    distance: '2.9 km',
    lob: 'Motor',
    status: 'completed',
    date: '2026-09-12',
    lossLocation: {
      address: 'Bhingar Camp Road',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      latitude: 19.0850,
      longitude: 74.7600,
    },
    coSurveyors: [],
    adminInstructions: 'Windshield crack evaluation.',
  },
  {
    id: 'v-115',
    claimId: 'IN98-FRPS-2608-0150',
    time: '09:00 AM',
    insuranceCompany: 'Universal Sompo',
    insuredName: 'Tanvi Gokhale',
    insuredPhone: '+91 98770 09988',
    distance: '6.4 km',
    lob: 'Health',
    status: 'at_risk',
    date: '2026-09-13',
    lossLocation: {
      address: 'Sai Samarpan Hospital',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      latitude: 19.0910,
      longitude: 74.7470,
    },
    coSurveyors: [],
    adminInstructions: 'Surgical implant cost verification.',
  },
];

export const INITIAL_AVAILABILITY: AvailabilitySetting = {
  startDate: '2026-09-15',
  endDate: '2026-09-18',
  isUnavailable: true,
  notes: 'No new assignments during this period',
};

export const INITIAL_SYNC_STATE: ScheduleSyncState = {
  isConnected: true,
  lastSyncTime: '11:24 AM',
  isSyncing: false,
  scheduleUpdated: true,
  newAssignments: true,
  statusSynced: true,
  messagesSynced: true,
};

export const VISIT_TEMPLATES = [
  {
    time: '09:30 AM',
    endTime: '10:30 AM',
    insuranceCompany: 'Shree Insurance Co.',
    insuredName: 'Ramesh Patel',
    insuredPhone: '+91 98765 43210',
    distance: '2.4 km',
    lob: 'Motor' as const,
    status: 'on_time' as const,
    lossLocation: {
      address: 'Plot No. 124, Near Sai Mandir',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      pincode: '414001',
      latitude: 19.0948,
      longitude: 74.7480,
    },
    coSurveyors: [
      { id: 'cs-1', name: 'Sahil Khan', initials: 'SK', role: 'Lead Surveyor' },
    ],
    adminInstructions: 'Check for previous claim history and capture wide angle photos of impact points.',
    lossType: 'Motor Vehicle Collision & Structural Damage',
    description: 'Front bumper collision with severe impact to radiator housing and structural subframe.',
    insuredEmail: 'ramesh.patel@example.com',
    contactName: 'Anil Verma (Workshop Manager)',
    contactPhone: '+91 97110 88231',
    travelToNext: {
      duration: '35 min',
      distance: '2.4 km',
      trafficCondition: 'normal' as const,
    },
  },
  {
    time: '11:45 AM',
    endTime: '01:00 PM',
    insuranceCompany: 'HDFC ERGO General Insurance',
    insuredName: 'Priya Sharma',
    insuredPhone: '+91 98220 12345',
    distance: '4.8 km',
    lob: 'Home' as const,
    status: 'on_time' as const,
    lossLocation: {
      address: 'Flat 402, Green Meadows, Pipeline Road',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      pincode: '414003',
      latitude: 19.1020,
      longitude: 74.7550,
    },
    coSurveyors: [
      { id: 'cs-2', name: 'Ritesh Jain', initials: 'RJ', role: 'Technical Assessor' },
    ],
    adminInstructions: 'Verify water damage marks on ceiling and electrical conduits.',
    travelToNext: {
      duration: '45 min',
      distance: '5.8 km',
      trafficCondition: 'moderate' as const,
    },
  },
  {
    time: '02:15 PM',
    endTime: '03:30 PM',
    insuranceCompany: 'ICICI Lombard',
    insuredName: 'Kunal Deshmukh',
    insuredPhone: '+91 98234 56789',
    distance: '3.5 km',
    lob: 'Fire' as const,
    status: 'at_risk' as const,
    lossLocation: {
      address: 'Market Yard Godown No. 8',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      pincode: '414001',
      latitude: 19.0950,
      longitude: 74.7450,
    },
    coSurveyors: [],
    adminInstructions: 'Commercial stock loss estimation. SLA approaching in 1 hour.',
    travelToNext: {
      duration: '25 min',
      distance: '3.1 km',
      trafficCondition: 'normal' as const,
    },
  },
  {
    time: '04:15 PM',
    endTime: '05:30 PM',
    insuranceCompany: 'Tata AIG General Insurance',
    insuredName: 'Suresh Kumar',
    insuredPhone: '+91 97654 32190',
    distance: '3.2 km',
    lob: 'Motor' as const,
    status: 'upcoming' as const,
    lossLocation: {
      address: 'City Care Hospital Road, Near Station',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      pincode: '414001',
      latitude: 19.0880,
      longitude: 74.7390,
    },
    coSurveyors: [],
    adminInstructions: 'Inspect vehicle bumper, radiator and headlamp assembly.',
  },
  {
    time: '05:45 PM',
    endTime: '06:45 PM',
    insuranceCompany: 'Bajaj Allianz General Insurance',
    insuredName: 'Vikas Patil',
    insuredPhone: '+91 98901 23456',
    distance: '4.0 km',
    lob: 'Health' as const,
    status: 'completed' as const,
    lossLocation: {
      address: 'Noble Hospital, Savedi',
      city: 'Ahmednagar',
      state: 'Maharashtra',
      pincode: '414003',
      latitude: 19.1120,
      longitude: 74.7480,
    },
    coSurveyors: [],
    adminInstructions: 'Collect indoor admission case papers and itemized pharmacy bills.',
  },
];

export function generateMockVisitsForDate(dateStr: string, countOverride?: number): VisitItem[] {
  const d = dayjs(dateStr);
  const dayOfWeek = d.day(); // 0 is Sun, 1 is Mon...
  // Pick how many visits based on day of week:
  // Mon: 3, Tue: 2, Wed: 4, Thu: 3, Fri: 2, Sat: 1, Sun: 1
  const count = countOverride !== undefined ? countOverride : (
    dayOfWeek === 1 ? 3 :
      dayOfWeek === 2 ? 2 :
        dayOfWeek === 3 ? 4 :
          dayOfWeek === 4 ? 3 :
            dayOfWeek === 5 ? 2 :
              dayOfWeek === 6 ? 1 : 1
  );

  const cleanDate = d.format('YYYYMMDD');
  return Array.from({ length: Math.min(count, VISIT_TEMPLATES.length) }, (_, i) => {
    const templateIndex = (dayOfWeek * 2 + i) % VISIT_TEMPLATES.length;
    const template = VISIT_TEMPLATES[templateIndex];
    return {
      ...template,
      id: `v-${cleanDate}-${i + 1}`,
      claimId: `IN98-FRPS-${cleanDate}-${String(100 + i + 1).padStart(4, '0')}`,
      date: dateStr,
    };
  });
}

export function getInitialMockVisits(): VisitItem[] {
  const visits: VisitItem[] = [...SCHEDULE_MOCK_VISITS];

  // Pre-generate for current week, previous week, and next week
  const today = dayjs();
  const currentDayOfWeek = today.day();
  const mondayOffset = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
  const monday = today.add(mondayOffset, 'day');

  // Pre-generate 3 weeks centered on current week
  for (let offset = -7; offset <= 14; offset++) {
    const dStr = monday.add(offset, 'day').format('YYYY-MM-DD');
    if (!visits.some((v) => v.date === dStr)) {
      visits.push(...generateMockVisitsForDate(dStr));
    }
  }

  return visits;
}
