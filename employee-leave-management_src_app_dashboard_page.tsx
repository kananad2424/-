"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { motion } from "framer-motion";
import { Calendar, FileText, Phone, Upload, LogOut, CheckCircle, Clock, XCircle, User, AlertCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function EmployeeDashboard() {
  const { data: session } = useSession();
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [type, setType] = useState("SICK");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [phone, setPhone] = useState("");
  const [attachment, setAttachment] = useState("");
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const res = await fetch("/api/leaves");
      const data = await res.json();
      if (Array.isArray(data)) setLeaves(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setFormError("ขนาดไฟล์ต้องไม่เกิน 5MB");
      return;
    }

    // Mock Secure Uploading Path Base64 conversion representing upload infrastructure logic
    const reader = new FileReader();
    reader.onloadend = () => {
      setAttachment(reader.result as string);
      setFormError("");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (type === "SICK" && !attachment) {
      setFormError("ใบลาป่วยจำเป็นต้องแนบใบรับรองแพทย์ตามกฎระเบียบบริษัท");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/leaves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, startDate, endDate, reason, phone, attachment })
      });

      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || "เกิดข้อผิดพลาด");
      } else {
        setFormSuccess("ยื่นคำร้องขอลาสำเร็จแล้ว");
        // Clear Form fields
        setStartDate("");
        setEndDate("");
        setReason("");
        setPhone("");
        setAttachment("");
        fetchLeaves();
      }
    } catch (err) {
      setFormError("เชื่อมต่อฐานข้อมูลล้มเหลว");
    } finally {
      setSubmitting(false);
    }
  };

  // Calculations for dashboard indicators
  const stats = {
    sick: leaves.filter(l => l.type === "SICK" && l.status === "APPROVED").reduce((acc, curr) => acc + 1, 0),
    personal: leaves.filter(l => l.type === "PERSONAL" && l.status === "APPROVED").reduce((acc, curr) => acc + 1, 0),
    vacation: leaves.filter(l => l.type === "VACATION" && l.status === "APPROVED").reduce((acc, curr) => acc + 1, 0),
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8 font-sans">
      {/* Header Profile Section */}
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="text-xs text-indigo-400 font-semibold tracking-wider uppercase mb-1">Employee Panel</div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            สวัสดี, {session?.user?.name || "พนักงาน"}
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">{session?.user?.email}</p>
        </div>
        <div className="flex gap-3">
          { (session?.user as any)?.role === "ADMIN" && (
            <a href="/admin" className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium transition-all">
              ระบบแอดมิน
            </a>
          )}
          <button onClick={() => signOut()} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition-all border border-slate-700">
            <LogOut className="h-4 w-4" /> ออกจากระบบ
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto space-y-8">
        {/* Statistics Widgets Summary Cards Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="glass-card bg-slate-800/40 p-6 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <span className="text-slate-400 text-sm font-medium">วันลาป่วยที่ใช้ไป (Sick)</span>
              <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-semibold">โควตา 30 วัน/ปี</span>
            </div>
            <div className="text-3xl font-bold mb-3">{stats.sick} <span className="text-sm font-normal text-slate-400">วัน</span></div>
            <div className="w-full bg-slate-950 rounded-full h-2">
              <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${Math.min((stats.sick / 30) * 100, 100)}%` }}></div>
            </div>
          </div>

          <div className="glass-card bg-slate-800/40 p-6 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <span className="text-slate-400 text-sm font-medium">วันลากิจที่ใช้ไป (Personal)</span>
              <span className="px-2.5 py-0.5 bg-amber-500/10 text-amber-400 rounded-full text-xs font-semibold">โควตา 6 วัน/ปี</span>
            </div>
            <div className="text-3xl font-bold mb-3">{stats.personal} <span className="text-sm font-normal text-slate-400">วัน</span></div>
            <div className="w-full bg-slate-950 rounded-full h-2">
              <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${Math.min((stats.personal / 6) * 100, 100)}%` }}></div>
            </div>
          </div>

          <div className="glass-card bg-slate-800/40 p-6 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <span className="text-slate-400 text-sm font-medium">วันลาพักร้อนที่ใช้ไป (Vacation)</span>
              <span className="px-2.5 py-0.5 bg-cyan-500/10 text-cyan-400 rounded-full text-xs font-semibold">โควตา 12 วัน/ปี</span>
            </div>
            <div className="text-3xl font-bold mb-3">{stats.vacation} <span className="text-sm font-normal text-slate-400">วัน</span></div>
            <div className="w-full bg-slate-950 rounded-full h-2">
              <div className="bg-cyan-500 h-2 rounded-full" style={{ width: `${Math.min((stats.vacation / 12) * 100, 100)}%` }}></div>
            </div>
          </div>
        </section>

        {/* Dashboard Split: Forms vs History Operations */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Submission Request Form Form panel */}
          <div className="lg:col-span-5 glass-card bg-slate-800/20 rounded-xl p-6 border border-slate-800/60 self-start">
            <h2 className="text-xl font-bold mb-5 flex items-center gap-2 text-white">
              <FileText className="h-5 w-5 text-indigo-400" /> แบบฟอร์มยื่นขออนุมัติการลา
            </h2>

            {formError && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-lg text-xs mb-4 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" /> {formError}
              </div>
            )}
            {formSuccess && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-lg text-xs mb-4">
                {formSuccess}
              </div>
            )}

            <form onSubmit={handleSubmitLeave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">ประเภทการลา</label>
                <select
                  value={type}
                  onChange={(e) => { setType(e.target.value); setFormError(""); }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="SICK">ลาป่วย (Sick Leave)</option>
                  <option value="PERSONAL">ลากิจ (Personal Leave)</option>
                  <option value="VACATION">ลาพักร้อน (Vacation Leave)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">วันที่เริ่มต้น</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">วันที่สิ้นสุด</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">เหตุผลประกอบการลา</label>
                <textarea
                  required
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="ระบุรายละเอียดความจำเป็น..."
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">เบอร์โทรศัพท์ติดต่อเร่งด่วน</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none"
                  placeholder="08X-XXXXXXX"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  หลักฐานประกอบการลา {type === "SICK" && <span className="text-rose-400">(จำเป็นต้องแนบ)*</span>}
                </label>
                <div className="border-2 border-dashed border-slate-800 rounded-lg p-4 text-center hover:border-indigo-500/50 transition-all bg-slate-950/40 relative">
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <Upload className="h-5 w-5 mx-auto text-slate-500 mb-1" />
                  <p className="text-xs text-slate-400">Drag & Drop หรือคลิกเพื่ออัปโหลดเอกสาร</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">รองรับ JPG, PNG, PDF (สูงสุด 5MB)</p>
                </div>
                {attachment && (
                  <div className="mt-2 p-2 bg-slate-950 rounded border border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-emerald-400 truncate max-w-[80%]">✓ แนบเอกสารหลักฐานแล้ว</span>
                    <button type="button" onClick={() => setAttachment("")} className="text-xs text-rose-400 hover:underline">ลบออก</button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm py-2.5 rounded-lg transition-all shadow-md mt-2 disabled:opacity-50"
              >
                {submitting ? "กำลังส่งข้อมูล..." : "ส่งใบลา"}
              </button>
            </form>
          </div>

          {/* History Lists Panel */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2 text-white">
              <Calendar className="h-5 w-5 text-indigo-400" /> ประวัติและสถานะการลาล่าสุด
            </h2>

            {loading ? (
              <div className="text-center py-10 text-slate-500 text-sm">กำลังโหลดประวัติข้อมูล...</div>
            ) : leaves.length === 0 ? (
              <div className="text-center py-12 border border-slate-800 rounded-xl bg-slate-950/20 text-slate-500 text-sm">
                ไม่พบประวัติข้อมูลใบลาของคุณในระบบ
              </div>
            ) : (
              <div className="space-y-3.5">
                {leaves.map((leave) => (
                  <div key={leave.id} className="glass-card bg-slate-800/10 border border-slate-800/80 rounded-xl p-5 hover:border-slate-700 transition-all">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-md ${
                          leave.type === 'SICK' ? 'bg-emerald-500/10 text-emerald-400' :
                          leave.type === 'PERSONAL' ? 'bg-amber-500/10 text-amber-400' : 'bg-cyan-500/10 text-cyan-400'
                        }`}>
                          {leave.type === 'SICK' ? 'ลาป่วย' : leave.type === 'PERSONAL' ? 'ลากิจ' : 'ลาพักร้อน'}
                        </span>
                        <div className="text-sm font-semibold text-white mt-2">
                          {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                        </div>
                      </div>

                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                        leave.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400' :
                        leave.status === 'REJECTED' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {leave.status === 'APPROVED' ? <CheckCircle className="h-3.5 w-3.5" /> :
                         leave.status === 'REJECTED' ? <XCircle className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                        {leave.status === 'APPROVED' ? 'อนุมัติแล้ว' : leave.status === 'REJECTED' ? 'ปฏิเสธ' : 'รอตรวจสอบ'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mb-3 line-clamp-2"><span className="text-slate-500 font-medium">เหตุผล:</span> {leave.reason}</p>
                    
                    {leave.adminNote && (
                      <div className="text-xs p-2.5 bg-slate-950 rounded-lg border border-slate-800 text-slate-300">
                        <span className="font-semibold text-indigo-400">บันทึกแอดมิน:</span> {leave.adminNote}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
