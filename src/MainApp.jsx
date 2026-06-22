// MainApp.jsx
import React, { useState } from 'react';
import App from './App';
import Mentor from './Mentor';
import { useFirestoreState } from './firebase'; // ✅ named export from firebase.js

// ─── Default shared data ─────────────────────────────────────────────────────
const defaultStudentData = {
  cgpa: '8.42',
  attendance: '82%',
  internalAvg: '8.8/10',
  tasksPending: 3,
  examsUpcoming: 2,
};

const defaultMarks = [
  {
    name: 'Digital Signal Processing',
    instructor: 'Dr. Deepa K.',
    assignments: '9/10', t1: '36/40', t2: '38/40',
    attendancePct: '5/5', combined: '88/100', percentage: 88, grade: 'A',
  },
  {
    name: 'Microcontrollers & Embedded Systems Architecture',
    instructor: 'Prof. Hari Prasad',
    assignments: '10/10', t1: '39/40', t2: '40/40',
    attendancePct: '5/5', combined: '94/100', percentage: 94, grade: 'A+',
  },
  {
    name: 'Linear Integrated Circuits Design',
    instructor: 'Prof. Mary Gomez',
    assignments: '8/10', t1: '28/40', t2: '30/40',
    attendancePct: '4/5', combined: '70/100', percentage: 70, grade: 'B+',
  },
];

const defaultPerformanceHistory = [
  { code: 'EC302', name: 'Digital Communication Systems',        semester: 'Semester 6', credits: 4, grade: 'A'  },
  { code: 'EC304', name: 'VLSI System Architecture Design',      semester: 'Semester 6', credits: 4, grade: 'A+' },
  { code: 'EC306', name: 'Antenna & Wave Propagation',           semester: 'Semester 6', credits: 3, grade: 'B+' },
  { code: 'EC332', name: 'Microcontroller & Embedded Systems Lab',semester: 'Semester 6', credits: 1, grade: 'O'  },
  { code: 'EC301', name: 'Digital Signal Processing',            semester: 'Semester 5', credits: 4, grade: 'A'  },
  { code: 'EC303', name: 'Microcontrollers & Embedded Systems',  semester: 'Semester 5', credits: 4, grade: 'A+' },
  { code: 'EC305', name: 'Linear Integrated Circuits',           semester: 'Semester 5', credits: 3, grade: 'B+' },
  { code: 'EC331', name: 'Digital Signal Processing Lab',        semester: 'Semester 5', credits: 1, grade: 'O'  },
  { code: 'MA202', name: 'Linear Algebra & Random Processes',    semester: 'Semester 4', credits: 4, grade: 'B'  },
  { code: 'EC202', name: 'Signals & Systems',                    semester: 'Semester 4', credits: 4, grade: 'A'  },
];

const defaultTimetable = {
  academic: [
    { time: '09:00 AM - 10:00 AM', subject: 'Digital Signal Processing',                location: 'Room 302 • Dr. Deepa K.'        },
    { time: '10:15 AM - 11:15 AM', subject: 'Microcontrollers & Systems Architecture',  location: 'Room 304 • Prof. Hari Prasad'    },
    { time: '11:30 AM - 12:30 PM', subject: 'Linear Integrated Circuits',               location: 'Systems Lab 2 • Prof. Mary Gomez' },
  ],
  exam: [
    { time: 'June 24, 2026 • 09:30 AM', subject: 'EC302 - Digital Communication Systems', location: 'Convocation Hall A' },
    { time: 'June 26, 2026 • 09:30 AM', subject: 'EC304 - VLSI System Architecture',      location: 'Convocation Hall B' },
  ],
};

const defaultLabRecords = [
  {
    name: 'Advanced Embedded Systems Interfacing Lab',
    instructor: 'Prof. Hari Prasad',
    experiments: [
      { name: 'Experiment 1: Architecture Clock Configuration', status: 'Submitted'    },
      { name: 'Experiment 2: Dual Timer Synchronous Counter',   status: 'Under Review' },
      { name: 'Experiment 3: Multiprocessor Signal Pipeline',   status: 'Pending Task' },
    ],
  },
];

const defaultLeaveRequests = [
  {
    id: '#LV-98420', type: 'Medical Leave',
    from: 'June 10, 2026', to: 'June 12, 2026', appliedOn: 'June 09, 2026',
    reason: 'Fever and viral infection. Medical certificate attached.',
    status: 'Approved',
  },
  {
    id: '#LV-96112', type: 'Duty Leave',
    from: 'June 18, 2026', to: 'June 19, 2026', appliedOn: 'June 14, 2026',
    reason: 'Selected as department representative for IEEE National Symposium at IIT Bombay.',
    status: 'Pending Audit',
  },
];

const defaultDocumentRequests = [
  { id: '#DOC-1025', docName: 'Bonafide Certificate',    requestedOn: 'June 15, 2026', status: 'Available',   docLink: '' },
  { id: '#DOC-0981', docName: 'Grade Transcript',        requestedOn: 'June 18, 2026', status: 'Processing',  docLink: '' },
  { id: '#DOC-1031', docName: 'Fee Structure',           requestedOn: 'June 20, 2026', status: 'Pending',     docLink: '' },
];

