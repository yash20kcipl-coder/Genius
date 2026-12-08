export interface TodaySurveyItem {
  id: string;
  time: string;
  distance: string;
  companyName: string;
  pinColor: string;
  contactPerson: string;
  claimId: string;
  status: 'on_time' | 'upcoming' | 'delayed';
  statusLabel: string;
  category: 'Motor' | 'Home' | 'Health' | 'Property';
  categoryBg: string;
  categoryTextColor: string;
  categoryBorder?: string;
}

export interface TodaySurveyScheduleData {
  date: string; // e.g. "Mon, 7 Sep 2026"
  surveys: TodaySurveyItem[];
}

export const TODAY_SURVEY_MOCK_DATA: TodaySurveyScheduleData = {
  date: 'Mon, 7 Sep 2026',
  surveys: [
    {
      id: '1',
      time: '10:30 AM',
      distance: '2.4 km',
      companyName: 'Shree Insurance Co.',
      pinColor: '#2563EB',
      contactPerson: 'Ramesh Patel',
      claimId: 'IN98-FRPS-2608-0136',
      status: 'on_time',
      statusLabel: 'On time',
      category: 'Motor',
      categoryBg: '#2563EB',
      categoryTextColor: '#FFFFFF',
      categoryBorder: '#2563EB',
    },
    {
      id: '2',
      time: '12:15 PM',
      distance: '5.8 km',
      companyName: 'ABC General Insurance',
      pinColor: '#334155',
      contactPerson: 'Priya Sharma',
      claimId: 'IN98-AGRI-2608-0712',
      status: 'on_time',
      statusLabel: 'On time',
      category: 'Home',
      categoryBg: '#FEF3C7',
      categoryTextColor: '#D97706',
      categoryBorder: '#FBBF24',
    },
    {
      id: '3',
      time: '03:00 PM',
      distance: '3.2 km',
      companyName: 'Oriental Insurance',
      pinColor: '#2563EB',
      contactPerson: 'Suresh Kumar',
      claimId: 'IN98-ORNT-2608-0654',
      status: 'upcoming',
      statusLabel: 'Upcoming',
      category: 'Health',
      categoryBg: '#EDE9FE',
      categoryTextColor: '#7C3AED',
      categoryBorder: '#DDD6FE',
    },
  ],
};
