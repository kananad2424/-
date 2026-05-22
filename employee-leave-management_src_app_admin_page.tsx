"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Check, X, Search, Filter, AlertCircle, FileSpreadsheet, Eye, User, Phone, CheckCircle2, RefreshCw } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function AdminDashboard() {
  const { data: session } = useSession();
  const [leaves, setLeaves] = useState<any[]>([]);
  const [filteredLeaves, setFilteredLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter state
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [activeLeave, setActiveLeave] = useState<any | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchAdminData();
  }, []);

  useEffect(() => {
    let result = leaves;
    if (search) {
      result = result.filter(l => 
        l.user.name.toLowerCase().includes(search.toLowerCase()) ||
        l.reason.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (filterStatus !== "ALL") {
      result = result.filter(l => l.status === filterStatus);
    }
    setFilteredLeaves(result);
  }, [search, filterStatus, leaves]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/leaves");
      const data = await res.json();
      if (Array.isArray(data)) {
        setLeaves(data);
        setFilteredLeaves(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/leaves/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminNote })
      });

      if (res.ok) {
        setAdminNote("");
        setActiveLeave(null);
        await fetchAdminData();
      }
    } catch (err) {
      alert("ไม่สามารถดำเนินการได้ในขณะนี้");
    } finally {
      setActionLoading(false);
    }
  };

  // Stats Counters
  const pendingCount = leaves.filter(l => l.status === "PENDING").length;
  const approvedCount = leaves.filter(l => l.status === "APPROVED").length;
  const rejectedCount = leaves.filter(l => l.status === "REJECTED").length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      {/* Upper Brand Control Row */}
      <header className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="text-xs text-emerald-400 font-bold tracking-widest uppercase mb-1">Admin Operations Center</div>
          <h1 className="text-3xl font-black text-white tracking-tight">แผงควบคุมระบบสำหรับผู้ดูแลระบบ</h1>
        </div>
        <button onClick={fetchAdminData} className="p-2 bg-slate-900 border border-slate-800 rounded-lg hover:bg-slate-800 transition-all text-slate-400 hover:text-white flex items-center gap-2 text-sm">
          <RefreshCw className="h-4 w-4" /> รีเฟรชข้อมูล
        </button>
      </header>

      <main className="max-w-7xl mx-auto space-y-8">
        {/* Metric Counter Banners Dashboard widgets */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl flex justify-between items-center">
            <div>
              <p className="text-slate-400 text-xs font-semibold uppercase">คำร้องรอการพิจารณา</p>
              <h3 className="text-3xl font-black text-amber-400 mt-1">{pendingCount}</h3>
            </div>
            <div className="p-3 bg-amber-500/10 rounded-full text-amber-400">
              <AlertCircle className="h-6 w-6" />
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl flex justify-between items-center">
            <div>
              <p className="text-slate-400 text-xs font-semibold uppercase">อนุมัติแล้วเดือนนี้</p>
              <h3 className="text-3xl font-black text-emerald-400 mt-1">{approvedCount}</h3>
            </div>
            <div className="p-3 bg-emerald-500/10 rounded-full text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl flex justify-between items-center">
            <div>
              <p className="text-slate-400 text-xs font-semibold uppercase">ปฏิเสธคำร้อง</p>
              <h3 className="text-3xl font-black text-rose-500 mt-1">{rejectedCount}</h3>
            </div>
            <div className="p-3 bg-rose-500/10 rounded-full text-rose-500">
              <X className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* Searching & Filter Toolbars */}
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="ค้นหาชื่อพนักงาน หรือเหตุผล..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto overflow-x-auto">
            {["ALL", "PENDING", "APPROVED", "REJECTED"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  filterStatus === status ? 'bg-indigo-600 text-white' : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {status === "ALL" ? "ทั้งหมด" : status === "PENDING" ? "รออนุมัติ" : status === "APPROVED" ? "อนุมัติแล้ว" : "ปฏิเสธ"}
              </button>
            ))}
          </div>
        </div>

        {/* Complete Leaves Records Table Grid layout standard */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-xs font-bold tracking-wider">
                  <th className="p-4">พนักงาน</th>
                  <th className="p-4">ประเภท</th>
                  <th className="p-4">ช่วงเวลาลา</th>
                  <th className="p-4">เหตุผล</th>
                  <th className="p-4">สถานะ</th>
                  <th className="p-4 text-right">การจัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">กำลังประมวลผลข้อมูลรายการลา...</td>
                  </tr>
                ) : filteredLeaves.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">ไม่พบคำร้องขอลาในหมวดหมู่นี้</td>
                  </tr>
                ) : (
                  filteredLeaves.map((leave) => (
                    <tr key={leave.id} className="hover:bg-slate-850/40 transition-colors">
                      <td className="p-4 font-semibold text-white">
                        <div>{leave.user.name}</div>
                        <div className="text-[10px] text-slate-500 font-normal">{leave.user.email}</div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          leave.type === 'SICK' ? 'bg-emerald-500/10 text-emerald-400' :
                          leave.type === 'PERSONAL' ? 'bg-amber-500/10 text-amber-400' : 'bg-cyan-500/10 text-cyan-400'
                        }`}>
                          {leave.type === 'SICK' ? 'ป่วย' : leave.type === 'PERSONAL' ? 'กิจ' : 'พักร้อน'}
                        </span>
                      </td>
                      <td className="p-4 font-medium text-slate-300">
                        {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                      </td>
                      <td className="p-4 text-slate-400 max-w-xs truncate">{leave.reason}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                          leave.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400' :
                          leave.status === 'REJECTED' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'
                        }`}>
                          {leave.status === "PENDING" ? "รอพิจารณา" : leave.status === "APPROVED" ? "อนุมัติ" : "ปฏิเสธ"}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => { setActiveLeave(leave); setAdminNote(leave.adminNote || ""); }}
                          className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-indigo-400 font-semibold border border-slate-800 rounded-lg transition-all inline-flex items-center gap-1"
                        >
                          <Eye className="h-3 w-3" /> ตรวจสอบ
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Approval Modal Screen Overlay Actioning Sheet */}
        {activeLeave && (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl">
              <div className="p-5 border-b border-slate-800 flex justify-between items-center">
                <h3 className="font-bold text-base text-white">รายละเอียดคำร้องของ {activeLeave.user.name}</h3>
                <button onClick={() => setActiveLeave(null)} className="text-slate-400 hover:text-white text-sm">✕</button>
              </div>

              <div className="p-6 space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-4 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                  <div>
                    <span className="text-slate-500 text-xs block">ประเภทใบลา</span>
                    <span className="font-bold text-white">{activeLeave.type}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-xs block">เบอร์ติดต่อพนักงาน</span>
                    <span className="font-bold text-slate-300">{activeLeave.phone}</span>
                  </div>
                  <div className="col-span-2 border-t border-slate-800/60 pt-2 mt-1">
                    <span className="text-slate-500 text-xs block">ช่วงวันที่ขอลาพักงาน</span>
                    <span className="font-semibold text-indigo-400">{formatDate(activeLeave.startDate)} ถึง {formatDate(activeLeave.endDate)}</span>
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 text-xs block mb-1">เหตุผลความจำเป็น</span>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs text-slate-300">
                    {activeLeave.reason}
                  </div>
                </div>

                {activeLeave.attachment ? (
                  <div>
                    <span className="text-slate-400 text-xs block mb-1">เอกสารหลักฐานแนบ</span>
                    <a
                      href={activeLeave.attachment}
                      download={`attachment_${activeLeave.id}`}
                      className="inline-flex items-center gap-2 text-xs text-indigo-400 hover:underline bg-indigo-500/5 px-3 py-2 rounded-lg border border-indigo-500/10 w-full justify-center"
                    >
                      คลิกเพื่อเปิดดูภาพหรือดาวน์โหลดใบรับรองแพทย์/เอกสารหลักฐาน
                    </a>
                  </div>
                ) : (
                  <div className="text-xs text-amber-400/80 bg-amber-500/5 p-2.5 rounded-lg border border-amber-500/10">
                    ⚠️ คำร้องนี้ไม่มีเอกสารประกอบการลาแนบมา
                  </div>
                )}

                <div className="pt-2">
                  <label className="block text-slate-400 text-xs mb-1">หมายเหตุ / ความเห็นผู้บริหาร (Admin Note)</label>
                  <textarea
                    rows={2}
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="ใส่เหตุผลประกอบการอนุมัติหรือปฏิเสธคำร้องนี้..."
                  />
                </div>

                {activeLeave.status === "PENDING" ? (
                  <div className="grid grid-cols-2 gap-3 pt-3">
                    <button
                      onClick={() => handleUpdateStatus(activeLeave.id, "REJECTED")}
                      disabled={actionLoading}
                      className="bg-rose-600 hover:bg-rose-500 text-white py-2 rounded-lg text-xs font-bold transition-all disabled:opacity-40"
                    >
                      ปฏิเสธการลา (Reject)
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(activeLeave.id, "APPROVED")}
                      disabled={actionLoading}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-lg text-xs font-bold transition-all disabled:opacity-40"
                    >
                      อนุมัติการลา (Approve)
                    </button>
                  </div>
                ) : (
                  <div className="text-center text-xs font-semibold text-slate-400 py-2 border border-slate-800 rounded-lg bg-slate-950">
                    ดำเนินการพิจารณาไปแล้ว (สถานะปัจจุบัน: {activeLeave.status})
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