const defaultMentorRequests = [
  { slot: 'Monday 02:00 PM',    requestedOn: 'June 19, 2026', status: 'Pending'   },
  { slot: 'Wednesday 11:30 AM', requestedOn: 'June 17, 2026', status: 'Confirmed' },
];

const defaultNotices = [
  {
    headline: 'CRITICAL: Semester 6 Final Lab Registration Deadline',
    category: 'Examination',
    timestamp: 'June 20, 2026',
    details: 'All students must submit practical log indexes before terminal evaluation closes.',
    crucial: true,
  },
  {
    headline: 'Placement Drive: Core Hardware Systems Inc.',
    category: 'Placement',
    timestamp: 'June 18, 2026',
    details: 'Minimum 7.5 CGPA required. No active backlogs. Register on the placement portal.',
    crucial: false,
  },
  {
    headline: 'Annual Campus Technical Exhibition',
    category: 'Events',
    timestamp: 'June 15, 2026',
    details: 'Departments are requested to compile prototype lists for project showcasing.',
    crucial: false,
  },
];

const defaultLibraryResources = [];

// ─────────────────────────────────────────────────────────────────────────────
export default function MainApp() {
  const [activePortal, setActivePortal] = useState('choice'); // 'choice' | 'student' | 'mentor'

  // ─── Shared Firestore-backed state ───────────────────────────────────────
  // Each of these syncs live across both portals via Firestore.
  const [studentData,       setStudentData]       = useFirestoreState('studentData',       defaultStudentData);
  const [marks,             setMarks]             = useFirestoreState('marks',             defaultMarks);
  const [performanceHistory,setPerformanceHistory]= useFirestoreState('performanceHistory',defaultPerformanceHistory);
  const [timetable,         setTimetable]         = useFirestoreState('timetable',         defaultTimetable);
  const [labRecords,        setLabRecords]        = useFirestoreState('labRecords',        defaultLabRecords);
  const [hallTicketLink,    setHallTicketLink]    = useFirestoreState('hallTicketLink',    '');
  const [leaveRequests,     setLeaveRequests]     = useFirestoreState('leaveRequests',     defaultLeaveRequests);
  const [documentRequests,  setDocumentRequests]  = useFirestoreState('documentRequests',  defaultDocumentRequests);
  const [mentorRequests,    setMentorRequests]    = useFirestoreState('mentorRequests',    defaultMentorRequests);
  const [notices,           setNotices]           = useFirestoreState('notices',           defaultNotices);
  const [libraryResources,  setLibraryResources]  = useFirestoreState('libraryResources',  defaultLibraryResources);

  const sharedProps = {
    studentData, setStudentData,
    marks, setMarks,
    performanceHistory, setPerformanceHistory,
    timetable, setTimetable,
    labRecords, setLabRecords,
    hallTicketLink, setHallTicketLink,
    leaveRequests, setLeaveRequests,
    documentRequests, setDocumentRequests,
    mentorRequests, setMentorRequests,
    notices, setNotices,
    libraryResources, setLibraryResources,
  };

  // ─── Portal selection screen ──────────────────────────────────────────────
  if (activePortal === 'choice') {
    return (
      <div style={{
        minHeight: '100vh', backgroundColor: '#F8FAFC',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', padding: '24px',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#0F172A', margin: '0 0 12px', letterSpacing: '-0.8px' }}>
            Toc H Academic Portal
          </h1>
          <p style={{ color: '#64748B', fontSize: '16px', margin: 0 }}>
            Toc H Institute of Science & Technology
          </p>
        </div>
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '600px' }}>
          {[
            { icon: '🎓', title: 'Student Hub', desc: 'View your dashboard, marks, timetable, and more.', portal: 'student', accent: '#E9D5B5' },
            { icon: '👩‍🏫', title: 'Mentor Hub', desc: 'Manage student records, approvals, and notices.', portal: 'mentor', accent: '#C7D7F5' },
          ].map(item => (
            <div
              key={item.portal}
              onClick={() => setActivePortal(item.portal)}
              style={{
                backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '20px',
                padding: '40px 32px', cursor: 'pointer', textAlign: 'center', width: '240px',
                boxShadow: '0 4px 16px rgba(15,23,42,0.04)', transition: 'box-shadow 0.2s ease',
              }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 32px rgba(15,23,42,0.1)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(15,23,42,0.04)'}
            >
              <div style={{
                width: '64px', height: '64px', backgroundColor: item.accent, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '28px', margin: '0 auto 20px',
              }}>{item.icon}</div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0F172A', margin: '0 0 8px' }}>{item.title}</h3>
              <p style={{ color: '#64748B', fontSize: '13px', margin: 0, lineHeight: '1.5' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activePortal === 'student') {
    return (
      <App
        {...sharedProps}
        onLogout={() => setActivePortal('choice')}
        onSwitchToMentor={() => setActivePortal('mentor')}
      />
    );
  }

  if (activePortal === 'mentor') {
    return (
      <Mentor
        {...sharedProps}
        onBackToPortal={() => setActivePortal('choice')}
        onLogout={() => setActivePortal('choice')}
      />
    );
  }

  return null;
}