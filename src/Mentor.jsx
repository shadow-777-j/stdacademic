// Mentor.jsx  —  Mentor Hub (Firebase Auth + Firestore-synced props)

import React, { useState, useEffect } from 'react';
import { auth, MENTOR_AUTH_EMAIL, MENTOR_FIXED_ID, MENTOR_FIXED_PASSWORD } from './firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';

export default function Mentor({
  activeTheme, styles, onBackToPortal, onLogout,  // ✅ Restored activeTheme & styles
  studentData, setStudentData,
  marks, setMarks,
  timetable, setTimetable,
  labRecords, setLabRecords,
  hallTicketLink, setHallTicketLink,
  leaveRequests, setLeaveRequests,
  documentRequests, setDocumentRequests,
  mentorRequests, setMentorRequests,
  notices, setNotices,
  performanceHistory, setPerformanceHistory,
  libraryResources, setLibraryResources,
}) {
  const [isLoggedIn, setIsLoggedIn]     = useState(false);
  const [mentorId, setMentorId]         = useState('');
  const [mentorPassword, setMentorPassword] = useState('');
  const [authBusy, setAuthBusy]         = useState(false);
  const [currentView, setCurrentView]   = useState('welcome');
  const [isMenuOpen, setIsMenuOpen]     = useState(false);
  const [isDarkMode, setIsDarkMode]     = useState(false);

  // ─── Local editor states ──────────────────────────────────────────────────
  const [editingNotice, setEditingNotice]       = useState(null);
  const [noticeForm, setNoticeForm]             = useState({ headline:'', category:'General', details:'', crucial:false });
  const [hallTicketLinkDraft, setHallTicketLinkDraft] = useState(hallTicketLink || '');
  const [selectedSemesterEditor, setSelectedSemesterEditor] = useState('Semester 6');
  const [newExperiment, setNewExperiment] = useState({ name: '', labIdx: 0, status: 'Pending Task' }); // ✅ Restored
  const [libraryForm, setLibraryForm]           = useState({ title:'', author:'', link:'' });

  // ─── Theme (uses activeTheme if provided, otherwise falls back to local isDarkMode) ───
  const theme = activeTheme || {
    bg:            isDarkMode ? '#0F172A' : '#F8FAFC',
    surface:       isDarkMode ? '#1E293B' : '#FFFFFF',
    cardBg:        isDarkMode ? '#1E293B' : '#F6EFE2',
    cardBorder:    isDarkMode ? 'rgba(233,213,181,0.12)' : 'rgba(233,213,181,0.7)',
    textPrimary:   isDarkMode ? '#F8FAFC' : '#0F172A',
    textSecondary: isDarkMode ? '#94A3B8' : '#475569',
    border:        isDarkMode ? '#334155' : '#E2E8F0',
    navBg:         isDarkMode ? '#1E293B' : '#FFFFFF',
    cardShadow:    isDarkMode ? 'rgba(0,0,0,0.3)' : 'rgba(15,23,42,0.04)',
    progressTrack: isDarkMode ? '#334155' : 'rgba(15,23,42,0.08)',
  };

  // Alias for cleaner code (use theme everywhere)
  const T = theme;
  const s = styles || {};

  // ─── Firebase Auth persistence ────────────────────────────────────────────
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u && u.email === MENTOR_AUTH_EMAIL) setIsLoggedIn(true);
    });
    return () => unsub();
  }, []);

  // Sync draft when hallTicketLink prop changes from Firestore.
  useEffect(() => {
    setHallTicketLinkDraft(hallTicketLink || '');
  }, [hallTicketLink]);

  // ─── Shared mini-components ───────────────────────────────────────────────
  const Card = ({ children, style = {} }) => (
    <div style={{ backgroundColor:T.surface, border:`1px solid ${T.border}`, borderRadius:'20px', padding:'32px', marginBottom:'24px', boxShadow:`0 4px 16px ${T.cardShadow}`, ...style }}>
      {children}
    </div>
  );

  const Input = ({ value, onChange, placeholder='', type='text', style={} }) => (
    <input type={type} value={value} onChange={onChange} placeholder={placeholder}
      style={{ width:'100%', padding:'10px 14px', fontSize:'14px', borderRadius:'8px', border:`1px solid ${T.border}`, backgroundColor:T.bg, color:T.textPrimary, boxSizing:'border-box', outline:'none', ...style }} />
  );

  const Label = ({ children }) => (
    <label style={{ fontSize:'12px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'0.3px', color:T.textSecondary, display:'block', marginBottom:'6px' }}>{children}</label>
  );

  const PrimaryBtn = ({ onClick, children, disabled=false, style={} }) => (
    <button onClick={onClick} disabled={disabled}
      style={{ backgroundColor: disabled ? '#CBD5E1' : '#E9D5B5', color:'#0F172A', border:'none', borderRadius:'10px', padding:'10px 20px', fontSize:'14px', fontWeight:'600', cursor: disabled ? 'not-allowed' : 'pointer', ...style }}>
      {children}
    </button>
  );

  const SecondaryBtn = ({ onClick, children, color }) => (
    <button onClick={onClick}
      style={{ backgroundColor:T.bg, border:`1px solid ${T.border}`, color: color || T.textPrimary, borderRadius:'8px', padding:'8px 14px', fontSize:'13px', fontWeight:'500', cursor:'pointer' }}>
      {children}
    </button>
  );

  const Badge = ({ children, color='#22C55E' }) => (
    <span style={{ backgroundColor:color+'20', color, border:`1px solid ${color}40`, borderRadius:'20px', padding:'4px 10px', fontSize:'12px', fontWeight:'600' }}>{children}</span>
  );

  const gradePoints = { O:10,'A+':9,A:8,'B+':7,B:6,C:5,F:0 };

  // ─── Sign-in handler ──────────────────────────────────────────────────────
  const handleMentorSignIn = async () => {
    if (mentorId.trim() !== MENTOR_FIXED_ID || mentorPassword !== MENTOR_FIXED_PASSWORD) {
      alert('Invalid Mentor ID or Password.');
      return;
    }
    setAuthBusy(true);
    try {
      await signInWithEmailAndPassword(auth, MENTOR_AUTH_EMAIL, MENTOR_FIXED_PASSWORD);
      setIsLoggedIn(true);
    } catch (err) {
      alert('Firebase sign-in failed. Make sure the mentor account exists in Firebase Console:\n  Email: ' + MENTOR_AUTH_EMAIL + '\n  Password: ' + MENTOR_FIXED_PASSWORD);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = () => {
    signOut(auth).catch(() => {});
    setIsLoggedIn(false);
    if (onLogout) onLogout();
  };

  // ─────────────────────────────────────────────────────────────────────────
  // VIEW RENDERERS
  // ─────────────────────────────────────────────────────────────────────────

  // 1. WELCOME
  const renderWelcome = () => (
    <div style={{ textAlign:'center', marginTop:'80px' }}>
      <div style={{ width:'80px', height:'80px', backgroundColor:'#E9D5B5', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'36px', margin:'0 auto 24px' }}>👋</div>
      <h2 style={{ fontSize:'28px', fontWeight:'800', color:T.textPrimary, margin:'0 0 12px' }}>Welcome, Mentor</h2>
      <p style={{ color:T.textSecondary, fontSize:'15px', maxWidth:'400px', margin:'0 auto 48px' }}>
        Use the ☰ menu to navigate and manage student records, approvals, and notices.
      </p>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:'16px', maxWidth:'700px', margin:'0 auto' }}>
        {[
          { icon:'📊', label:'Edit Dashboard',   view:'dashboard-editor'  },
          { icon:'📝', label:'Marks Tracker',    view:'marks-tracker'     },
          { icon:'🏥', label:'Leave Approvals',  view:'leave-approvals'   },
          { icon:'📢', label:'Notice Board',     view:'notice-board'      },
        ].map(item => (
          <div key={item.view} onClick={() => setCurrentView(item.view)}
            style={{ backgroundColor:T.surface, border:`1px solid ${T.border}`, borderRadius:'16px', padding:'24px 16px', cursor:'pointer', textAlign:'center', transition:'all 0.15s ease' }}>
            <div style={{ fontSize:'28px', marginBottom:'10px' }}>{item.icon}</div>
            <div style={{ fontSize:'14px', fontWeight:'600', color:T.textPrimary }}>{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  );

  // 2. PERFORMANCE DASHBOARD EDITOR
  const renderDashboardEditor = () => (
    <div>
      <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, marginBottom:'24px' }}>📊 Edit Performance Dashboard</h2>
      <Card>
        <h4 style={{ color:T.textPrimary, marginBottom:'20px', fontSize:'16px' }}>Core Metrics</h4>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:'20px' }}>
          {[
            { label: 'CGPA', field: 'cgpa' },
            { label: 'Attendance %', field: 'attendance' },
            { label: 'Internal Average', field: 'internalAvg' },
            { label: 'Tasks Pending', field: 'tasksPending' },
            { label: 'Upcoming Exams', field: 'examsUpcoming' },
          ].map(({ label, field }) => (
            <div key={field}>
              <Label>{label}</Label>
              <Input value={studentData?.[field] || ''} onChange={e => setStudentData(prev => ({ ...prev, [field]: e.target.value }))} placeholder={label} />
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px', flexWrap:'wrap', gap:'12px' }}>
          <h4 style={{ color:T.textPrimary, fontSize:'16px', margin:0 }}>Semester Grade Ledger</h4>
          <select value={selectedSemesterEditor} onChange={e => setSelectedSemesterEditor(e.target.value)}
            style={{ padding:'8px 14px', borderRadius:'8px', border:`1px solid ${T.border}`, backgroundColor:T.bg, color:T.textPrimary, fontSize:'14px', fontWeight:'500' }}>
            {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={`Semester ${n}`}>Semester {n}</option>)}
          </select>
        </div>
        {(performanceHistory || []).filter(r => r.semester === selectedSemesterEditor).length === 0
          ? <p style={{ color:T.textSecondary, textAlign:'center', padding:'24px' }}>No records for {selectedSemesterEditor}.</p>
          : (
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse' }}>
                <thead><tr style={{ borderBottom:`1px solid ${T.border}` }}>
                  {['Code','Subject','Credits','Grade'].map(h => (
                    <th key={h} style={{ padding:'10px 14px', textAlign:'left', fontSize:'12px', fontWeight:'700', textTransform:'uppercase', color:T.textSecondary }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {(performanceHistory || []).map((r, idx) => {
                    if (r.semester !== selectedSemesterEditor) return null;
                    return (
                      <tr key={idx} style={{ borderBottom:`1px solid ${T.border}` }}>
                        <td style={{ padding:'10px 14px', color:T.textPrimary, fontWeight:'600', fontSize:'14px' }}>{r.code}</td>
                        <td style={{ padding:'10px 14px', color:T.textPrimary, fontSize:'14px' }}>{r.name}</td>
                        <td style={{ padding:'10px 14px' }}>
                          <Input value={r.credits} onChange={e => {
                            const updated = [...(performanceHistory || [])];
                            updated[idx] = { ...updated[idx], credits: Number(e.target.value) };
                            setPerformanceHistory(updated);
                          }} style={{ width:'70px' }} />
                        </td>
                        <td style={{ padding:'10px 14px' }}>
                          <select value={r.grade} onChange={e => {
                            const updated = [...(performanceHistory || [])];
                            updated[idx] = { ...updated[idx], grade: e.target.value };
                            setPerformanceHistory(updated);
                          }} style={{ padding:'6px 10px', borderRadius:'8px', border:`1px solid ${T.border}`, backgroundColor:T.bg, color:T.textPrimary, fontWeight:'600' }}>
                            {['O','A+','A','B+','B','C','F'].map(g => <option key={g} value={g}>{g}</option>)}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        <div style={{ marginTop:'16px', padding:'12px 14px', backgroundColor:T.bg, borderRadius:'10px', fontSize:'14px', color:T.textSecondary, border:`1px solid ${T.border}` }}>
          {(() => {
            const sem = (performanceHistory || []).filter(r => r.semester === selectedSemesterEditor);
            let totalC = 0, totalP = 0;
            sem.forEach(r => { totalC += r.credits; totalP += r.credits * (gradePoints[r.grade] || 0); });
            const sgpa = totalC > 0 ? (totalP / totalC).toFixed(2) : '—';
            return <span>Calculated SGPA for {selectedSemesterEditor}: <strong style={{ color:T.textPrimary, fontSize:'16px' }}>{sgpa}</strong></span>;
          })()}
        </div>
      </Card>
    </div>
  );

  // 3. MARKS TRACKER
  const renderMarksTracker = () => (
    <div>
      <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, marginBottom:'24px' }}>📝 Internal Marks Tracker</h2>
      {(marks || []).map((m, idx) => (
        <Card key={idx}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'20px', gap:'12px' }}>
            <h4 style={{ color:T.textPrimary, fontSize:'15px', margin:0 }}>{m.name || 'New Subject'}</h4>
            <button onClick={() => { const u = [...(marks||[])]; u.splice(idx,1); setMarks(u); }}
              style={{ background:'none', border:'none', color:'#EF4444', fontSize:'18px', cursor:'pointer', lineHeight:1 }}>✕</button>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:'16px' }}>
            {[
              { label: 'Subject Name', field: 'name' },
              { label: 'Faculty / Instructor', field: 'instructor' },
              { label: 'Assignments', field: 'assignments' },
              { label: 'Mid-Term Test 1', field: 't1' },
              { label: 'Mid-Term Test 2', field: 't2' },
              { label: 'Attendance Factor', field: 'attendancePct' },
              { label: 'Combined Score', field: 'combined' },
              { label: 'Percentage %', field: 'percentage' },
              { label: 'Grade', field: 'grade' },
            ].map(({ label, field }) => (
              <div key={field}>
                <Label>{label}</Label>
                <Input value={m[field] || ''} onChange={e => {
                  const updated = [...(marks||[])];
                  updated[idx] = { ...updated[idx], [field]: field === 'percentage' ? Number(e.target.value) : e.target.value };
                  setMarks(updated);
                }} placeholder={label} />
              </div>
            ))}
          </div>
        </Card>
      ))}
      <PrimaryBtn onClick={() => {
        const newSubject = {
          name: 'New Subject', instructor: '', assignments: '', t1: '', t2: '',
          attendancePct: '', combined: '', percentage: 0, grade: '-',
        };
        setMarks([...(marks||[]), newSubject]);
      }}>+ Add Subject</PrimaryBtn>
    </div>
  );

  // 4. TIMETABLE EDITOR
  const renderTimetableEditor = () => (
    <div>
      <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, marginBottom:'24px' }}>📅 Class & Exam Timetable Editor</h2>
      {['academic','exam'].map(mode => (
        <Card key={mode}>
          <h4 style={{ color:T.textPrimary, marginBottom:'20px', fontSize:'15px' }}>{mode === 'academic' ? '🏫 Lecture Schedule' : '📋 Exam Schedule'}</h4>
          {(timetable?.[mode] || []).map((row, idx) => (
            <div key={idx} style={{ display:'grid', gridTemplateColumns:'1fr 2fr 1fr auto', gap:'12px', alignItems:'center', marginBottom:'12px', padding:'12px', backgroundColor:T.bg, borderRadius:'10px', border:`1px solid ${T.border}` }}>
              <Input value={row.time} onChange={e => { const u = { ...timetable }; u[mode][idx].time = e.target.value; setTimetable(u); }} placeholder="Time" />
              <Input value={row.subject} onChange={e => { const u = { ...timetable }; u[mode][idx].subject = e.target.value; setTimetable(u); }} placeholder="Subject" />
              <Input value={row.location} onChange={e => { const u = { ...timetable }; u[mode][idx].location = e.target.value; setTimetable(u); }} placeholder="Room / Hall" />
              <button onClick={() => { const u = { ...timetable }; u[mode].splice(idx,1); setTimetable({...u}); }}
                style={{ background:'none', border:'none', color:'#EF4444', fontSize:'18px', cursor:'pointer', padding:'4px' }}>✕</button>
            </div>
          ))}
          <PrimaryBtn onClick={() => { const u = { ...timetable }; u[mode] = [...(u[mode]||[]), { time:'', subject:'', location:'' }]; setTimetable(u); }}>+ Add Entry</PrimaryBtn>
        </Card>
      ))}
    </div>
  );

  // 5. LAB RECORDS EDITOR
  const renderLabEditor = () => (
    <div>
      <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, marginBottom:'24px' }}>🔬 Lab Records & Manuals</h2>
      {(labRecords || []).map((lab, labIdx) => (
        <Card key={labIdx}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px', flexWrap:'wrap', gap:'12px' }}>
            <div style={{ flex:1, minWidth:'200px' }}>
              <Label>Lab Name</Label>
              <Input value={lab.name} onChange={e => { const u=[...labRecords]; u[labIdx].name=e.target.value; setLabRecords(u); }} />
            </div>
            <div style={{ flex:1, minWidth:'200px' }}>
              <Label>Lab Director</Label>
              <Input value={lab.instructor} onChange={e => { const u=[...labRecords]; u[labIdx].instructor=e.target.value; setLabRecords(u); }} />
            </div>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
            {(lab.experiments || []).map((exp, expIdx) => (
              <div key={expIdx} style={{ display:'grid', gridTemplateColumns:'2fr 1fr auto', gap:'12px', alignItems:'center', padding:'10px 14px', backgroundColor:T.bg, borderRadius:'10px', border:`1px solid ${T.border}` }}>
                <Input value={exp.name} onChange={e => { const u=[...labRecords]; u[labIdx].experiments[expIdx].name=e.target.value; setLabRecords(u); }} placeholder="Experiment name" />
                <select value={exp.status} onChange={e => { const u=[...labRecords]; u[labIdx].experiments[expIdx].status=e.target.value; setLabRecords(u); }}
                  style={{ padding:'8px 12px', borderRadius:'8px', border:`1px solid ${T.border}`, backgroundColor:T.bg, color:T.textPrimary, fontWeight:'600' }}>
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Pending Task">Pending Task</option>
                </select>
                <button onClick={() => { const u=[...labRecords]; u[labIdx].experiments.splice(expIdx,1); setLabRecords([...u]); }}
                  style={{ background:'none', border:'none', color:'#EF4444', fontSize:'18px', cursor:'pointer' }}>✕</button>
              </div>
            ))}
          </div>
          <div style={{ marginTop:'14px' }}>
            <PrimaryBtn onClick={() => { const u=[...labRecords]; u[labIdx].experiments=[...(u[labIdx].experiments||[]),{ name:'New Experiment', status:'Pending Task' }]; setLabRecords(u); }}>+ Add Experiment</PrimaryBtn>
          </div>
        </Card>
      ))}
      <PrimaryBtn onClick={() => setLabRecords([...(labRecords||[]), { name:'New Lab', instructor:'', experiments:[] }])}>+ Add Lab</PrimaryBtn>
    </div>
  );

  // 6. HALL TICKET LINK EDITOR
  const renderHallTicketEditor = () => (
    <div>
      <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, marginBottom:'24px' }}>🎫 Hall Ticket Registry</h2>
      <Card>
        <p style={{ color:T.textSecondary, marginBottom:'20px', fontSize:'14px' }}>
          Update the download link behind the "Download Official Hall Ticket" button in the Student Hub.
        </p>
        <Label>Hall Ticket PDF Download URL</Label>
        <Input value={hallTicketLinkDraft} onChange={e => setHallTicketLinkDraft(e.target.value)} placeholder="[university.portal](https://university.portal/hallticket/2024EC.pdf)" />
        <div style={{ marginTop:'16px', display:'flex', gap:'12px' }}>
          <PrimaryBtn onClick={() => { setHallTicketLink(hallTicketLinkDraft); alert('✅ Hall ticket link updated! Students will now be directed to the new URL.'); }}>Save Link</PrimaryBtn>
          <SecondaryBtn onClick={() => window.open(hallTicketLinkDraft,'_blank')}>Preview Link ↗</SecondaryBtn>
        </div>
        {hallTicketLink && (
          <div style={{ marginTop:'16px', padding:'12px 16px', backgroundColor:'#F0FDF4', border:'1px solid #86EFAC', borderRadius:'10px', fontSize:'13px', color:'#15803D' }}>
            ✅ Current active link: <strong>{hallTicketLink}</strong>
          </div>
        )}
      </Card>
    </div>
  );

  // 7. LEAVE APPROVALS
  const renderLeaveApprovals = () => {
    const pending  = (leaveRequests||[]).filter(r => r.status === 'Pending Audit');
    const resolved = (leaveRequests||[]).filter(r => r.status !== 'Pending Audit');
    return (
      <div>
        <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, marginBottom:'24px' }}>🏥 Medical & Duty Leave Approvals</h2>
        {pending.length === 0 && <Card><p style={{ color:T.textSecondary, textAlign:'center', padding:'20px' }}>✅ No pending leave requests.</p></Card>}
        {pending.map((req) => {
          const realIdx = (leaveRequests||[]).indexOf(req);
          return (
            <Card key={req.id} style={{ borderLeft:'5px solid #F59E0B' }}>
              <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:'12px', marginBottom:'16px' }}>
                <div>
                  <div style={{ fontWeight:'700', color:T.textPrimary, fontSize:'15px' }}>{req.id}</div>
                  <div style={{ color:T.textSecondary, fontSize:'13px', marginTop:'4px' }}>{req.type}</div>
                </div>
                <Badge color="#F59E0B">Pending</Badge>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:'12px', marginBottom:'16px' }}>
                <div>
                  <div style={{ fontSize:'11px', color:T.textSecondary, fontWeight:'700', textTransform:'uppercase' }}>Date Range</div>
                  <div style={{ color:T.textPrimary, fontSize:'14px', marginTop:'4px' }}>{req.from} → {req.to}</div>
                </div>
                <div>
                  <div style={{ fontSize:'11px', color:T.textSecondary, fontWeight:'700', textTransform:'uppercase' }}>Applied On</div>
                  <div style={{ color:T.textPrimary, fontSize:'14px', marginTop:'4px' }}>{req.appliedOn}</div>
                </div>
              </div>
              <div style={{ padding:'12px 16px', backgroundColor:T.bg, borderRadius:'10px', fontSize:'14px', color:T.textSecondary, marginBottom:'16px', border:`1px solid ${T.border}` }}>{req.reason}</div>
              <div style={{ display:'flex', gap:'12px' }}>
                <PrimaryBtn onClick={() => { const u=[...(leaveRequests||[])]; u[realIdx]={...u[realIdx],status:'Approved'}; setLeaveRequests(u); }}>✅ Approve</PrimaryBtn>
                <button onClick={() => { const u=[...(leaveRequests||[])]; u[realIdx]={...u[realIdx],status:'Rejected'}; setLeaveRequests(u); }}
                  style={{ backgroundColor:'#FEE2E2', color:'#DC2626', border:'1px solid #FECACA', borderRadius:'10px', padding:'10px 20px', fontSize:'14px', fontWeight:'600', cursor:'pointer' }}>❌ Reject</button>
              </div>
            </Card>
          );
        })}
        {resolved.length > 0 && (
          <>
            <h3 style={{ color:T.textSecondary, fontSize:'14px', fontWeight:'700', textTransform:'uppercase', marginBottom:'16px' }}>Resolved Requests</h3>
            {resolved.map((req) => (
              <Card key={req.id} style={{ opacity:0.75 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <div style={{ fontWeight:'700', color:T.textPrimary }}>{req.id}</div>
                    <div style={{ color:T.textSecondary, fontSize:'13px' }}>{req.type} • {req.from} → {req.to}</div>
                  </div>
                  <Badge color={req.status === 'Approved' ? '#22C55E' : '#EF4444'}>{req.status}</Badge>
                </div>
              </Card>
            ))}
          </>
        )}
      </div>
    );
  };

  // 8. DOCUMENT REQUESTS
  const renderDocumentRequests = () => (
    <div>
      <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, marginBottom:'24px' }}>📜 Document Request Desk</h2>
      {(documentRequests||[]).length === 0 && <Card><p style={{ color:T.textSecondary, textAlign:'center', padding:'20px' }}>No document requests yet.</p></Card>}
      {(documentRequests||[]).map((req, idx) => {
        const bc = req.status === 'Processing' ? '#F59E0B' : req.status === 'Available' ? '#22C55E' : '#94A3B8';
        return (
          <Card key={idx} style={{ borderLeft:`5px solid ${bc}` }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'12px' }}>
              <div>
                <div style={{ fontWeight:'700', color:T.textPrimary, fontSize:'15px' }}>{req.id}</div>
                <div style={{ color:T.textSecondary, fontSize:'13px', marginTop:'4px' }}>{req.docName}</div>
                <div style={{ color:T.textSecondary, fontSize:'12px', marginTop:'4px' }}>Requested: {req.requestedOn}</div>
              </div>
              <Badge color={bc}>{req.status}</Badge>
            </div>
            {/* Show link if present (supports both 'link' and 'docLink' for backwards compat) */}
            {(req.link || req.docLink) && (
              <div style={{ marginTop:'10px', fontSize:'12px', color:T.textSecondary, wordBreak:'break-all' }}>
                🔗 Link: <a href={req.link || req.docLink} target="_blank" rel="noreferrer" style={{ color:'#2563EB' }}>{req.link || req.docLink}</a>
              </div>
            )}
            <div style={{ marginTop:'16px', display:'flex', gap:'12px', flexWrap:'wrap' }}>
              {req.status !== 'Available' && (
                <>
                  <PrimaryBtn onClick={() => { const u=[...(documentRequests||[])]; u[idx]={...u[idx],status:'Processing'}; setDocumentRequests(u); }}>Mark Processing</PrimaryBtn>
                  <PrimaryBtn onClick={() => { const u=[...(documentRequests||[])]; u[idx]={...u[idx],status:'Available'}; setDocumentRequests(u); }}>✅ Mark Available</PrimaryBtn>
                </>
              )}
              {/* Attach/update link button */}
              <SecondaryBtn onClick={() => {
                const link = window.prompt('Paste the document download link to send to the student:', req.link || req.docLink || '');
                if (link !== null && link.trim()) {
                  const u=[...(documentRequests||[])];
                  u[idx]={ ...u[idx], link: link.trim(), docLink: link.trim(), status:'Available' };
                  setDocumentRequests(u);
                }
              }}>🔗 {(req.link || req.docLink) ? 'Update Link' : 'Add Link'}</SecondaryBtn>
            </div>
          </Card>
        );
      })}
    </div>
  );

  // 9. MENTOR CONNECT REQUESTS
  const renderMentorRequests = () => (
    <div>
      <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, marginBottom:'24px' }}>🤝 Mentor Connect Requests</h2>
      {(mentorRequests||[]).length === 0 && <Card><p style={{ color:T.textSecondary, textAlign:'center', padding:'20px' }}>No mentoring requests yet.</p></Card>}
      {(mentorRequests||[]).map((req, idx) => {
        const bc = req.status === 'Pending' ? '#F59E0B' : req.status === 'Confirmed' ? '#22C55E' : '#EF4444';
        return (
          <Card key={idx} style={{ borderLeft:`5px solid ${bc}` }}>
            <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:'12px', marginBottom:'16px' }}>
              <div>
                <div style={{ fontWeight:'700', color:T.textPrimary, fontSize:'15px' }}>{req.slot}</div>
                <div style={{ color:T.textSecondary, fontSize:'13px', marginTop:'4px' }}>Requested on {req.requestedOn}</div>
              </div>
              <Badge color={bc}>{req.status}</Badge>
            </div>
            {req.status === 'Pending' && (
              <div style={{ display:'flex', gap:'12px' }}>
                <PrimaryBtn onClick={() => { const u=[...(mentorRequests||[])]; u[idx]={...u[idx],status:'Confirmed'}; setMentorRequests(u); }}>✅ Confirm Slot</PrimaryBtn>
                <button onClick={() => { const u=[...(mentorRequests||[])]; u[idx]={...u[idx],status:'Declined'}; setMentorRequests(u); }}
                  style={{ backgroundColor:'#FEE2E2', color:'#DC2626', border:'1px solid #FECACA', borderRadius:'10px', padding:'10px 20px', fontSize:'14px', fontWeight:'600', cursor:'pointer' }}>❌ Decline</button>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );

  // 10. NOTICE BOARD
  const renderNoticeBoard = () => {
    const startEdit = (notice, idx) => { setEditingNotice(idx); setNoticeForm({ ...notice }); };
    const startNew  = () => { setEditingNotice('new'); setNoticeForm({ headline:'', category:'General', details:'', crucial:false }); };
    const saveNotice = () => {
      if (editingNotice === 'new') {
        const newNotice = { ...noticeForm, timestamp: new Date().toLocaleDateString('en-IN',{month:'long',day:'numeric',year:'numeric'}) };
        setNotices([newNotice, ...(notices||[])]);
      } else {
        const u=[...(notices||[])];
        u[editingNotice]={ ...noticeForm, timestamp:u[editingNotice].timestamp };
        setNotices(u);
      }
      setEditingNotice(null);
    };
    const deleteNotice = (idx) => {
      if (window.confirm('Delete this notice?')) {
        const u=[...(notices||[])]; u.splice(idx,1); setNotices(u);
      }
    };
    return (
      <div>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px', flexWrap:'wrap', gap:'12px' }}>
          <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, margin:0 }}>📢 Notice Board</h2>
          <PrimaryBtn onClick={startNew}>+ New Notice</PrimaryBtn>
        </div>
        {editingNotice !== null && (
          <Card style={{ border:'2px solid #E9D5B5' }}>
            <h4 style={{ color:T.textPrimary, marginBottom:'20px' }}>{editingNotice === 'new' ? '✏️ Create Notice' : '✏️ Edit Notice'}</h4>
            <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
              <div>
                <Label>Headline</Label>
                <Input value={noticeForm.headline} onChange={e => setNoticeForm(p=>({...p,headline:e.target.value}))} placeholder="Notice headline..." />
              </div>
              <div>
                <Label>Category</Label>
                <select value={noticeForm.category} onChange={e => setNoticeForm(p=>({...p,category:e.target.value}))}
                  style={{ width:'100%', padding:'10px 14px', fontSize:'14px', borderRadius:'8px', border:`1px solid ${T.border}`, backgroundColor:T.bg, color:T.textPrimary }}>
                  {['General','Examination','Placement','Events'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <Label>Details</Label>
                <textarea value={noticeForm.details} onChange={e => setNoticeForm(p=>({...p,details:e.target.value}))} rows="4" placeholder="Full notice content..."
                  style={{ width:'100%', padding:'10px 14px', fontSize:'14px', borderRadius:'8px', border:`1px solid ${T.border}`, backgroundColor:T.bg, color:T.textPrimary, boxSizing:'border-box', resize:'none', outline:'none' }} />
              </div>
              <label style={{ display:'flex', alignItems:'center', gap:'10px', cursor:'pointer', fontSize:'14px', color:T.textPrimary }}>
                <input type="checkbox" checked={noticeForm.crucial} onChange={e => setNoticeForm(p=>({...p,crucial:e.target.checked}))} />
                Mark as Critical Notice
              </label>
              <div style={{ display:'flex', gap:'12px' }}>
                <PrimaryBtn onClick={saveNotice}>{editingNotice === 'new' ? 'Post Notice' : 'Save Changes'}</PrimaryBtn>
                <SecondaryBtn onClick={() => setEditingNotice(null)}>Cancel</SecondaryBtn>
              </div>
            </div>
          </Card>
        )}
        {(notices||[]).length === 0 && editingNotice === null && (
          <Card><p style={{ color:T.textSecondary, textAlign:'center', padding:'20px' }}>No notices posted yet. Click "+ New Notice" to add one.</p></Card>
        )}
        {(notices||[]).map((notice, idx) => (
          <Card key={idx} style={{ borderLeft: notice.crucial ? '5px solid #EF4444' : '5px solid #E9D5B5' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'12px', marginBottom:'12px' }}>
              <div style={{ display:'flex', gap:'10px', alignItems:'center', flexWrap:'wrap' }}>
                <Badge color={notice.crucial ? '#EF4444' : '#64748B'}>{notice.category}</Badge>
                {notice.crucial && <Badge color="#EF4444">⚠ Critical</Badge>}
              </div>
              <div style={{ display:'flex', gap:'8px' }}>
                <SecondaryBtn onClick={() => startEdit(notice,idx)}>✏️ Edit</SecondaryBtn>
                <SecondaryBtn onClick={() => deleteNotice(idx)} color="#EF4444">🗑 Delete</SecondaryBtn>
              </div>
            </div>
            <h4 style={{ color:T.textPrimary, fontSize:'16px', fontWeight:'700', margin:'0 0 8px' }}>{notice.headline}</h4>
            <p style={{ color:T.textSecondary, fontSize:'14px', lineHeight:'1.6', margin:'0 0 8px' }}>{notice.details}</p>
            <small style={{ color:T.textSecondary }}>{notice.timestamp}</small>
          </Card>
        ))}
      </div>
    );
  };

  // 11. DIGITAL LIBRARY MANAGEMENT
  const renderLibraryManagement = () => {
    const addResource = () => {
      if (!libraryForm.title.trim()) { alert('Please enter a title for the resource.'); return; }
      const newResource = {
        id:`LIB-${Math.floor(1000+Math.random()*9000)}`,
        title:libraryForm.title.trim(),
        author:libraryForm.author.trim(),
        link:libraryForm.link.trim(),
        status:'Pending',
      };
      setLibraryResources([newResource, ...(libraryResources||[])]);
      setLibraryForm({ title:'', author:'', link:'' });
    };
    const setResourceStatus = (idx, status) => {
      const u=[...(libraryResources||[])]; u[idx]={...u[idx],status}; setLibraryResources(u);
    };
    const deleteResource = (idx) => {
      if (window.confirm('Delete this resource?')) {
        const u=[...(libraryResources||[])]; u.splice(idx,1); setLibraryResources(u);
      }
    };
    return (
      <div>
        <h2 style={{ fontSize:'22px', fontWeight:'700', color:T.textPrimary, marginBottom:'24px' }}>📚 Digital Library Management</h2>
        <Card style={{ border:'2px solid #E9D5B5' }}>
          <h4 style={{ color:T.textPrimary, marginBottom:'20px', fontSize:'16px' }}>+ Share a New Resource</h4>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'16px', marginBottom:'16px' }}>
            <div><Label>Title</Label><Input value={libraryForm.title} onChange={e=>setLibraryForm(p=>({...p,title:e.target.value}))} placeholder="e.g. VLSI Design Reference Notes" /></div>
            <div><Label>Author</Label><Input value={libraryForm.author} onChange={e=>setLibraryForm(p=>({...p,author:e.target.value}))} placeholder="e.g. Prof. Hari Prasad" /></div>
            <div><Label>Download Link</Label><Input value={libraryForm.link} onChange={e=>setLibraryForm(p=>({...p,link:e.target.value}))} placeholder="https://..." /></div>
          </div>
          <PrimaryBtn onClick={addResource}>+ Add Resource</PrimaryBtn>
        </Card>
        {(libraryResources||[]).length === 0 && <Card><p style={{ color:T.textSecondary, textAlign:'center', padding:'20px' }}>No resources added yet.</p></Card>}
        {(libraryResources||[]).map((res, idx) => {
          const bc = res.status === 'Approved' ? '#22C55E' : res.status === 'Disapproved' ? '#EF4444' : '#F59E0B';
          return (
            <Card key={res.id||idx} style={{ borderLeft:`5px solid ${bc}` }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'12px', marginBottom:'12px' }}>
                <div>
                  <div style={{ fontWeight:'700', color:T.textPrimary, fontSize:'15px' }}>{res.title}</div>
                  <div style={{ color:T.textSecondary, fontSize:'13px', marginTop:'4px' }}>Author: {res.author||'N/A'}</div>
                  {res.link && <div style={{ marginTop:'6px', fontSize:'12px', wordBreak:'break-all' }}>🔗 <a href={res.link} target="_blank" rel="noreferrer" style={{ color:'#2563EB' }}>{res.link}</a></div>}
                </div>
                <Badge color={bc}>{res.status}</Badge>
              </div>
              <div style={{ display:'flex', gap:'12px', flexWrap:'wrap' }}>
                <PrimaryBtn onClick={() => setResourceStatus(idx,'Approved')}>✅ Approve</PrimaryBtn>
                <button onClick={() => setResourceStatus(idx,'Disapproved')}
                  style={{ backgroundColor:'#FEE2E2', color:'#DC2626', border:'1px solid #FECACA', borderRadius:'10px', padding:'10px 20px', fontSize:'14px', fontWeight:'600', cursor:'pointer' }}>❌ Disapprove</button>
                <SecondaryBtn onClick={() => deleteResource(idx)} color="#EF4444">🗑 Delete</SecondaryBtn>
              </div>
            </Card>
          );
        })}
      </div>
    );
  };

  // ─── Router ───────────────────────────────────────────────────────────────
  const renderContent = () => {
    switch (currentView) {
      case 'dashboard-editor':  return renderDashboardEditor();
      case 'marks-tracker':     return renderMarksTracker();
      case 'timetable-editor':  return renderTimetableEditor();
      case 'lab-editor':        return renderLabEditor();
      case 'hall-ticket-editor':return renderHallTicketEditor();
      case 'leave-approvals':   return renderLeaveApprovals();
      case 'document-requests': return renderDocumentRequests();
      case 'mentor-requests':   return renderMentorRequests();
      case 'notice-board':      return renderNoticeBoard();
      case 'library-management':return renderLibraryManagement();
      default:                  return renderWelcome();
    }
  };

  const menuItems = [
    { section:'1. Academic & Exam Ops', items:[
      { id:'dashboard-editor',   label:'📊 Performance Dashboard' },
      { id:'marks-tracker',      label:'📝 Internal Marks Tracker' },
      { id:'timetable-editor',   label:'📅 Class & Exam Timetable' },
      { id:'lab-editor',         label:'🔬 Lab Records & Manuals' },
      { id:'hall-ticket-editor', label:'🎫 Hall Ticket Registry' },
    ]},
    { section:'2. Student Administration', items:[
      { id:'leave-approvals',    label:'🏥 Medical & Duty Leave' },
      { id:'document-requests',  label:'📜 Document Request Desk' },
    ]},
    { section:'3. Campus Resources', items:[
      { id:'mentor-requests',    label:'🤝 Mentor Connect Desk' },
      { id:'library-management', label:'📚 Digital Library' },
    ]},
    { section:'4. Announcements', items:[
      { id:'notice-board',       label:'📢 Notice Board Feed' },
    ]},
  ];

  const pendingLeaveCount   = (leaveRequests||[]).filter(r => r.status === 'Pending Audit').length;
  const pendingDocCount     = (documentRequests||[]).filter(r => r.status === 'Pending').length;
  const pendingMentorCount  = (mentorRequests||[]).filter(r => r.status === 'Pending').length;
  const pendingLibraryCount = (libraryResources||[]).filter(r => r.status === 'Pending').length;

  const badgeCount = (id) => {
    if (id === 'leave-approvals'    && pendingLeaveCount > 0)   return pendingLeaveCount;
    if (id === 'document-requests'  && pendingDocCount > 0)     return pendingDocCount;
    if (id === 'mentor-requests'    && pendingMentorCount > 0)  return pendingMentorCount;
    if (id === 'library-management' && pendingLibraryCount > 0) return pendingLibraryCount;
    return null;
  };

  // ─── Login screen ─────────────────────────────────────────────────────────
  if (!isLoggedIn) {
    return (
      <div style={{ minHeight:'100vh', backgroundColor:T.bg, display:'flex', alignItems:'center', justifyContent:'center', padding:'24px' }}>
        <div style={{ width:'100%', maxWidth:'400px', backgroundColor:T.surface, borderRadius:'24px', padding:'40px', border:`1px solid ${T.border}`, boxShadow:`0 8px 32px ${T.cardShadow}` }}>
          <div style={{ textAlign:'center', marginBottom:'32px' }}>
            <div style={{ width:'64px', height:'64px', backgroundColor:'#E9D5B5', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'28px', margin:'0 auto 16px' }}>🎓</div>
            <h2 style={{ fontSize:'22px', fontWeight:'800', color:T.textPrimary, margin:'0 0 6px' }}>Mentor Hub</h2>
            <p style={{ color:T.textSecondary, fontSize:'14px', margin:0 }}>Sign in with your mentor credentials</p>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
            <div>
              <Label>Mentor ID</Label>
              <Input value={mentorId} onChange={e => setMentorId(e.target.value)} placeholder="e.g. MENTOR001" />
            </div>
            <div>
              <Label>Password</Label>
              <Input type="password" value={mentorPassword} onChange={e => setMentorPassword(e.target.value)} placeholder="Enter your password" />
            </div>
            <PrimaryBtn onClick={handleMentorSignIn} disabled={authBusy} style={{ width:'100%', marginTop:'8px' }}>
              {authBusy ? 'Please wait…' : 'Sign In →'}
            </PrimaryBtn>
            {onBackToPortal && (
              <button onClick={onBackToPortal} style={{ background:'none', border:'none', color:T.textSecondary, fontSize:'13px', cursor:'pointer', marginTop:'4px' }}>
                ← Back to Student Portal
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ─── Main mentor portal ───────────────────────────────────────────────────
  return (
    <div style={{ minHeight:'100vh', backgroundColor:T.bg }}>
      {/* TOP NAV */}
      <nav style={{ position:'sticky', top:0, zIndex:105, display:'flex', alignItems:'center', justifyContent:'space-between', height:'64px', padding:'0 24px', backgroundColor:T.navBg, borderBottom:`1px solid ${T.border}`, boxSizing:'border-box' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'16px' }}>
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} style={{ fontSize:'22px', background:'none', border:'none', cursor:'pointer', color:T.textPrimary, padding:'4px 8px' }}>☰</button>
          <span style={{ fontWeight:'700', fontSize:'16px', color:T.textPrimary }}>Mentor Hub</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'16px' }}>
          <button onClick={() => setIsDarkMode(!isDarkMode)} style={{ background:'none', border:'none', fontSize:'20px', cursor:'pointer', padding:'6px' }}>{isDarkMode ? '☀️' : '🌙'}</button>
          {onLogout && (
            <button onClick={handleLogout} style={{ backgroundColor:'#FEE2E2', border:'1px solid #FECACA', color:'#DC2626', borderRadius:'8px', padding:'8px 14px', fontSize:'13px', fontWeight:'600', cursor:'pointer' }}>🚪 Logout</button>
          )}
        </div>
      </nav>

      {/* SIDEBAR */}
      <div style={{ position:'fixed', top:0, left:0, height:'100vh', width:'300px', backgroundColor:T.surface, borderRight:`1px solid ${T.border}`, zIndex:210, transform: isMenuOpen ? 'translateX(0)' : 'translateX(-100%)', transition:'transform 0.3s cubic-bezier(0.4,0,0.2,1)', padding:'24px', boxSizing:'border-box', overflowY:'auto' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'28px', paddingBottom:'16px', borderBottom:`1px solid ${T.border}` }}>
          <span style={{ fontWeight:'800', fontSize:'17px', color:T.textPrimary }}>Mentor Hub</span>
          <button onClick={() => setIsMenuOpen(false)} style={{ background:'none', border:'none', fontSize:'22px', cursor:'pointer', color:T.textSecondary }}>×</button>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:'24px' }}>
          <li onClick={() => { setCurrentView('welcome'); setIsMenuOpen(false); }}
            style={{ listStyle:'none', padding:'10px 14px', borderRadius:'10px', cursor:'pointer', fontSize:'13px', fontWeight:'600', color:T.textPrimary, backgroundColor: currentView==='welcome' ? '#E9D5B5' : 'transparent' }}>
            🏠 Welcome
          </li>
          {menuItems.map(({ section, items }) => (
            <div key={section}>
              <div style={{ fontSize:'11px', fontWeight:'700', textTransform:'uppercase', letterSpacing:'0.8px', color:'#94A3B8', marginBottom:'8px' }}>{section}</div>
              <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:'2px' }}>
                {items.map(item => {
                  const cnt = badgeCount(item.id);
                  return (
                    <li key={item.id} onClick={() => { setCurrentView(item.id); setIsMenuOpen(false); }}
                      style={{ padding:'10px 14px', borderRadius:'10px', cursor:'pointer', fontSize:'13px', fontWeight: currentView===item.id ? '600' : '500', backgroundColor: currentView===item.id ? '#E9D5B5' : 'transparent', color: currentView===item.id ? '#0F172A' : T.textPrimary, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <span>{item.label}</span>
                      {cnt && <span style={{ backgroundColor:'#EF4444', color:'white', borderRadius:'50%', width:'20px', height:'20px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'11px', fontWeight:'700' }}>{cnt}</span>}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* OVERLAY */}
      {isMenuOpen && <div onClick={() => setIsMenuOpen(false)} style={{ position:'fixed', top:0, left:0, width:'100vw', height:'100vh', backgroundColor:'rgba(15,23,42,0.15)', backdropFilter:'blur(3px)', zIndex:199 }} />}

      {/* MAIN CONTENT */}
      <main style={{ maxWidth:'1200px', margin:'0 auto', padding:'40px 24px', boxSizing:'border-box' }}>
        {renderContent()}
      </main>
    </div>
  );
}
