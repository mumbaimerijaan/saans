import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  AssistanceRequest,
  Equipment,
  Facility,
  CommunityReport,
  AQIReport,
  VolunteerTasksResponse,
  VolunteerMatch,
  VolunteerTask,
  AdminStats
} from '../types';
import { AqiBadge } from '../components/AqiBadge';
import {
  LayoutDashboard,
  User,
  Wrench,
  HeartHandshake,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Users
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { user, household, switchRoleQuick, isLoading: authLoading } = useAuth();

  const [aqReport, setAqReport] = useState<AQIReport | null>(null);
  const [requests, setRequests] = useState<AssistanceRequest[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [volunteerTasks, setVolunteerTasks] = useState<VolunteerTasksResponse | null>(null);
  const [adminOverview, setAdminOverview] = useState<AdminStats | null>(null);

  const [completingTask, setCompletingTask] = useState<VolunteerTask | null>(null);
  const [completionNotes, setCompletionNotes] = useState('');

  const [assigningReq, setAssigningReq] = useState<AssistanceRequest | null>(null);
  const [volunteerMatches, setVolunteerMatches] = useState<VolunteerMatch[]>([]);
  const [assignLoading, setAssignLoading] = useState(false);

  const loadDashboardData = async () => {
    try {
      const [aq, reqs, eq, facs, rep] = await Promise.all([
        api.getCurrentAirQuality(19.0760, 72.8777, user?.city || 'Mumbai', user?.neighbourhood || 'Bandra West'),
        api.getRequests(),
        api.getEquipment(),
        api.getFacilities(),
        api.getReports(),
      ]);

      setAqReport(aq);
      setRequests(reqs.requests || []);
      setEquipment(eq.equipment || []);
      setFacilities(facs.facilities || []);
      setReports(rep.reports || []);

      if (user?.accountType === 'volunteer') {
        const vTasks = await api.getVolunteerTasks();
        setVolunteerTasks(vTasks);
      }

      if (user?.accountType === 'admin') {
        const overview = await api.getAdminOverview();
        setAdminOverview(overview.stats);
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const handleAcceptTask = async (assignmentId: string) => {
    try {
      await api.acceptVolunteerTask(assignmentId);
      alert('Task accepted! You are now the active field volunteer for this request.');
      await loadDashboardData();
    } catch (err: any) {
      alert(err.message || 'Action failed');
    }
  };

  const handleCompleteTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingTask) return;
    try {
      await api.completeVolunteerTask(completingTask.assignment.id, completionNotes);
      alert('Task marked as completed! Community impact record updated.');
      setCompletingTask(null);
      setCompletionNotes('');
      await loadDashboardData();
    } catch (err: any) {
      alert(err.message || 'Action failed');
    }
  };

  const handleOpenAssignModal = async (req: AssistanceRequest) => {
    setAssigningReq(req);
    setAssignLoading(true);
    try {
      const res = await api.getRequestMatches(req.id);
      setVolunteerMatches(res.matches || []);
    } catch (err) {
      console.error(err);
    } finally {
      setAssignLoading(false);
    }
  };

  const handleConfirmAssignment = async (volunteerId: string) => {
    if (!assigningReq) return;
    try {
      await api.assignVolunteerToRequest(assigningReq.id, volunteerId);
      alert('Volunteer successfully assigned! Notification dispatched.');
      setAssigningReq(null);
      await loadDashboardData();
    } catch (err: any) {
      alert(err.message || 'Assignment failed');
    }
  };

  const handleModerateReport = async (id: string, status: string) => {
    try {
      await api.updateReportStatus(id, status, `Moderated by admin ${user?.fullName}`);
      alert(`Report marked as ${status}.`);
      await loadDashboardData();
    } catch (err: any) {
      alert(err.message || 'Moderation failed');
    }
  };

  if (authLoading && !user) {
    return (
      <div className="min-h-screen py-24 text-center flex flex-col items-center justify-center space-y-3">
        <Clock className="w-8 h-8 animate-spin text-cyan-600 mx-auto" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Loading your AURA workspace...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen py-16 px-4">
        <div className="aura-card max-w-2xl mx-auto p-8 rounded-3xl text-center space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-cyan-50 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mx-auto border border-cyan-200 dark:border-cyan-500/30">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white font-display">Select Your Community Role</h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
              AURA features dedicated workflows for citizens, volunteers, equipment donors, and coordinators. Choose a persona:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
            <button
              onClick={() => switchRoleQuick('citizen')}
              className="btn-streak p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs shadow-sm"
            >
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
                <User className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <span>Priya Sharma (Citizen)</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Kurla West &bull; Requesting purifier near highway corridor</p>
            </button>

            <button
              onClick={() => switchRoleQuick('volunteer')}
              className="btn-streak p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs shadow-sm"
            >
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
                <Wrench className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Rahul Deshmukh (Volunteer)</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Dadar &bull; Field electrician building Corsi-Rosenthal units</p>
            </button>

            <button
              onClick={() => switchRoleQuick('donor')}
              className="btn-streak p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs shadow-sm"
            >
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
                <HeartHandshake className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>CleanAir Foundation (Donor)</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Andheri &bull; Sharing HEPA purifiers &amp; MERV 13 filter stock</p>
            </button>

            <button
              onClick={() => switchRoleQuick('admin')}
              className="btn-streak p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs shadow-sm"
            >
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
                <ShieldCheck className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span>AURA Team (Coordinator)</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Citywide &bull; Matching volunteers &amp; moderating incidents</p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 text-slate-900 dark:text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Dashboard Banner */}
        <div className="aura-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-cyan-50 dark:bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/30">
              {user.accountType === 'citizen' && <User className="w-3.5 h-3.5" />}
              {user.accountType === 'volunteer' && <Wrench className="w-3.5 h-3.5" />}
              {user.accountType === 'donor' && <HeartHandshake className="w-3.5 h-3.5" />}
              {user.accountType === 'admin' && <ShieldCheck className="w-3.5 h-3.5" />}
              <span>{user.accountType} Dashboard</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-display">
              Welcome back, {user.fullName || (user as any).full_name || 'Member'}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Location: <strong className="text-slate-900 dark:text-slate-200">{user.neighbourhood}, {user.city}</strong>
            </p>
          </div>

          {aqReport && (
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-4">
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Local Air Status</div>
                <div className="text-xs text-slate-900 dark:text-slate-200 font-bold">{aqReport.neighbourhood}</div>
              </div>
              <AqiBadge
                aqi={aqReport.indianAqi.index}
                category={aqReport.indianAqi.category}
                size="md"
              />
            </div>
          )}
        </div>

        {/* 1. CITIZEN DASHBOARD VIEW */}
        {user.accountType === 'citizen' && (
          <div className="space-y-8">
            <div className="aura-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white font-display">Your Active Assistance Requests</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Track progress and volunteer assignments.</p>
                </div>
                <Link
                  to="/get-help"
                  className="btn-streak px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-bold text-xs shadow-sm"
                >
                  + New Request
                </Link>
              </div>

              {requests.length === 0 ? (
                <div className="p-8 text-center text-slate-500 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <p className="text-xs">You have no pending assistance requests.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {requests.map(req => (
                    <div key={req.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold text-slate-900 dark:text-white capitalize">{req.category.replace('_', ' ')}</span>
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/30">
                            {req.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1">{req.description}</p>
                        <div className="text-[11px] text-slate-500 mt-1">
                          📍 {req.location_neighbourhood} &bull; Urgency: <strong className="text-amber-700 dark:text-amber-400 uppercase">{req.urgency}</strong>
                        </div>
                      </div>

                      {req.assignedVolunteerName && (
                        <div className="text-right">
                          <div className="text-[11px] text-cyan-700 dark:text-cyan-400 font-semibold">Assigned Volunteer:</div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">{req.assignedVolunteerName}</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="aura-card p-6 rounded-3xl space-y-3">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm font-display">Household Protection Profile</h3>
                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                  <div>Housing: <strong className="text-slate-900 dark:text-white">{household?.housing_type || 'Apartment in Mumbai'}</strong></div>
                  <div>Members: <strong className="text-slate-900 dark:text-white">{household?.member_count || 4} residents</strong></div>
                  <div>Elderly Residents: <strong className="text-slate-900 dark:text-white">{household?.elderly_present ? 'Yes (High Sensitivity)' : 'No'}</strong></div>
                  <div>Children Present: <strong className="text-slate-900 dark:text-white">{household?.children_present ? 'Yes' : 'No'}</strong></div>
                  <div>Room Size: <strong className="text-slate-900 dark:text-white">{household?.room_size_sqft || 280} sq ft</strong></div>
                </div>
                <Link
                  to="/diy-lab"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-700 dark:text-cyan-400 hover:underline mt-2"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Simulate this room in 3D CADR Lab &rarr;</span>
                </Link>
              </div>

              <div className="aura-card p-6 rounded-3xl space-y-3">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm font-display">Nearby Clean Sanctuaries</h3>
                <div className="space-y-2">
                  {facilities.slice(0, 2).map(f => (
                    <div key={f.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs flex justify-between items-center">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{f.name}</div>
                        <div className="text-[11px] text-slate-500">{f.operating_hours}</div>
                      </div>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${f.latitude},${f.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-700 dark:text-cyan-400 font-bold"
                      >
                        Map ↗
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. VOLUNTEER DASHBOARD VIEW */}
        {user.accountType === 'volunteer' && (
          <div className="space-y-8">
            <div className="aura-card rounded-3xl p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white font-display">Active Volunteer Assignments</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">Field tasks assigned to you across Mumbai.</p>
              </div>

              {volunteerTasks?.activeTasks?.length === 0 ? (
                <div className="p-8 text-center text-slate-500 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <CheckCircle2 className="w-8 h-8 mx-auto text-cyan-500 mb-2 opacity-60" />
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">No active tasks in progress.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {volunteerTasks?.activeTasks?.map(item => (
                    <div
                      key={item.assignment.id}
                      className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-cyan-200 dark:border-cyan-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white text-sm capitalize">{item.request?.category.replace('_', ' ')}</span>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-cyan-50 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/40">
                            {item.assignment.status}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{item.request?.description}</p>
                        <div className="text-[11px] text-slate-500 pt-1">
                          👤 Requester: <strong>{item.creatorName || item.request?.creatorName || 'Citizen'}</strong> &bull; 📍 {item.request?.location_neighbourhood}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.assignment.status === 'assigned' && (
                          <button
                            onClick={() => handleAcceptTask(item.assignment.id)}
                            className="btn-streak px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-bold text-xs shadow-sm"
                          >
                            Accept Assignment
                          </button>
                        )}
                        {(item.assignment.status === 'accepted' || item.assignment.status === 'in_progress') && (
                          <button
                            onClick={() => setCompletingTask(item)}
                            className="btn-streak px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-sm"
                          >
                            Mark Completed
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="aura-card rounded-3xl p-6 space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-base font-display">Unassigned Approved Requests</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {volunteerTasks?.availableRequests?.map(req => (
                  <div key={req.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-cyan-700 dark:text-cyan-300 capitalize">{req.category.replace('_', ' ')}</span>
                      <span className="text-[10px] uppercase font-bold text-amber-700 dark:text-amber-400">{req.urgency}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 line-clamp-2">{req.description}</p>
                    <div className="text-[11px] text-slate-500">
                      📍 {req.location_neighbourhood} &bull; {req.creatorName}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. DONOR DASHBOARD VIEW */}
        {user.accountType === 'donor' && (
          <div className="aura-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white font-display">Your Listed Equipment &amp; Donations</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">Manage air purifiers and filters made available for the community.</p>
              </div>
              <Link
                to="/equipment"
                className="btn-streak px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-bold text-xs shadow-sm"
              >
                + Add Item
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {equipment.filter(e => e.donor_id === user.id || e.donorName?.includes('CleanAir')).map(item => (
                <div key={item.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white text-sm">{item.name}</div>
                    <div className="text-[11px] text-cyan-700 dark:text-cyan-400 font-semibold capitalize mt-0.5">{item.type} &bull; {item.category.replace('_', ' ')}</div>
                    <div className="text-[11px] text-slate-500 mt-1">Status: <strong className="text-slate-900 dark:text-slate-200">{item.status}</strong></div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {item.condition}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. ADMINISTRATOR DASHBOARD VIEW */}
        {user.accountType === 'admin' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="aura-card p-4 rounded-3xl">
                <div className="text-2xl font-black text-slate-900 dark:text-white font-display">{adminOverview?.totalUsers ?? 4}</div>
                <div className="text-xs font-bold text-slate-500">Registered Users</div>
              </div>
              <div className="aura-card p-4 rounded-3xl">
                <div className="text-2xl font-black text-cyan-700 dark:text-cyan-400 font-display">{adminOverview?.openRequests ?? 2}</div>
                <div className="text-xs font-bold text-slate-500">Open Requests</div>
              </div>
              <div className="aura-card p-4 rounded-3xl">
                <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400 font-display">{adminOverview?.availableEquipment ?? 4}</div>
                <div className="text-xs font-bold text-slate-500">Equipment Stock</div>
              </div>
              <div className="aura-card p-4 rounded-3xl">
                <div className="text-2xl font-black text-amber-700 dark:text-amber-400 font-display">{adminOverview?.pendingReports ?? 1}</div>
                <div className="text-xs font-bold text-slate-500">Reports Pending</div>
              </div>
            </div>

            <div className="aura-card rounded-3xl p-6 space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-base font-display">Assistance Requests Moderation &amp; Matching</h3>
              <div className="space-y-3">
                {requests.map(req => (
                  <div key={req.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-slate-900 dark:text-white capitalize">{req.category.replace('_', ' ')}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-cyan-50 dark:bg-slate-800 text-cyan-800 dark:text-cyan-300">
                          {req.status}
                        </span>
                        <span className="text-[10px] text-amber-700 dark:text-amber-400 uppercase font-bold">{req.urgency}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300">{req.description}</p>
                      <div className="text-[11px] text-slate-500 mt-1">
                        Requester: <strong>{req.creatorName}</strong> &bull; {req.location_neighbourhood}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {req.status === 'submitted' && (
                        <button
                          onClick={async () => {
                            await api.updateRequestStatus(req.id, 'approved', 'Approved by administrator');
                            loadDashboardData();
                          }}
                          className="btn-streak px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-bold"
                        >
                          Approve Request
                        </button>
                      )}
                      {req.status === 'approved' && (
                        <button
                          onClick={() => handleOpenAssignModal(req)}
                          className="btn-streak px-3 py-1.5 rounded-xl bg-violet-600 text-white font-bold flex items-center gap-1"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>Match Volunteer</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="aura-card rounded-3xl p-6 space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-base font-display">Community Pollution Incident Queue</h3>
              <div className="space-y-3">
                {reports.map(rep => (
                  <div key={rep.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-slate-900 dark:text-white capitalize">{rep.category.replace('_', ' ')}</span>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-slate-800 text-amber-800 dark:text-amber-300">
                          {rep.status}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 font-medium">&ldquo;{rep.description}&rdquo;</p>
                      <div className="text-[11px] text-slate-500 mt-1">📍 {rep.neighbourhood}, Mumbai</div>
                    </div>

                    <div className="flex items-center gap-2">
                      {rep.status !== 'verified' && rep.status !== 'resolved' && (
                        <button
                          onClick={() => handleModerateReport(rep.id, 'verified')}
                          className="btn-streak px-3 py-1.5 rounded-xl bg-amber-500 text-white font-bold"
                        >
                          Verify Incident
                        </button>
                      )}
                      {rep.status === 'verified' && (
                        <button
                          onClick={() => handleModerateReport(rep.id, 'resolved')}
                          className="btn-streak px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold"
                        >
                          Mark Civic Resolved
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TASK COMPLETE MODAL */}
        {completingTask && (
          <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/75 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="complete-modal-title">
            <div className="w-full max-w-md bg-white dark:bg-[#11181c] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl">
              <h3 id="complete-modal-title" className="text-lg font-bold text-slate-900 dark:text-white mb-1 font-display">Mark Task as Completed</h3>
              <p className="text-xs text-slate-500 mb-4">
                Record field notes for request #{completingTask.request?.id.slice(0, 8)}.
              </p>

              <form onSubmit={handleCompleteTask} className="space-y-4 text-xs">
                <div>
                  <label htmlFor="task-completion-notes" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Work Summary *</label>
                  <textarea
                    id="task-completion-notes"
                    rows={3}
                    value={completionNotes}
                    onChange={e => setCompletionNotes(e.target.value)}
                    placeholder="e.g. Assembled 4-filter Corsi-Rosenthal unit..."
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setCompletingTask(null)}
                    className="px-4 py-2 text-slate-500 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-streak px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold"
                  >
                    Complete Task
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ADMIN VOLUNTEER MATCH MODAL */}
        {assigningReq && (
          <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/75 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="assign-modal-title">
            <div className="w-full max-w-xl bg-white dark:bg-[#11181c] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
              <h3 id="assign-modal-title" className="text-lg font-bold text-slate-900 dark:text-white mb-1 font-display">
                Matching Volunteers for Request
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Category: <strong>{assigningReq.category}</strong> &bull; Location: {assigningReq.location_neighbourhood}
              </p>

              {assignLoading ? (
                <div className="p-8 text-center text-slate-500">
                  <Clock className="w-6 h-6 mx-auto animate-spin text-cyan-600 mb-2" />
                  <p className="text-xs">Computing distance and skill scores...</p>
                </div>
              ) : volunteerMatches.length === 0 ? (
                <div className="p-6 text-center text-slate-500 bg-slate-50 dark:bg-slate-900 rounded-xl">
                  No active volunteers found within the radius.
                </div>
              ) : (
                <div className="space-y-3">
                  {volunteerMatches.map((match, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white text-sm">{match.volunteerUser.fullName}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-50 dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300">
                            Score: {match.matchScore}%
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 mt-1">{match.rationale}</p>
                      </div>

                      <button
                        onClick={() => handleConfirmAssignment(match.volunteerProfile.id)}
                        className="btn-streak px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-bold flex-shrink-0"
                      >
                        Assign
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end mt-4">
                <button
                  onClick={() => setAssigningReq(null)}
                  className="px-4 py-2 text-xs text-slate-600 dark:text-slate-400 font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
