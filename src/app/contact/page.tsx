"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Navbar, LandingFooter } from "@/features/landing";
import { ADMIN_EMAIL, SOCIAL_LINKS } from "@/lib/constants";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "Patient",
    subject: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] flex flex-col font-sans selection:bg-[#078bde]/20 selection:text-[#078bde] transition-colors duration-200">
      <Navbar />

      <main className="flex-1 w-full py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="max-w-[700px] mb-12">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#078bde]/10 border border-[#078bde]/30 text-[#078bde] text-[12px] font-bold uppercase tracking-wider mb-3">
              Get In Touch
            </span>
            <h1 className="text-[36px] sm:text-[44px] font-extrabold text-[#02307d] dark:text-[#fbfeff] tracking-tight leading-tight">
              Contact PulseID
            </h1>
            <p className="mt-2 text-[16px] text-[#41474f] dark:text-[#bacfd7] leading-normal">
              Have questions about platform integration, clinical partnerships, or your health data? We are here to help.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Official Contact Cards */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              {/* Official Email Card */}
              <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[20px] p-6 shadow-xs">
                <span className="text-[11px] font-bold text-[#078bde] uppercase tracking-wider block mb-1">
                  Official Central Inbox
                </span>
                <h3 className="text-[18px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-1">
                  General &amp; Administrative
                </h3>
                <p className="text-[13px] text-[#41474f] dark:text-[#bacfd7] mb-3">
                  All partnerships, provider verification, and user inquiries:
                </p>
                <a
                  href={`mailto:${ADMIN_EMAIL}`}
                  className="inline-flex items-center gap-2 text-[16px] font-bold text-[#078bde] dark:text-[#34d8e1] hover:underline"
                >
                  <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                  <span>{ADMIN_EMAIL}</span>
                </a>
              </div>

              {/* Headquarters Location Card */}
              <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[20px] p-6 shadow-xs">
                <span className="text-[11px] font-bold text-[#078bde] uppercase tracking-wider block mb-1">
                  Headquarters
                </span>
                <h3 className="text-[18px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-1">
                  Cairo, Egypt
                </h3>
                <p className="text-[13px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
                  PulseID Health Technologies S.A.E.<br />
                  Greater Cairo Innovation Hub, Egypt
                </p>
              </div>

              {/* Social Channels Card */}
              <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[20px] p-6 shadow-xs">
                <span className="text-[11px] font-bold text-[#078bde] uppercase tracking-wider block mb-2">
                  Follow Our Journey
                </span>
                <div className="flex flex-col gap-2.5">
                  <a
                    href={SOCIAL_LINKS.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 dark:border-[#292b2f] dark:bg-[#2b2b2b] hover:border-[#078bde] hover:bg-[#f0f7ff] dark:hover:bg-[#2b2b2b]/80 transition-all group"
                  >
                    <Image src="/assets/fb.svg" alt="" width={18} height={18} unoptimized className="size-4 dark:invert" />
                    <span className="text-[13.5px] font-semibold text-[#02307d] dark:text-[#fbfeff] group-hover:text-[#078bde]">
                      Facebook &bull; PulseID
                    </span>
                  </a>

                  <a
                    href={SOCIAL_LINKS.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 dark:border-[#292b2f] dark:bg-[#2b2b2b] hover:border-[#078bde] hover:bg-[#f0f7ff] dark:hover:bg-[#2b2b2b]/80 transition-all group"
                  >
                    <Image src="/assets/in.svg" alt="" width={18} height={18} unoptimized className="size-4 dark:invert" />
                    <span className="text-[13.5px] font-semibold text-[#02307d] dark:text-[#fbfeff] group-hover:text-[#078bde]">
                      LinkedIn &bull; PulseID Technologies
                    </span>
                  </a>

                  <a
                    href={SOCIAL_LINKS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 dark:border-[#292b2f] dark:bg-[#2b2b2b] hover:border-[#078bde] hover:bg-[#f0f7ff] dark:hover:bg-[#2b2b2b]/80 transition-all group"
                  >
                    <Image src="/assets/ig.svg" alt="" width={18} height={18} unoptimized className="size-4 dark:invert" />
                    <span className="text-[13.5px] font-semibold text-[#02307d] dark:text-[#fbfeff] group-hover:text-[#078bde]">
                      Instagram &bull; @pulseid.eg
                    </span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Contact Message Form */}
            <div className="lg:col-span-7 bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[24px] p-6 sm:p-10 shadow-xs">
              <h2 className="text-[22px] sm:text-[24px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-1">
                Send Us a Message
              </h2>
              <p className="text-[14px] text-[#41474f] dark:text-[#bacfd7] mb-6">
                Fill in the details below and our clinical operations team will respond promptly.
              </p>

              {submitted ? (
                <div className="p-8 text-center bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-[18px]">
                  <div className="size-12 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 mx-auto flex items-center justify-center font-bold text-[22px] mb-3">
                    &check;
                  </div>
                  <h3 className="text-[18px] font-bold text-emerald-900 dark:text-emerald-200">Message Received!</h3>
                  <p className="text-[13.5px] text-emerald-700 dark:text-emerald-300 mt-1">
                    Thank you, {formData.name || "there"}. We have received your message and sent a confirmation to {formData.email || "your email"}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: "", email: "", role: "Patient", subject: "", message: "" });
                    }}
                    className="mt-5 text-[13px] font-bold text-emerald-800 dark:text-emerald-300 underline cursor-pointer"
                  >
                    Send another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12.5px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Dr. Omar / Ahmed"
                        className="w-full bg-[#f8fbfe] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] rounded-xl px-4 py-2.5 text-[14px] text-slate-900 dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:ring-2 focus:ring-[#078bde] focus:bg-white dark:focus:bg-[#2b2b2b]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="yourname@domain.com"
                        className="w-full bg-[#f8fbfe] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] rounded-xl px-4 py-2.5 text-[14px] text-slate-900 dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:ring-2 focus:ring-[#078bde] focus:bg-white dark:focus:bg-[#2b2b2b]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12.5px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-1">
                        Your Role
                      </label>
                      <select
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        className="w-full bg-[#f8fbfe] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] rounded-xl px-4 py-2.5 text-[14px] text-slate-900 dark:text-[#fbfeff] focus:outline-none focus:ring-2 focus:ring-[#078bde] focus:bg-white dark:focus:bg-[#2b2b2b] cursor-pointer"
                      >
                        <option value="Patient">Patient</option>
                        <option value="Doctor">Doctor / Clinic</option>
                        <option value="Pharmacist">Pharmacist</option>
                        <option value="Hospital Administrator">Hospital / Lab Partner</option>
                        <option value="Investor / Media">Investor / Media</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-1">
                        Subject *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="Reason for contact"
                        className="w-full bg-[#f8fbfe] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] rounded-xl px-4 py-2.5 text-[14px] text-slate-900 dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:ring-2 focus:ring-[#078bde] focus:bg-white dark:focus:bg-[#2b2b2b]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-bold text-[#02307d] dark:text-[#fbfeff] mb-1">
                      Message *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Please share details about your inquiry..."
                      className="w-full bg-[#f8fbfe] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] rounded-xl p-4 text-[14px] text-slate-900 dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:ring-2 focus:ring-[#078bde] focus:bg-white dark:focus:bg-[#2b2b2b] resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#078bde] hover:bg-[#067bc5] text-white font-bold text-[15px] py-3.5 rounded-xl shadow-sm transition-all cursor-pointer mt-2"
                  >
                    Submit Message to {ADMIN_EMAIL}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
