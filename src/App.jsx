// App.jsx  —  Student Hub with Firebase Authentication (Complete Version)
import React, { useState, useEffect } from 'react';
import { auth } from './firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';

export default function App({
  onLogout, onSwitchToMentor,
  studentData, setStudentData,
  marks,
  performanceHistory,
  timetable,
  labRecords,
  hallTicketLink,
  leaveRequests, setLeaveRequests,
  documentRequests, setDocumentRequests,
  mentorRequests, setMentorRequests,
  notices,
  libraryResources,
}) {
  // ─── Firebase Auth ────────────────────────────────────────────────────────
  const [user, setUser]                   = useState(null);
  const [authLoading, setAuthLoading]     = useState(true);
  const [authView, setAuthView]           = useState('login');
  const [authEmail, setAuthEmail]         = useState('');
  const [authPassword, setAuthPassword]   = useState('');
  const [authConfirm, setAuthConfirm]     = useState('');
  const [authError, setAuthError]         = useState('');
  const [authBusy, setAuthBusy]           = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => {
      setUser(u);
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  const handleLogin = async () => {
    if (!authEmail.trim() || !authPassword.trim()) { setAuthError('Enter email and password.'); return; }
    setAuthBusy(true); setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, authEmail.trim(), authPassword);
    } catch (e) { setAuthError(firebaseErrMsg(e.code)); }
    setAuthBusy(false);
  };

  const handleRegister = async () => {
    if (!authEmail.trim() || !authPassword.trim()) { setAuthError('Enter email and password.'); return; }
    if (authPassword !== authConfirm) { setAuthError('Passwords do not match.'); return; }
    if (authPassword.length < 6) { setAuthError('Password must be at least 6 characters.'); return; }
    setAuthBusy(true); setAuthError('');
    try {
      await createUserWithEmailAndPassword(auth, authEmail.trim(), authPassword);
    } catch (e) { setAuthError(firebaseErrMsg(e.code)); }
    setAuthBusy(false);
  };

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    onLogout();
  };

  function firebaseErrMsg(code) {
    const map = {
      'auth/email-already-in-use': 'This email is already registered.',
      'auth/invalid-email':        'Invalid email address.',
      'auth/user-not-found':       'No account found with this email.',
      'auth/wrong-password':       'Incorrect password.',
      'auth/weak-password':        'Password is too weak.',
      'auth/too-many-requests':    'Too many attempts. Try again later.',
      'auth/invalid-credential':   'Incorrect email or password.',
    };
    return map[code] || 'Something went wrong. Please try again.';
  }

  // ─── UI state ─────────────────────────────────────────────────────────────
  const [isMenuOpen, setIsMenuOpen]                   = useState(false);
  const [currentView, setCurrentView]                 = useState('dashboard');
  const [isProfileDropdownOpen, setIsProfileDropdown] = useState(false);
  const [selectedSemester, setSelectedSemester]       = useState('Semester 6');
  const [isDarkMode, setIsDarkMode]                   = useState(false);
  const [showSaveNotification, setShowSaveNotification] = useState(false);
  const [timetableMode, setTimetableMode]             = useState('academic');
  const [leaveCategory, setLeaveCategory]             = useState('Medical Leave');
  const [leaveFrom, setLeaveFrom]                     = useState('');
  const [leaveTo, setLeaveTo]                         = useState('');
  const [leaveReason, setLeaveReason]                 = useState('');
  const [noticeTab, setNoticeTab]                     = useState('All');
  const [hasUnsavedChanges, setHasUnsavedChanges]     = useState(false);

  // ─── Extended Profile Form (restored from before) ─────────────────────────
  const [profileForm, setProfileForm] = useState({
    fullName: 'Alex Mercer',
    gender: 'Male',
    dob: '2004-05-14',
    bloodGroup: 'O+ve',
    nationality: 'Indian',
    religion: '',
    category: '',
    idMark1: 'Scar on right index finger near knuckle joint',
    idMark2: 'Subtle mole close to left collarbone',
    personalEmail: 'alex.mercer.dev@gmail.com',
    mobile: '+91 98456 71230',
    altMobile: '+91 94471 23456',
    whatsApp: '+91 98456 71230',
    preferredComm: 'Email',
    // Permanent Address
    permHouse: 'Mercer Villa, 42B Block',
    permStreet: 'Toc H Road, Vyttila P.O.',
    permLandmark: 'Near Metro Rail Pillar 405',
    permCity: 'Kochi',
    permDistrict: 'Ernakulam',
    permState: 'Kerala',
    permPin: '682019',
    // Current Address
    currHouse: 'Mercer Villa, 42B Block',
    currStreet: 'Toc H Road, Vyttila P.O.',
    currLandmark: 'Near Metro Rail Pillar 405',
    currCity: 'Kochi',
    currDistrict: 'Ernakulam',
    currState: 'Kerala',
    currPin: '682019',
    sameAsPermanent: true,
    // Family Details
    fatherName: 'John Mercer',
    fatherOcc: 'Business Executive',
    fatherPhone: '+91 94470 01122',
    fatherEmail: 'john.mercer@gmail.com',
    motherName: 'Mary Mercer',
    motherOcc: 'Engineering Professor',
    motherPhone: '+91 94473 34455',
    motherEmail: 'mary.mercer@gmail.com',
    guardianName: '',
    guardianRel: '',
    guardianOcc: '',
    guardianPhone: '',
    guardianEmail: '',
    // Emergency Contact
    emergencyName: 'John Mercer',
    emergencyRel: 'Father',
    emergencyPhone: '+91 94470 01122',
    emergencyAltPhone: '+91 94473 34455',
    emergencyEmail: 'john.mercer@gmail.com',
    emergencyAddress: 'Mercer Villa, Toc H Road, Vyttila, Kochi, Kerala',
    // Security
    currPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactorEnabled: true,
    // Preferences
    prefLanguage: 'English',
    alertAcademic: true,
    alertExam: true,
    alertAttendance: true,
    alertMentor: true,
    alertGeneral: true,
    accessLargerText: false,
    accessHighContrast: false,
    accessReducedMotion: false,
  });

  // ─── Background scroll lock ───────────────────────────────────────────────
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isMenuOpen]);

  // ─── Address sync (restored from before) ──────────────────────────────────
  useEffect(() => {
    if (profileForm.sameAsPermanent) {
      setProfileForm(prev => ({
        ...prev,
        currHouse: prev.permHouse,
        currStreet: prev.permStreet,
        currLandmark: prev.permLandmark,
        currCity: prev.permCity,
        currDistrict: prev.permDistrict,
        currState: prev.permState,
        currPin: prev.permPin,
      }));
    }
  }, [
    profileForm.sameAsPermanent,
    profileForm.permHouse,
    profileForm.permStreet,
    profileForm.permLandmark,
    profileForm.permCity,
    profileForm.permDistrict,
    profileForm.permState,
    profileForm.permPin,
  ]);

  // ─── Student static info ──────────────────────────────────────────────────
  const student = {
    name: 'Alex Mercer',
    dept: 'Electronics & Communication Engineering',
    roll: 'TOC2024EC05',
    inst: 'Toc H Institute of Science & Technology',
    cgpa:         studentData?.cgpa         || '8.42',
    attendance:   studentData?.attendance   || '82%',
    internalAvg:  studentData?.internalAvg  || '8.8/10',
    tasksPending: studentData?.tasksPending || 3,
    examsUpcoming:studentData?.examsUpcoming|| 2,
    regNo: '24ECE0982',
    acadYear: '2024 - 2028',
    univEmail: 'alexmercer@toch.edu.in',
    admissionNo: 'TOC-2024-873',
    batch: 'ECE Alpha Batch',
    admissionDate: 'August 12, 2024',
    advisor: 'Dr. Renu Varghese',
    tutor: 'Prof. Hari Prasad',
  };

  // ─── Theme ────────────────────────────────────────────────────────────────
  const T = {
    bg:            isDarkMode ? '#0F172A' : '#F8FAFC',
    surface:       isDarkMode ? '#1E293B' : '#FFFFFF',
    cardBg:        isDarkMode ? '#1E293B' : '#F6EFE2',
    cardBorder:    isDarkMode ? 'rgba(233,213,181,0.12)' : 'rgba(233,213,181,0.7)',
    textPrimary:   isDarkMode ? '#F8FAFC' : '#0F172A',
    textSecondary: isDarkMode ? '#94A3B8' : '#475569',
    border:        isDarkMode ? '#334155' : '#E2E8F0',
    navBg:         isDarkMode ? '#1E293B' : '#FFFFFF',
    progressTrack: isDarkMode ? '#334155' : 'rgba(15,23,42,0.08)',
  };

  // ─── View helpers ─────────────────────────────────────────────────────────
  const isProfileView      = currentView.startsWith('profile-');
  const isAcademicOpsView  = ['dashboard','internal-marks','timetable','labs','hall-ticket'].includes(currentView);
  const isStudentAdminView = ['leave','documents'].includes(currentView);
  const isCampusView       = ['library','mentor'].includes(currentView);
  const isNoticesView      = currentView === 'notices';

  const nav = (id) => { setCurrentView(id); setIsMenuOpen(false); };

  // ─── SGPA calculation ─────────────────────────────────────────────────────
  const semRecords = (performanceHistory || []).filter(r => r.semester === selectedSemester);
  const pointsMap  = { O:10,'A+':9,A:8,'B+':7,B:6,C:5,F:0 };
  let semC = 0, semP = 0;
  semRecords.forEach(r => { semC += r.credits; semP += r.credits * (pointsMap[r.grade] || 0); });
  const calculatedSGPA = semC > 0 ? (semP / semC).toFixed(2) : '0.00';

  // ─── Password strength (restored from before) ─────────────────────────────
  const evaluatePasswordStrength = () => {
    if (!profileForm.newPassword) return { txt: 'Empty', color: '#64748B' };
    if (profileForm.newPassword.length < 6) return { txt: 'Weak', color: '#EF4444' };
    if (profileForm.newPassword.length < 10) return { txt: 'Medium Strength', color: '#F59E0B' };
    return { txt: 'Strong Password', color: '#22C55E' };
  };
  const pwStrength = evaluatePasswordStrength();

  // ─── Shared style helpers ─────────────────────────────────────────────────
  const inp = (extra = {}) => ({
    width: '100%', padding: '10px 14px', fontSize: '14px', borderRadius: '8px',
    border: `1px solid ${T.border}`, backgroundColor: T.bg, color: T.textPrimary,
    boxSizing: 'border-box', outline: 'none', ...extra,
  });
  const lbl = {
    fontSize: '11px', fontWeight: '700', textTransform: 'uppercase',
    letterSpacing: '0.4px', color: T.textSecondary, display: 'block', marginBottom: '6px',
  };
  const card = (extra = {}) => ({
    backgroundColor: T.surface, border: `1px solid ${T.border}`,
    borderRadius: '20px', padding: '32px', ...extra,
  });

  // ─── Form change handler ──────────────────────────────────────────────────
  const handleFormChange = (field, value) => {
    setProfileForm(prev => ({ ...prev, [field]: value }));
    setHasUnsavedChanges(true);
  };

  const saveProfileChanges = () => {
    setHasUnsavedChanges(false);
    setShowSaveNotification(true);
    setTimeout(() => setShowSaveNotification(false), 4000);
  };

  // ─── Actions ──────────────────────────────────────────────────────────────
  const submitLeave = () => {
    if (!leaveFrom || !leaveTo || !leaveReason.trim()) { alert('Please fill in all fields.'); return; }
    const newReq = {
      id: `#LV-${Math.floor(10000 + Math.random() * 90000)}`,
      type: leaveCategory, from: leaveFrom, to: leaveTo,
      appliedOn: new Date().toLocaleDateString('en-IN', { month:'long', day:'numeric', year:'numeric' }),
      reason: leaveReason, status: 'Pending Audit',
    };
    setLeaveRequests(prev => [...(prev || []), newReq]);
    setLeaveFrom(''); setLeaveTo(''); setLeaveReason('');
    alert('Leave application submitted! Your mentor will review it shortly.');
  };

  const requestDoc = (docName) => {
    const newReq = {
      id: `#DOC-${Math.floor(1000 + Math.random() * 9000)}`,
      docName,
      requestedOn: new Date().toLocaleDateString('en-IN', { month:'long', day:'numeric', year:'numeric' }),
      status: 'Pending',
      docLink: '',
    };
    setDocumentRequests(prev => [...(prev || []), newReq]);
    alert(`Request for "${docName}" sent to your mentor.`);
  };

  const requestMentorSlot = (slot) => {
    const already = (mentorRequests || []).find(r => r.slot === slot && r.status === 'Pending');
    if (already) { alert('You already have a pending request for this slot.'); return; }
    setMentorRequests(prev => [...(prev || []), {
      slot,
      requestedOn: new Date().toLocaleDateString('en-IN', { month:'long', day:'numeric', year:'numeric' }),
      status: 'Pending',
    }]);
    alert(`Meeting request sent for "${slot}". Awaiting mentor confirmation.`);
  };

  // ─── Loading spinner ──────────────────────────────────────────────────────
  if (authLoading) {
    return (
      <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', backgroundColor: T.bg }}>
        <div style={{ width:'40px', height:'40px', border:'4px solid #E2E8F0', borderTop:'4px solid #E9D5B5', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ─── Auth screen ──────────────────────────────────────────────────────────
  if (!user) {
    return (
      <div style={{ minHeight:'100vh', backgroundColor:T.bg, display:'flex', alignItems:'center', justifyContent:'center', padding:'24px', fontFamily:'-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif' }}>
        <div style={{ width:'100%', maxWidth:'420px', backgroundColor:T.surface, borderRadius:'24px', padding:'40px 36px', border:`1px solid ${T.border}`, boxShadow:'0 8px 40px rgba(15,23,42,0.08)' }}>
          <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:'8px' }}>
            <button onClick={() => setIsDarkMode(!isDarkMode)} style={{ background:'none', border:'none', fontSize:'18px', cursor:'pointer' }}>{isDarkMode ? '☀️' : '🌙'}</button>
          </div>
          <div style={{ textAlign:'center', marginBottom:'32px' }}>
            <div style={{ width:'64px', height:'64px', backgroundColor:'#E9D5B5', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'28px', margin:'0 auto 16px' }}>🎓</div>
            <h2 style={{ fontSize:'22px', fontWeight:'800', color:T.textPrimary, margin:'0 0 6px', letterSpacing:'-0.5px' }}>
              {authView === 'login' ? 'Student Portal' : 'Create Account'}
            </h2>
            <p style={{ color:T.textSecondary, fontSize:'13px', margin:0 }}>Toc H Institute of Science & Technology</p>
          </div>
          {authError && (
            <div style={{ backgroundColor:'#FEE2E2', border:'1px solid #FECACA', borderRadius:'8px', padding:'10px 14px', marginBottom:'16px', fontSize:'13px', color:'#DC2626', fontWeight:'500' }}>
              ⚠ {authError}
            </div>
          )}
          <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
            <div>
              <label style={lbl}>Email Address</label>
              <input type="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} placeholder="yourname@email.com" style={inp()} onKeyDown={e => { if (e.key === 'Enter' && authView === 'login') handleLogin(); }} />
            </div>
            <div>
              <label style={lbl}>Password</label>
              <input type="password" value={authPassword} onChange={e => setAuthPassword(e.target.value)} placeholder="Enter your password" style={inp()} onKeyDown={e => { if (e.key === 'Enter' && authView === 'login') handleLogin(); }} />
            </div>
            {authView === 'register' && (
              <div>
                <label style={lbl}>Confirm Password</label>
                <input type="password" value={authConfirm} onChange={e => setAuthConfirm(e.target.value)} placeholder="Re-enter your password" style={inp()} />
                {authConfirm && authPassword !== authConfirm && (
                  <p style={{ margin:'6px 0 0', fontSize:'11px', color:'#EF4444', fontWeight:'600' }}>Passwords do not match.</p>
                )}
              </div>
            )}
            <button onClick={authView === 'login' ? handleLogin : handleRegister} disabled={authBusy}
              style={{ backgroundColor: authBusy ? '#CBD5E1' : '#E9D5B5', color:'#0F172A', border:'none', borderRadius:'10px', padding:'13px', fontSize:'14px', fontWeight:'700', cursor: authBusy ? 'not-allowed' : 'pointer', marginTop:'4px' }}>
              {authBusy ? 'Please wait…' : authView === 'login' ? 'Sign In →' : 'Create Account →'}
            </button>
            {authView === 'login' && (
              <div style={{ textAlign:'right', marginTop:'-8px' }}>
                <button onClick={() => alert('Contact your department admin to reset your password.')}
                  style={{ background:'none', border:'none', fontSize:'12px', color:T.textSecondary, cursor:'pointer', padding:0 }}>Forgot password?</button>
              </div>
            )}
            <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
              <div style={{ flex:1, height:'1px', backgroundColor:T.border }} />
              <span style={{ fontSize:'11px', color:T.textSecondary, fontWeight:'500' }}>OR</span>
              <div style={{ flex:1, height:'1px', backgroundColor:T.border }} />
            </div>
            <p style={{ textAlign:'center', margin:0, fontSize:'12px', color:T.textSecondary }}>
              {authView === 'login' ? (
                <>New student? <button onClick={() => { setAuthView('register'); setAuthError(''); }} style={{ background:'none', border:'none', fontSize:'12px', fontWeight:'700', color:T.textPrimary, cursor:'pointer', padding:0, textDecoration:'underline' }}>Register here</button></>
              ) : (
                <>Already have an account? <button onClick={() => { setAuthView('login'); setAuthError(''); }} style={{ background:'none', border:'none', fontSize:'12px', fontWeight:'700', color:T.textPrimary, cursor:'pointer', padding:0, textDecoration:'underline' }}>Sign in</button></>
              )}
            </p>
            <button onClick={onLogout} style={{ background:'none', border:'none', fontSize:'12px', color:T.textSecondary, cursor:'pointer', textAlign:'center', marginTop:'-4px' }}>← Back to Portal Selection</button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Profile banner (enhanced version from before) ────────────────────────
  const renderProfileBanner = () => (
    <div style={{ backgroundColor:T.cardBg, border:`1px solid ${T.cardBorder}`, borderRadius:'20px', padding:'32px', marginBottom:'32px', boxShadow:'0 4px 16px rgba(15,23,42,0.04)' }}>
      <div style={{ display:'flex', gap:'32px', alignItems:'flex-start', flexWrap:'wrap' }}>
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'10px' }}>
          <div style={{ width:'90px', height:'90px', borderRadius:'50%', backgroundColor:'#E9D5B5', color:'#0F172A', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'36px', fontWeight:'800' }}>{student.name[0]}</div>
          <button style={{ background:'none', border:'none', fontSize:'12px', fontWeight:'600', cursor:'pointer', textDecoration:'underline', color:T.textSecondary }}
            onClick={() => alert('Choose an image from your device...')}>📷 Change Photo</button>
        </div>
        <div style={{ flex:1, minWidth:'240px' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'12px', flexWrap:'wrap' }}>
            <h2 style={{ fontSize:'24px', fontWeight:'700', color:T.textPrimary, margin:0 }}>{profileForm.fullName}</h2>
            <span style={{ padding:'4px 10px', borderRadius:'20px', fontSize:'12px', fontWeight:'600', backgroundColor:'#22C55E20', color:'#22C55E', border:'1px solid #22C55E40' }}>Active Student</span>
          </div>
          <p style={{ fontSize:'14px', color:T.textSecondary, margin:'4px 0 0' }}>{student.dept} • {selectedSemester}</p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'10px', marginTop:'16px', fontSize:'13px' }}>
            <span style={{ color:T.textSecondary }}><b style={{ color:T.textPrimary }}>Register No:</b> {student.regNo}</span>
            <span style={{ color:T.textSecondary }}><b style={{ color:T.textPrimary }}>Roll Number:</b> {student.roll}</span>
            <span style={{ color:T.textSecondary }}><b style={{ color:T.textPrimary }}>Academic Year:</b> {student.acadYear}</span>
            <span style={{ color:T.textSecondary }}><b style={{ color:T.textPrimary }}>University Email:</b> {student.univEmail}</span>
          </div>
          <div style={{ marginTop:'20px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'12px', marginBottom:'6px', fontWeight:'600', color:T.textSecondary }}>
              <span>Profile Completion</span><span>85%</span>
            </div>
            <div style={{ borderRadius:'4px', overflow:'hidden', height:'8px', backgroundColor:T.progressTrack }}>
              <div style={{ height:'100%', width:'85%', backgroundColor:'#22C55E', borderRadius:'4px' }} />
            </div>
            <p style={{ margin:'6px 0 0', fontSize:'11px', color:'#F59E0B', fontWeight:'500' }}>
              * Fill in your remaining optional info to achieve 100% profile setup.
            </p>
          </div>
        </div>
      </div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:'24px', paddingTop:'24px', borderTop:`1px solid ${T.border}`, flexWrap:'wrap', gap:'16px' }}>
        <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
          <button onClick={saveProfileChanges} disabled={!hasUnsavedChanges}
            style={{ backgroundColor: hasUnsavedChanges ? '#E9D5B5' : '#CBD5E1', color:'#0F172A', border:'none', borderRadius:'10px', padding:'10px 20px', fontSize:'14px', fontWeight:'600', cursor: hasUnsavedChanges ? 'pointer' : 'not-allowed' }}>
            Save Changes
          </button>
          <button onClick={() => setHasUnsavedChanges(false)} disabled={!hasUnsavedChanges}
            style={{ backgroundColor:T.surface, border:`1px solid ${T.border}`, color:T.textPrimary, borderRadius:'10px', padding:'10px 20px', fontSize:'14px', cursor:'pointer' }}>
            Cancel
          </button>
        </div>
        <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
          <button onClick={() => alert('Downloading ID Card copy...')}
            style={{ backgroundColor:T.surface, border:`1px solid ${T.border}`, color:T.textPrimary, borderRadius:'8px', padding:'8px 14px', fontSize:'13px', fontWeight:'500', cursor:'pointer' }}>
            Download Student ID
          </button>
          <button onClick={() => window.print()}
            style={{ backgroundColor:T.surface, border:`1px solid ${T.border}`, color:T.textPrimary, borderRadius:'8px', padding:'8px 14px', fontSize:'13px', fontWeight:'500', cursor:'pointer' }}>
            Print Profile
          </button>
        </div>
      </div>
    </div>
  );

  // ─── Main view router ─────────────────────────────────────────────────────
  const renderView = () => {
    const stateList = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];
    const districtList = ['Alappuzha','Pathanamthitta','Kollam','Thiruvananthapuram','Palakkad','Thrissur','Ernakulam','Idukki','Kottayam','Kasaragod','Kannur','Wayanad','Kozhikode','Malappuram'];

    switch (currentView) {
      // ══════════════════════════════════════════════════════════════════════
      // DASHBOARD
      // ══════════════════════════════════════════════════════════════════════
      case 'dashboard':
        return (
          <div>
            <div style={card({ marginBottom:'32px' })}>
              <h2 style={{ fontSize:'24px', fontWeight:'700', color:T.textPrimary, margin:'0 0 6px', letterSpacing:'-0.5px' }}>Hello, {student.name} 👋</h2>
              <p style={{ fontSize:'14px', color:T.textSecondary, margin:'0 0 4px' }}>{student.dept} • Roll No: {student.roll}</p>
              <p style={{ fontSize:'12px', color:T.textSecondary, margin:0 }}>{student.inst}</p>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:'24px', marginBottom:'32px' }}>
              {[
                { label:'Attendance',      value:student.attendance,             sub:'✓ Above Threshold',  c:'#22C55E' },
                { label:'Internal Average',value:student.internalAvg,            sub:'Current Term',       c:T.textSecondary },
                { label:'Active Tasks',    value:`${student.tasksPending} Assignments`, sub:'⏳ Action Required', c:'#EF4444' },
                { label:'CGPA',            value:student.cgpa,                   sub:'University Scale',   c:'#38BDF8' },
              ].map(s => (
                <div key={s.label} style={card({ display:'flex', flexDirection:'column', gap:'6px' })}>
                  <span style={{ fontSize:'11px', fontWeight:'700', textTransform:'uppercase', letterSpacing:'0.5px', color:T.textSecondary }}>{s.label}</span>
                  <span style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary }}>{s.value}</span>
                  <span style={{ fontSize:'12px', fontWeight:'500', color:s.c }}>{s.sub}</span>
                </div>
              ))}
            </div>
            <div style={card()}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px', flexWrap:'wrap', gap:'16px' }}>
                <h3 style={{ fontSize:'17px', fontWeight:'700', color:T.textPrimary, margin:0 }}>Academic Performance Grade Ledger</h3>
                <select value={selectedSemester} onChange={e => setSelectedSemester(e.target.value)} style={inp({ width:'auto' })}>
                  {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={`Semester ${n}`}>Semester {n}</option>)}
                </select>
              </div>
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse', textAlign:'left' }}>
                  <thead><tr style={{ borderBottom:`1px solid ${T.border}` }}>
                    {['Course Code','Subject','Term','Credits','Grade'].map(h => (
                      <th key={h} style={{ padding:'12px 16px', fontWeight:'600', fontSize:'12px', textTransform:'uppercase', color:T.textSecondary }}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {semRecords.length > 0 ? semRecords.map((r, i) => (
                      <tr key={i} style={{ borderBottom:`1px solid ${T.border}` }}>
                        <td style={{ padding:'16px', fontSize:'14px', color:T.textPrimary }}><strong>{r.code}</strong></td>
                        <td style={{ padding:'16px', fontSize:'14px', color:T.textPrimary }}>{r.name}</td>
                        <td style={{ padding:'16px', fontSize:'14px', color:T.textPrimary }}>{r.semester}</td>
                        <td style={{ padding:'16px', fontSize:'14px', color:T.textPrimary }}>{r.credits}</td>
                        <td style={{ padding:'16px' }}><span style={{ border:`1px solid ${T.border}`, padding:'4px 8px', borderRadius:'6px', fontSize:'12px', fontWeight:'600', backgroundColor:T.bg, color:T.textPrimary }}>{r.grade}</span></td>
                      </tr>
                    )) : (
                      <tr><td colSpan="5" style={{ padding:'32px', textAlign:'center', color:T.textSecondary }}>No grades for this semester.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div style={{ display:'flex', justifyContent:'flex-end', gap:'32px', marginTop:'24px', paddingTop:'24px', borderTop:`1px solid ${T.border}`, flexWrap:'wrap' }}>
                <div style={{ display:'flex', gap:'8px', fontSize:'14px', color:T.textSecondary }}><span>SGPA:</span><strong style={{ color:T.textPrimary }}>{calculatedSGPA}</strong></div>
                <div style={{ display:'flex', gap:'8px', fontSize:'14px', color:T.textSecondary }}><span>CGPA:</span><strong style={{ color:T.textPrimary }}>{student.cgpa}</strong></div>
              </div>
            </div>
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // INTERNAL MARKS
      // ══════════════════════════════════════════════════════════════════════
      case 'internal-marks':
        return (
          <div>
            <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, margin:'0 0 24px' }}>📝 Internal Evaluation Marks</h2>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))', gap:'24px' }}>
              {(marks || []).map((item, i) => {
                const color = item.percentage >= 85 ? '#22C55E' : item.percentage >= 75 ? '#F59E0B' : '#EF4444';
                return (
                  <div key={i} style={card()}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'16px' }}>
                      <div>
                        <h4 style={{ fontSize:'15px', fontWeight:'700', color:T.textPrimary, margin:'0 0 4px' }}>{item.name}</h4>
                        <p style={{ margin:0, fontSize:'13px', color:T.textSecondary }}>Faculty: {item.instructor}</p>
                      </div>
                      <span style={{ border:`1px solid ${T.border}`, padding:'4px 10px', borderRadius:'20px', fontSize:'12px', fontWeight:'600', backgroundColor:T.bg, color:T.textPrimary }}>{item.combined}</span>
                    </div>
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'12px', padding:'12px 16px', borderRadius:'10px', backgroundColor:T.bg }}>
                      {[['Assignments',item.assignments],['Mid-Term 1',item.t1],['Mid-Term 2',item.t2],['Attendance',item.attendancePct]].map(([l, v]) => (
                        <div key={l}><small style={{ fontSize:'11px', textTransform:'uppercase', display:'block', marginBottom:'4px', color:T.textSecondary }}>{l}</small><strong style={{ color:T.textPrimary }}>{v}</strong></div>
                      ))}
                    </div>
                    <div style={{ marginTop:'20px' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', fontSize:'13px', marginBottom:'6px', color:T.textSecondary }}><span>Term Standing</span><strong style={{ color:T.textPrimary }}>{item.percentage}%</strong></div>
                      <div style={{ borderRadius:'4px', overflow:'hidden', height:'6px', backgroundColor:T.progressTrack }}>
                        <div style={{ height:'100%', borderRadius:'4px', width:`${item.percentage}%`, backgroundColor:color, transition:'width 0.4s ease' }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // TIMETABLE
      // ══════════════════════════════════════════════════════════════════════
      case 'timetable':
        return (
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px', flexWrap:'wrap', gap:'16px' }}>
              <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, margin:0 }}>📅 Class & Exam Timetable</h2>
              <div style={{ display:'flex', border:`1px solid ${T.border}`, borderRadius:'10px', padding:'4px', gap:'4px', backgroundColor:T.bg }}>
                {[['academic','Lecture Matrix'],['exam','Exam Schedule']].map(([mode, label]) => (
                  <button key={mode} onClick={() => setTimetableMode(mode)} style={{ padding:'8px 16px', borderRadius:'8px', border:'none', cursor:'pointer', fontSize:'13px', fontWeight: timetableMode === mode ? '600' : '500', backgroundColor: timetableMode === mode ? '#E9D5B5' : 'transparent', color:'#0F172A' }}>{label}</button>
                ))}
              </div>
            </div>
            <div style={card()}>
              {((timetable || {})[timetableMode] || []).length === 0 ? (
                <p style={{ color:T.textSecondary, textAlign:'center', padding:'24px' }}>No entries yet.</p>
              ) : ((timetable || {})[timetableMode] || []).map((row, i) => (
                <div key={i} style={{ display:'flex', gap:'24px', alignItems:'flex-start', paddingBottom:'16px', marginBottom:'16px', borderBottom:`1px solid ${T.border}` }}>
                  <strong style={{ color:T.textPrimary, minWidth:'160px', fontSize:'14px' }}>{row.time}</strong>
                  <div><h5 style={{ color:T.textPrimary, margin:'0 0 4px', fontSize:'14px' }}>{row.subject}</h5><p style={{ color:T.textSecondary, margin:0, fontSize:'13px' }}>{row.location}</p></div>
                </div>
              ))}
            </div>
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // LABS
      // ══════════════════════════════════════════════════════════════════════
      case 'labs':
        return (
          <div>
            <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, margin:'0 0 24px' }}>🔬 Lab Records & Manuals</h2>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))', gap:'24px' }}>
              {(labRecords || []).map((lab, i) => (
                <div key={i} style={card()}>
                  <h4 style={{ margin:'0 0 6px', fontSize:'18px', color:T.textPrimary }}>{lab.name}</h4>
                  <p style={{ margin:'0 0 20px', fontSize:'14px', color:T.textSecondary }}>Director: {lab.instructor}</p>
                  {(lab.experiments || []).map((exp, j) => {
                    const bc = exp.status === 'Submitted' ? { bg:'#F0FDF4', c:'#16A34A' } : exp.status === 'Under Review' ? { bg:'#FEF3C7', c:'#D97706' } : { bg:'#FEE2E2', c:'#DC2626' };
                    return (
                      <div key={j} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 0', borderBottom:`1px solid ${T.border}`, fontSize:'14px', color:T.textPrimary }}>
                        <span>{exp.name}</span>
                        <span style={{ padding:'4px 10px', borderRadius:'20px', fontSize:'12px', fontWeight:'600', backgroundColor:bc.bg, color:bc.c }}>{exp.status}</span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // HALL TICKET
      // ══════════════════════════════════════════════════════════════════════
      case 'hall-ticket':
        return (
          <div>
            <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, margin:'0 0 24px' }}>🎫 Examination Hall Ticket</h2>
            <div style={{ ...card(), maxWidth:'600px', margin:'0 auto', textAlign:'center', padding:'40px 30px' }}>
              <h3 style={{ fontSize:'22px', margin:'0 0 8px', color:T.textPrimary }}>End-Semester Assessment Clearance</h3>
              <p style={{ color:T.textSecondary, fontSize:'15px', margin:'0 0 30px' }}>Semester 6 Terminal Evaluation</p>
              <div style={{ backgroundColor:T.bg, padding:'20px', borderRadius:'12px', textAlign:'left', marginBottom:'30px', border:`1px solid ${T.border}` }}>
                {[['Accounts Audit','Clear Verified'],['Academic Registration','Active Approved'],['Exam Submissions','4 Documents Clear']].map(([l, v]) => (
                  <p key={l} style={{ margin:'0 0 10px', fontSize:'14px', color:T.textPrimary }}>{l}: <b style={{ color:'#22C55E' }}>{v}</b></p>
                ))}
              </div>
              <button onClick={() => { if (hallTicketLink) window.open(hallTicketLink, '_blank'); else alert('Hall ticket link not yet configured by your mentor.'); }}
                style={{ backgroundColor:'#E9D5B5', color:'#0F172A', border:'none', borderRadius:'10px', padding:'12px 20px', fontSize:'14px', fontWeight:'600', cursor:'pointer' }}>
                📥 Download Official Hall Ticket (PDF)
              </button>
              {!hallTicketLink && <p style={{ marginTop:'10px', fontSize:'12px', color:'#F59E0B' }}>⚠ Awaiting mentor to configure the download link.</p>}
            </div>
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // LEAVE
      // ══════════════════════════════════════════════════════════════════════
      case 'leave':
        return (
          <div>
            <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, margin:'0 0 24px' }}>🏥 Leave Request Desk</h2>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(340px,1fr))', gap:'32px' }}>
              <div style={card()}>
                <h4 style={{ margin:'0 0 20px', fontSize:'16px', color:T.textPrimary }}>Submit Leave Application</h4>
                <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
                  <div>
                    <label style={lbl}>Leave Type</label>
                    <select value={leaveCategory} onChange={e => setLeaveCategory(e.target.value)} style={inp()}>
                      <option value="Medical Leave">Medical Leave</option>
                      <option value="Duty Leave">Duty Leave</option>
                    </select>
                  </div>
                  <div style={{ display:'flex', gap:'16px' }}>
                    <div style={{ flex:1 }}><label style={lbl}>From</label><input type="date" value={leaveFrom} onChange={e => setLeaveFrom(e.target.value)} style={inp()} /></div>
                    <div style={{ flex:1 }}><label style={lbl}>To</label><input type="date" value={leaveTo} onChange={e => setLeaveTo(e.target.value)} style={inp()} /></div>
                  </div>
                  <div>
                    <label style={lbl}>Reason</label>
                    <textarea rows="4" value={leaveReason} onChange={e => setLeaveReason(e.target.value)} placeholder="Describe your reason for leave..." style={{ ...inp(), resize:'none' }} />
                  </div>
                  <button onClick={submitLeave} style={{ backgroundColor:'#E9D5B5', color:'#0F172A', border:'none', borderRadius:'10px', padding:'12px 20px', fontSize:'14px', fontWeight:'600', cursor:'pointer' }}>Submit Application</button>
                </div>
              </div>
              <div style={card()}>
                <h4 style={{ margin:'0 0 20px', fontSize:'16px', color:T.textPrimary }}>Leave History</h4>
                {(leaveRequests || []).length === 0
                  ? <p style={{ color:T.textSecondary, textAlign:'center', padding:'20px' }}>No requests yet.</p>
                  : (leaveRequests || []).map((req, i) => {
                    const bc = req.status === 'Approved' ? '#22C55E' : req.status === 'Rejected' ? '#EF4444' : '#F59E0B';
                    return (
                      <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 0', borderBottom:`1px solid ${T.border}` }}>
                        <div><b style={{ color:T.textPrimary }}>{req.id}</b><br/><small style={{ color:T.textSecondary }}>{req.type} • {req.from} → {req.to}</small></div>
                        <span style={{ padding:'4px 10px', borderRadius:'20px', fontSize:'12px', fontWeight:'600', backgroundColor:bc+'20', color:bc, border:`1px solid ${bc}40` }}>{req.status}</span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // DOCUMENTS
      // ══════════════════════════════════════════════════════════════════════
      case 'documents':
        return (
          <div>
            <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, margin:'0 0 24px' }}>📜 Document Request Desk</h2>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(340px,1fr))', gap:'32px' }}>
              <div style={card()}>
                <h4 style={{ margin:'0 0 20px', fontSize:'16px', color:T.textPrimary }}>Request Official Documents</h4>
                <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
                  {['Bonafide Certificate','Conduct Certificate','Fee Structure','Grade Transcript'].map(doc => (
                    <div key={doc} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'14px 16px', borderRadius:'10px', border:`1px solid ${T.border}`, backgroundColor:T.bg }}>
                      <span style={{ fontSize:'14px', fontWeight:'500', color:T.textPrimary }}>{doc}</span>
                      <button onClick={() => requestDoc(doc)} style={{ border:`1px solid ${T.border}`, borderRadius:'8px', padding:'8px 14px', fontSize:'13px', fontWeight:'500', cursor:'pointer', backgroundColor:T.surface, color:T.textSecondary }}>Request</button>
                    </div>
                  ))}
                </div>
              </div>
              <div style={card()}>
                <h4 style={{ margin:'0 0 20px', fontSize:'16px', color:T.textPrimary }}>Request Status</h4>
                {(documentRequests || []).length === 0
                  ? <p style={{ color:T.textSecondary, textAlign:'center' }}>No requests yet.</p>
                  : (documentRequests || []).map((req, i) => {
                    const bc = req.status === 'Available' ? '#22C55E' : req.status === 'Processing' ? '#F59E0B' : '#94A3B8';
                    return (
                      <div key={i} style={{ padding:'12px 0', borderBottom:`1px solid ${T.border}` }}>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                          <div><b style={{ color:T.textPrimary }}>{req.id}</b><br/><small style={{ color:T.textSecondary }}>{req.docName}</small></div>
                          <span style={{ padding:'4px 10px', borderRadius:'20px', fontSize:'12px', fontWeight:'600', backgroundColor:bc+'20', color:bc }}>{req.status}</span>
                        </div>
                        {req.docLink && (
                          <button onClick={() => window.open(req.docLink, '_blank')}
                            style={{ marginTop:'8px', backgroundColor:'#E9D5B5', color:'#0F172A', border:'none', borderRadius:'8px', padding:'6px 14px', fontSize:'13px', fontWeight:'600', cursor:'pointer' }}>
                            📥 Download Document
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // LIBRARY
      // ══════════════════════════════════════════════════════════════════════
      case 'library':
        const approvedResources = (libraryResources || []).filter(r => r.status === 'Approved');
        return (
          <div>
            <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, margin:'0 0 24px' }}>📚 Digital Library</h2>
            <div style={{ ...card(), marginBottom:'24px' }}>
              <input type="text" placeholder="Search the library catalogue..." style={inp()} />
            </div>
            <div style={card()}>
              <h4 style={{ margin:'0 0 20px', fontSize:'16px', color:T.textPrimary }}>Currently Borrowed Books</h4>
              {[
                { title:'Digital Signal Processing Principles', author:'Proakis', due:'July 02, 2026', status:'Active', color:'#22C55E' },
                { title:'8051 Microcontroller Deep Dive', author:'Mazidi', due:'Overdue', status:'Overdue', color:'#EF4444' },
              ].map(({ title, author, due, status, color }) => (
                <div key={title} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 0', borderBottom:`1px solid ${T.border}` }}>
                  <div><b style={{ color:T.textPrimary }}>{title}</b><br/><small style={{ color: status === 'Overdue' ? '#EF4444' : T.textSecondary }}>Author: {author} • Return: {due}</small></div>
                  <span style={{ padding:'4px 10px', borderRadius:'20px', fontSize:'12px', fontWeight:'600', backgroundColor:color+'20', color }}>{status}</span>
                </div>
              ))}
              {approvedResources.length > 0 && (
                <div style={{ marginTop:'24px', paddingTop:'24px', borderTop:`1px solid ${T.border}` }}>
                  <h5 style={{ margin:'0 0 16px', fontSize:'14px', fontWeight:'700', color:T.textPrimary }}>📬 Resources Shared by Mentor</h5>
                  {approvedResources.map((res, i) => (
                    <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 0', borderBottom:`1px solid ${T.border}` }}>
                      <div>
                        <b style={{ color:T.textPrimary }}>{res.title}</b><br/>
                        <small style={{ color:T.textSecondary }}>Author: {res.author || 'N/A'}</small>
                      </div>
                      {res.link && (
                        <button onClick={() => window.open(res.link, '_blank')}
                          style={{ backgroundColor:'#22C55E', color:'white', border:'none', borderRadius:'8px', padding:'6px 14px', fontSize:'13px', fontWeight:'600', cursor:'pointer' }}>
                          📥 Download
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // MENTOR CONNECT
      // ══════════════════════════════════════════════════════════════════════
      case 'mentor':
        return (
          <div>
            <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, margin:'0 0 24px' }}>🤝 Mentor Connect</h2>
            <div style={card()}>
              <div style={{ display:'flex', gap:'24px', alignItems:'center', flexWrap:'wrap', marginBottom:'24px' }}>
                <div style={{ width:'56px', height:'56px', backgroundColor:'#E9D5B5', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'700', color:'#0F172A', fontSize:'16px' }}>DR</div>
                <div>
                  <h3 style={{ margin:'0 0 4px', fontSize:'20px', fontWeight:'700', color:T.textPrimary }}>Dr. Renu Varghese</h3>
                  <p style={{ margin:'0 0 4px', color:T.textSecondary, fontSize:'14px' }}>Senior Faculty Lead • ECE Department Advisor</p>
                  <p style={{ margin:0, fontSize:'13px', color:T.textSecondary }}>Office: Main Block B - Room 405</p>
                </div>
              </div>
              <hr style={{ border:0, borderTop:`1px solid ${T.border}`, margin:'24px 0' }} />
              <h4 style={{ fontSize:'15px', fontWeight:'600', color:T.textPrimary, marginBottom:'12px' }}>Schedule a Meeting</h4>
              <div style={{ display:'flex', gap:'12px', flexWrap:'wrap' }}>
                {['Monday 02:00 PM','Wednesday 11:30 AM','Thursday 03:00 PM'].map(slot => {
                  const myReq = (mentorRequests || []).find(r => r.slot === slot);
                  const bc = myReq?.status === 'Confirmed' ? '#22C55E' : myReq?.status === 'Declined' ? '#EF4444' : myReq ? '#F59E0B' : null;
                  return (
                    <div key={slot} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'6px' }}>
                      <button onClick={() => requestMentorSlot(slot)} disabled={!!myReq}
                        style={{ border:`1px solid ${bc || T.border}`, borderRadius:'8px', padding:'8px 16px', fontSize:'13px', fontWeight:'500', cursor: myReq ? 'not-allowed' : 'pointer', backgroundColor: myReq ? bc+'20' : T.bg, color: bc || T.textPrimary }}>
                        {slot}
                      </button>
                      {myReq && <span style={{ fontSize:'11px', fontWeight:'600', color:bc }}>{myReq.status}</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // NOTICES
      // ══════════════════════════════════════════════════════════════════════
      case 'notices':
        return (
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px', flexWrap:'wrap', gap:'16px' }}>
              <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, margin:0 }}>📢 Notice Board</h2>
              <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
                {['All','Examination','Placement','Events','General'].map(tab => (
                  <button key={tab} onClick={() => setNoticeTab(tab)} style={{ padding:'8px 16px', borderRadius:'8px', border:'none', cursor:'pointer', fontSize:'13px', fontWeight: noticeTab === tab ? '600' : '500', backgroundColor: noticeTab === tab ? '#E9D5B5' : 'transparent', color:'#0F172A' }}>{tab}</button>
                ))}
              </div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
              {(notices || []).filter(n => noticeTab === 'All' || n.category === noticeTab).length === 0
                ? <div style={{ ...card(), textAlign:'center', color:T.textSecondary }}>No notices in this category.</div>
                : (notices || []).filter(n => noticeTab === 'All' || n.category === noticeTab).map((item, i) => (
                  <div key={i} style={{ ...card(), borderLeft: item.crucial ? '5px solid #EF4444' : '5px solid #E9D5B5' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'12px' }}>
                      <div style={{ display:'flex', gap:'8px' }}>
                        <span style={{ padding:'4px 10px', borderRadius:'20px', fontSize:'12px', fontWeight:'600', backgroundColor: item.crucial ? '#FEE2E2' : T.bg, color: item.crucial ? '#B91C1C' : T.textPrimary, border:`1px solid ${T.border}` }}>{item.category}</span>
                        {item.crucial && <span style={{ padding:'4px 10px', borderRadius:'20px', fontSize:'12px', fontWeight:'600', backgroundColor:'#FEE2E2', color:'#B91C1C' }}>⚠ Critical</span>}
                      </div>
                      <small style={{ color:T.textSecondary }}>{item.timestamp}</small>
                    </div>
                    <h4 style={{ margin:'0 0 8px', fontSize:'16px', color:T.textPrimary, fontWeight:'700' }}>{item.headline}</h4>
                    <p style={{ margin:0, fontSize:'14px', color:T.textSecondary, lineHeight:'1.6' }}>{item.details}</p>
                  </div>
                ))}
            </div>
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // PROFILE - PERSONAL (restored)
      // ══════════════════════════════════════════════════════════════════════
      case 'profile-personal':
        return (
          <div style={{ backgroundColor:T.cardBg, border:`1px solid ${T.cardBorder}`, borderRadius:'20px', padding:'32px', marginBottom:'32px' }}>
            <h3 style={{ fontSize:'17px', fontWeight:'700', color:T.textPrimary, margin:'0 0 20px' }}>👤 Personal Information</h3>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:'20px' }}>
              {[['Full Name','fullName'],['Nationality','nationality'],['Religion (Optional)','religion'],['Category (Optional)','category']].map(([label, field]) => (
                <div key={field}><label style={lbl}>{label}</label><input type="text" value={profileForm[field] || ''} onChange={e => handleFormChange(field, e.target.value)} style={inp()} /></div>
              ))}
              <div><label style={lbl}>Gender</label><select value={profileForm.gender} onChange={e => handleFormChange('gender', e.target.value)} style={inp()}><option>Male</option><option>Female</option><option>Others</option></select></div>
              <div><label style={lbl}>Date of Birth</label><input type="date" value={profileForm.dob} onChange={e => handleFormChange('dob', e.target.value)} style={inp()} /></div>
              <div><label style={lbl}>Blood Group</label>
                <select value={profileForm.bloodGroup} onChange={e => handleFormChange('bloodGroup', e.target.value)} style={inp()}>
                  {['A+ve','A-ve','B+ve','B-ve','O+ve','O-ve','AB+ve','AB-ve'].map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
              <div style={{ gridColumn:'1 / -1' }}>
                <label style={lbl}>Identification Marks</label>
                <input type="text" value={profileForm.idMark1} onChange={e => handleFormChange('idMark1', e.target.value)} style={{ ...inp(), marginBottom:'8px' }} placeholder="Mark 1" />
                <input type="text" value={profileForm.idMark2} onChange={e => handleFormChange('idMark2', e.target.value)} style={inp()} placeholder="Mark 2" />
              </div>
            </div>
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // PROFILE - ACADEMIC
      // ══════════════════════════════════════════════════════════════════════
      case 'profile-academic':
        return (
          <div style={{ backgroundColor:T.cardBg, border:`1px solid ${T.cardBorder}`, borderRadius:'20px', padding:'32px', borderLeft:'5px solid #E9D5B5' }}>
            <h3 style={{ fontSize:'17px', fontWeight:'700', color:T.textPrimary, margin:'0 0 20px' }}>🎓 Academic Information</h3>
            {[
              ['Department', student.dept],
              ['Degree Program', 'B.Tech Degree Platform'],
              ['Current Semester', 'Semester 6'],
              ['Admission Number', student.admissionNo],
              ['Batch Allocation', student.batch],
              ['Academic Advisor', student.advisor],
              ['Class Tutor', student.tutor],
              ['Current Attendance', student.attendance],
            ].map(([l, v]) => (
              <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'12px 0', borderBottom:`1px solid ${T.border}`, fontSize:'14px' }}>
                <span style={{ color:T.textSecondary }}>{l}</span>
                <strong style={{ color: l === 'Current Attendance' ? '#22C55E' : T.textPrimary }}>{v}</strong>
              </div>
            ))}
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // PROFILE - CONTACT (restored)
      // ══════════════════════════════════════════════════════════════════════
      case 'profile-contact':
        return (
          <div style={{ backgroundColor:T.cardBg, border:`1px solid ${T.cardBorder}`, borderRadius:'20px', padding:'32px' }}>
            <h3 style={{ fontSize:'17px', fontWeight:'700', color:T.textPrimary, margin:'0 0 20px' }}>📞 Contact Information</h3>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:'20px' }}>
              {[
                { label:'Personal Email', field:'personalEmail', type:'email', badge:'✓ Verified', badgeColor:'#22C55E' },
                { label:'Mobile Number', field:'mobile', badge:'✓ Verified', badgeColor:'#22C55E' },
                { label:'Alternate Mobile', field:'altMobile', badge:'Unverified', badgeColor:'#F59E0B' },
                { label:'WhatsApp Number', field:'whatsApp' },
              ].map(({ label, field, type='text', badge, badgeColor }) => (
                <div key={field}>
                  <label style={lbl}>{label}</label>
                  <div style={{ position:'relative' }}>
                    <input type={type} value={profileForm[field]} onChange={e => handleFormChange(field, e.target.value)}
                      style={{ ...inp(), paddingRight: badge ? '90px' : '14px' }} />
                    {badge && <span style={{ position:'absolute', right:'12px', top:'50%', transform:'translateY(-50%)', fontSize:'11px', fontWeight:'700', color:badgeColor }}>{badge}</span>}
                  </div>
                </div>
              ))}
              <div>
                <label style={lbl}>Preferred Contact Method</label>
                <select value={profileForm.preferredComm} onChange={e => handleFormChange('preferredComm', e.target.value)} style={inp()}>
                  <option value="Email">Email</option><option value="Phone">Phone</option><option value="SMS">SMS</option>
                </select>
              </div>
            </div>
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // PROFILE - FAMILY (restored)
      // ══════════════════════════════════════════════════════════════════════
      case 'profile-family':
        return (
          <div style={{ backgroundColor:T.cardBg, border:`1px solid ${T.cardBorder}`, borderRadius:'20px', padding:'32px' }}>
            <h3 style={{ fontSize:'17px', fontWeight:'700', color:T.textPrimary, margin:'0 0 20px' }}>👨‍👩‍👧 Parent / Guardian Details</h3>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:'20px' }}>
              {[
                { title:'Father Details', fields:[['fatherName','Full Name'],['fatherOcc','Occupation'],['fatherPhone','Phone'],['fatherEmail','Email']] },
                { title:'Mother Details', fields:[['motherName','Full Name'],['motherOcc','Occupation'],['motherPhone','Phone'],['motherEmail','Email']] },
                { title:'Guardian Details (Optional)', fields:[['guardianName','Full Name'],['guardianRel','Relationship'],['guardianPhone','Phone'],['guardianEmail','Email']] },
              ].map(({ title, fields }) => (
                <div key={title} style={{ padding:'16px', borderRadius:'12px', border:`1px solid ${T.border}` }}>
                  <h5 style={{ margin:'0 0 12px', fontSize:'14px', color:T.textSecondary }}>{title}</h5>
                  <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
                    {fields.map(([field, label]) => (
                      <div key={field}><label style={lbl}>{label}</label>
                        <input type="text" value={profileForm[field]} onChange={e => handleFormChange(field, e.target.value)} style={inp()} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // PROFILE - ADDRESS (restored)
      // ══════════════════════════════════════════════════════════════════════
      case 'profile-address':
        return (
          <div style={{ backgroundColor:T.cardBg, border:`1px solid ${T.cardBorder}`, borderRadius:'20px', padding:'32px' }}>
            <h3 style={{ fontSize:'17px', fontWeight:'700', color:T.textPrimary, margin:'0 0 20px' }}>🏠 Address Information</h3>
            <h5 style={{ fontSize:'13px', fontWeight:'700', textTransform:'uppercase', color:'#64748B', margin:'0 0 16px', letterSpacing:'0.5px' }}>Permanent Address</h5>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:'20px' }}>
              <div style={{ gridColumn:'1 / -1' }}><label style={lbl}>House Name / Number</label><input type="text" value={profileForm.permHouse} onChange={e => handleFormChange('permHouse', e.target.value)} style={inp()} /></div>
              <div><label style={lbl}>Street</label><input type="text" value={profileForm.permStreet} onChange={e => handleFormChange('permStreet', e.target.value)} style={inp()} /></div>
              <div><label style={lbl}>Landmark</label><input type="text" value={profileForm.permLandmark} onChange={e => handleFormChange('permLandmark', e.target.value)} style={inp()} /></div>
              <div><label style={lbl}>City</label><input type="text" value={profileForm.permCity} onChange={e => handleFormChange('permCity', e.target.value)} style={inp()} /></div>
              <div><label style={lbl}>State</label>
                <select value={profileForm.permState} onChange={e => handleFormChange('permState', e.target.value)} style={inp()}>
                  {stateList.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div><label style={lbl}>District</label>
                <select value={profileForm.permDistrict} onChange={e => handleFormChange('permDistrict', e.target.value)} style={inp()}>
                  {districtList.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div><label style={lbl}>Postal Code</label><input type="text" value={profileForm.permPin} onChange={e => handleFormChange('permPin', e.target.value)} style={inp()} /></div>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:'10px', marginTop:'20px', backgroundColor:'rgba(15,23,42,0.02)', padding:'12px', borderRadius:'10px' }}>
              <input type="checkbox" id="sameAsPerm" checked={profileForm.sameAsPermanent} onChange={e => handleFormChange('sameAsPermanent', e.target.checked)} style={{ cursor:'pointer' }} />
              <label htmlFor="sameAsPerm" style={{ fontSize:'13px', fontWeight:'600', color:T.textPrimary, cursor:'pointer' }}>Current Address is same as Permanent Address</label>
            </div>
            {!profileForm.sameAsPermanent && (
              <div style={{ marginTop:'20px' }}>
                <h5 style={{ fontSize:'13px', fontWeight:'700', textTransform:'uppercase', color:'#64748B', margin:'0 0 16px', letterSpacing:'0.5px' }}>Current Address</h5>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:'20px' }}>
                  <div style={{ gridColumn:'1 / -1' }}><label style={lbl}>House Name / Number</label><input type="text" value={profileForm.currHouse} onChange={e => handleFormChange('currHouse', e.target.value)} style={inp()} /></div>
                  <div><label style={lbl}>Street</label><input type="text" value={profileForm.currStreet} onChange={e => handleFormChange('currStreet', e.target.value)} style={inp()} /></div>
                  <div><label style={lbl}>Landmark</label><input type="text" value={profileForm.currLandmark} onChange={e => handleFormChange('currLandmark', e.target.value)} style={inp()} /></div>
                  <div><label style={lbl}>City</label><input type="text" value={profileForm.currCity} onChange={e => handleFormChange('currCity', e.target.value)} style={inp()} /></div>
                  <div><label style={lbl}>State</label>
                    <select value={profileForm.currState} onChange={e => handleFormChange('currState', e.target.value)} style={inp()}>
                      {stateList.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div><label style={lbl}>District</label>
                    <select value={profileForm.currDistrict} onChange={e => handleFormChange('currDistrict', e.target.value)} style={inp()}>
                      {districtList.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div><label style={lbl}>Postal Code</label><input type="text" value={profileForm.currPin} onChange={e => handleFormChange('currPin', e.target.value)} style={inp()} /></div>
                </div>
              </div>
            )}
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // PROFILE - EMERGENCY (restored)
      // ══════════════════════════════════════════════════════════════════════
      case 'profile-emergency':
        return (
          <div style={{ backgroundColor:T.cardBg, border:`1px solid ${T.cardBorder}`, borderRadius:'20px', padding:'32px', borderLeft:'5px solid #EF4444' }}>
            <h3 style={{ fontSize:'17px', fontWeight:'700', color:T.textPrimary, margin:'0 0 20px' }}>🚨 Emergency Contacts</h3>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:'20px' }}>
              <div><label style={lbl}>Contact Person Name</label><input type="text" value={profileForm.emergencyName} onChange={e => handleFormChange('emergencyName', e.target.value)} style={inp()} /></div>
              <div><label style={lbl}>Relationship</label><input type="text" value={profileForm.emergencyRel} onChange={e => handleFormChange('emergencyRel', e.target.value)} style={inp()} /></div>
              <div><label style={lbl}>Primary Phone</label><input type="text" value={profileForm.emergencyPhone} onChange={e => handleFormChange('emergencyPhone', e.target.value)} style={inp()} /></div>
              <div><label style={lbl}>Alternate Phone</label><input type="text" value={profileForm.emergencyAltPhone} onChange={e => handleFormChange('emergencyAltPhone', e.target.value)} style={inp()} /></div>
              <div><label style={lbl}>Email</label><input type="email" value={profileForm.emergencyEmail} onChange={e => handleFormChange('emergencyEmail', e.target.value)} style={inp()} /></div>
              <div style={{ gridColumn:'1 / -1' }}><label style={lbl}>Address</label><input type="text" value={profileForm.emergencyAddress} onChange={e => handleFormChange('emergencyAddress', e.target.value)} style={inp()} /></div>
            </div>
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // PROFILE - SECURITY (restored)
      // ══════════════════════════════════════════════════════════════════════
      case 'profile-security':
        return (
          <div style={{ backgroundColor:T.cardBg, border:`1px solid ${T.cardBorder}`, borderRadius:'20px', padding:'32px' }}>
            <h3 style={{ fontSize:'17px', fontWeight:'700', color:T.textPrimary, margin:'0 0 20px' }}>🔐 Account & Security</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:'16px', maxWidth:'420px', margin:'0 auto' }}>
              <h5 style={{ margin:0, fontSize:'13px', fontWeight:'700', textTransform:'uppercase', color:T.textSecondary }}>Change Password</h5>
              {[['currPassword','Current Password'],['newPassword','New Password'],['confirmPassword','Confirm Password']].map(([field, label]) => (
                <div key={field}><label style={lbl}>{label}</label><input type="password" value={profileForm[field]} onChange={e => handleFormChange(field, e.target.value)} style={inp()} /></div>
              ))}
              {profileForm.newPassword && <div style={{ fontSize:'12px', color:pwStrength.color, fontWeight:'700' }}>Strength: {pwStrength.txt}</div>}
            </div>
            <hr style={{ border:0, borderTop:`1px solid ${T.border}`, margin:'24px 0' }} />
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'16px' }}>
              <div>
                <h5 style={{ margin:'0 0 4px', fontSize:'14px', color:T.textPrimary }}>Two-Factor Authentication</h5>
                <p style={{ margin:0, fontSize:'12px', color:T.textSecondary }}>Keep your account secure with app verification.</p>
              </div>
              <button
                style={{ border:`1px solid ${T.border}`, borderRadius:'8px', padding:'8px 14px', fontSize:'13px', fontWeight:'500', cursor:'pointer', backgroundColor: profileForm.twoFactorEnabled ? '#22C55E20' : T.bg, color: profileForm.twoFactorEnabled ? '#22C55E' : T.textSecondary }}
                onClick={() => handleFormChange('twoFactorEnabled', !profileForm.twoFactorEnabled)}>
                {profileForm.twoFactorEnabled ? '🔒 Enabled' : '🔓 Disabled'}
              </button>
            </div>
            <hr style={{ border:0, borderTop:`1px solid ${T.border}`, margin:'24px 0' }} />
            <h5 style={{ margin:'0 0 12px', fontSize:'13px', fontWeight:'700', textTransform:'uppercase', color:T.textSecondary }}>Login History</h5>
            {[
              { device:'Asus ROG Strix Laptop', info:'Kochi, India • Chrome • IP 192.168.1.45', current:true },
              { device:'iPhone 15', info:'Ernakulam, India • Safari • IP 10.42.87.112', current:false },
            ].map(({ device, info, current }) => (
              <div key={device} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px', border:`1px solid ${T.border}`, borderRadius:'10px', fontSize:'13px', marginBottom:'10px' }}>
                <div><b style={{ color:T.textPrimary }}>{device}</b><br/><small style={{ color:T.textSecondary }}>{info}</small></div>
                {current
                  ? <span style={{ padding:'4px 10px', borderRadius:'20px', fontSize:'11px', fontWeight:'600', backgroundColor:'#22C55E20', color:'#22C55E' }}>Current</span>
                  : <button onClick={() => alert('Logging out device...')} style={{ border:`1px solid ${T.border}`, borderRadius:'8px', padding:'4px 10px', fontSize:'12px', cursor:'pointer', backgroundColor:T.bg, color:T.textPrimary }}>Logout</button>
                }
              </div>
            ))}
          </div>
        );

      // ══════════════════════════════════════════════════════════════════════
      // PROFILE - PREFERENCES
      // ══════════════════════════════════════════════════════════════════════
      case 'profile-preferences':
        return (
          <div style={{ backgroundColor:T.cardBg, border:`1px solid ${T.cardBorder}`, borderRadius:'20px', padding:'32px' }}>
            <h3 style={{ fontSize:'17px', fontWeight:'700', color:T.textPrimary, margin:'0 0 20px' }}>⚙️ Preferences & Settings</h3>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:'20px' }}>
              <div>
                <label style={lbl}>Theme Preference</label>
                <select value={isDarkMode ? 'Dark Mode' : 'Light Mode'} onChange={e => setIsDarkMode(e.target.value === 'Dark Mode')} style={inp()}>
                  <option>Light Mode</option><option>Dark Mode</option>
                </select>
              </div>
              <div>
                <label style={lbl}>Language</label>
                <select value={profileForm.prefLanguage} onChange={e => handleFormChange('prefLanguage', e.target.value)} style={inp()}>
                  <option>English</option><option>Malayalam</option><option>Hindi</option>
                </select>
              </div>
            </div>
            <h5 style={{ fontSize:'13px', fontWeight:'700', textTransform:'uppercase', color:'#64748B', margin:'20px 0 12px', letterSpacing:'0.5px' }}>Notifications</h5>
            <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
              {[['alertAcademic','Academic Notifications'],['alertExam','Exam Notifications'],['alertAttendance','Attendance Alerts'],['alertMentor','Mentor Messages'],['alertGeneral','General Updates']].map(([field, label]) => (
                <div key={field} style={{ display:'flex', alignItems:'center', gap:'10px', fontSize:'13px', color:T.textPrimary }}>
                  <input type="checkbox" id={field} checked={profileForm[field]} onChange={e => handleFormChange(field, e.target.checked)} />
                  <label htmlFor={field} style={{ cursor:'pointer' }}>{label}</label>
                </div>
              ))}
            </div>
            <p style={{ marginTop:'16px', fontSize:'13px', color:T.textSecondary }}>Logged in as: <strong style={{ color:T.textPrimary }}>{user?.email}</strong></p>
          </div>
        );

      default:
        return <div style={{ padding:'40px', color:'#EF4444' }}>View not found.</div>;
    }
  };

  // ─── Sidebar menu sections ────────────────────────────────────────────────
  const menuSections = [
    { section:'1. Academic & Exam Ops', items:[['dashboard','📊 Performance Dashboard'],['internal-marks','📝 Internal Marks Tracker'],['timetable','📅 Class & Exam Timetable'],['labs','🔬 Lab Records & Manuals'],['hall-ticket','🎫 Hall Ticket Registry']] },
    { section:'2. Student Administration', items:[['leave','🏥 Medical & Duty Leave'],['documents','📜 Document Request Desk']] },
    { section:'3. Campus Resources', items:[['library','📚 Digital Library'],['mentor','🤝 Mentor Connect']] },
    { section:'4. Announcements', items:[['notices','📢 Notice Board']] },
  ];

  const profileMenuItems = [
    ['profile-personal','👤 Personal Information'],
    ['profile-academic','🎓 Academic Information'],
    ['profile-contact','📞 Contact Information'],
    ['profile-family','👨‍👩‍👧 Parent / Guardian'],
    ['profile-address','🏠 Address Information'],
    ['profile-emergency','🚨 Emergency Contacts'],
    ['profile-security','🔐 Account & Security'],
    ['profile-preferences','⚙️ Preferences'],
  ];

  // ─── Main layout ──────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight:'100vh', backgroundColor:T.bg, fontFamily:'-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif' }}>
      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(4px); } to { opacity:1; transform:translateY(0); } }`}</style>

      {/* TOP NAV */}
      <nav style={{ position:'sticky', top:0, zIndex:105, display:'flex', alignItems:'center', justifyContent:'space-between', height:'64px', padding:'0 24px', backgroundColor:T.navBg, borderBottom:`1px solid ${T.border}`, boxSizing:'border-box' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'16px' }}>
          <button style={{ fontSize:'24px', background:'none', border:'none', cursor:'pointer', color:T.textPrimary, padding:'4px 8px' }} onClick={() => setIsMenuOpen(!isMenuOpen)}>☰</button>
          <span style={{ fontWeight:'700', fontSize:'16px', color:T.textPrimary }}>Student Hub</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'20px' }}>
          <button onClick={() => setIsDarkMode(!isDarkMode)} style={{ background:'none', border:'none', fontSize:'20px', cursor:'pointer', padding:'6px' }}>{isDarkMode ? '☀️' : '🌙'}</button>
          <div style={{ position:'relative', zIndex:106 }}>
            <div onClick={() => setIsProfileDropdown(!isProfileDropdownOpen)} style={{ width:'36px', height:'36px', backgroundColor:'#E9D5B5', color:'#0F172A', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'700', fontSize:'14px', cursor:'pointer', userSelect:'none' }}>
              {student.name[0]}
            </div>
            {isProfileDropdownOpen && (
              <div style={{ position:'absolute', top:'44px', right:0, borderRadius:'12px', boxShadow:'0 10px 25px -5px rgba(0,0,0,0.1)', width:'220px', padding:'6px 0', zIndex:107, backgroundColor:T.surface, border:`1px solid ${T.border}` }}>
                <div style={{ padding:'10px 16px', fontSize:'13px', fontWeight:'500', cursor:'pointer', color:T.textPrimary }} onClick={() => { nav('dashboard'); setIsProfileDropdown(false); }}>📊 Dashboard</div>
                <div style={{ padding:'10px 16px', fontSize:'13px', fontWeight:'500', cursor:'pointer', color:T.textPrimary }} onClick={() => { nav('profile-personal'); setIsProfileDropdown(false); }}>👤 My Profile</div>
                <div style={{ padding:'10px 16px', fontSize:'13px', cursor:'pointer', color:T.textSecondary }}>{user?.email}</div>
                <div style={{ padding:'10px 16px', fontSize:'13px', fontWeight:'500', cursor:'pointer', color:'#EF4444', borderTop:`1px solid ${T.border}` }} onClick={handleLogout}>🚪 Logout</div>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* SIDEBAR (with conditional profile menu) */}
      <div style={{ position:'fixed', top:0, left:0, height:'100vh', width:'320px', backgroundColor:T.surface, borderRight:`1px solid ${T.border}`, zIndex:210, transform: isMenuOpen ? 'translateX(0)' : 'translateX(-100%)', transition:'transform 0.3s cubic-bezier(0.4,0,0.2,1)', padding:'24px', boxSizing:'border-box', overflowY:'auto' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingBottom:'16px', marginBottom:'24px', borderBottom:`1px solid ${T.border}` }}>
          <h3 style={{ fontSize:'18px', fontWeight:'700', margin:0, color:T.textPrimary }}>
            {isProfileView ? 'Profile' : 'Student Hub'}
          </h3>
          <button style={{ fontSize:'24px', background:'none', border:'none', cursor:'pointer', color:T.textSecondary }} onClick={() => setIsMenuOpen(false)}>×</button>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
          {isProfileView ? (
            <>
              <span style={{ fontSize:'11px', fontWeight:'700', textTransform:'uppercase', letterSpacing:'0.8px', color:'#94A3B8' }}>Profile Sections</span>
              <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:'2px' }}>
                {profileMenuItems.map(([id, label]) => (
                  <li key={id} onClick={() => nav(id)}
                    style={{ padding:'10px 14px', borderRadius:'10px', cursor:'pointer', fontSize:'13px', fontWeight: currentView === id ? '600' : '500', backgroundColor: currentView === id ? '#E9D5B5' : 'transparent', color: currentView === id ? '#0F172A' : T.textPrimary }}>
                    {label}
                  </li>
                ))}
              </ul>
              <button onClick={() => nav('dashboard')} style={{ marginTop:'12px', padding:'10px 14px', borderRadius:'10px', border:`1px solid ${T.border}`, backgroundColor:'transparent', color:T.textPrimary, fontSize:'13px', cursor:'pointer', textAlign:'left' }}>
                ← Back to Dashboard
              </button>
            </>
          ) : (
            menuSections.map(({ section, items }) => (
              <div key={section}>
                <span style={{ fontSize:'11px', fontWeight:'700', textTransform:'uppercase', letterSpacing:'0.8px', color:'#94A3B8' }}>{section}</span>
                <ul style={{ listStyle:'none', padding:0, margin:'6px 0 0', display:'flex', flexDirection:'column', gap:'2px' }}>
                  {items.map(([id, label]) => (
                    <li key={id} onClick={() => nav(id)} style={{ padding:'10px 14px', borderRadius:'10px', cursor:'pointer', fontSize:'13px', fontWeight: currentView === id ? '600' : '500', backgroundColor: currentView === id ? '#E9D5B5' : 'transparent', color: currentView === id ? '#0F172A' : T.textPrimary }}>{label}</li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      </div>

      {isMenuOpen && <div onClick={() => setIsMenuOpen(false)} style={{ position:'fixed', top:0, left:0, width:'100vw', height:'100vh', backgroundColor:'rgba(15,23,42,0.15)', backdropFilter:'blur(3px)', zIndex:199 }} />}
      {isProfileDropdownOpen && <div onClick={() => setIsProfileDropdown(false)} style={{ position:'fixed', top:0, left:0, width:'100vw', height:'100vh', zIndex:101 }} />}

      {/* BACKGROUND IMAGES */}
      {(isAcademicOpsView || isProfileView) && <div style={{ position:'fixed', top:'64px', left:0, width:'100vw', height:'100vh', backgroundImage:"url('/1000187839.jpg')", backgroundSize:'cover', backgroundPosition:'center bottom', filter:'blur(1.5px)', opacity: isDarkMode ? 0.14 : 0.26, zIndex:1, pointerEvents:'none', transform:'scale(1.02)' }} />}
      {isStudentAdminView && <div style={{ position:'fixed', top:'64px', left:0, width:'100vw', height:'100vh', backgroundImage:"url('/paper_storage_tips.jpeg')", backgroundSize:'cover', backgroundPosition:'right center', filter:'blur(1.5px)', opacity: isDarkMode ? 0.12 : 0.24, zIndex:1, pointerEvents:'none', transform:'scale(1.02)' }} />}
      {isCampusView && <div style={{ position:'fixed', top:'64px', left:0, width:'100vw', height:'100vh', backgroundImage:"url('/Mood_SustainableKit_13502.jpg')", backgroundSize:'cover', backgroundPosition:'center', filter:'blur(1.5px)', opacity: isDarkMode ? 0.12 : 0.24, zIndex:1, pointerEvents:'none', transform:'scale(1.02)' }} />}
      {isNoticesView && <div style={{ position:'fixed', top:'64px', left:0, width:'100vw', height:'100vh', backgroundImage:"url('/notice-soft-board.jpg')", backgroundSize:'cover', backgroundPosition:'center', filter:'blur(1.5px)', opacity: isDarkMode ? 0.12 : 0.24, zIndex:1, pointerEvents:'none', transform:'scale(1.02)' }} />}

      {/* MAIN CONTENT */}
      <main style={{ maxWidth:'1200px', margin:'0 auto', padding:'40px 24px', boxSizing:'border-box', position:'relative', zIndex:2 }}>
        {isProfileView && renderProfileBanner()}
        {renderView()}
      </main>

      {showSaveNotification && (
        <div style={{ position:'fixed', bottom:'32px', right:'32px', backgroundColor:'#0F172A', color:'#FFFFFF', padding:'16px 24px', borderRadius:'12px', fontSize:'14px', fontWeight:'600', boxShadow:'0 10px 30px rgba(0,0,0,0.15)', zIndex:1001, animation:'fadeIn 0.3s ease' }}>
          ✅ Profile saved successfully!
        </div>
      )}
    </div>
  );
}
