'use client';

import React, { useState } from 'react';
import PublicLayout from '../../components/layout/PublicLayout';

export default function SupportPage() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !msg) return;
    setSuccess(true);
  };

  return (
    <PublicLayout>
      <div className="max-w-[700px] mx-auto px-4 sm:px-8 py-20 sm:py-32">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-[#141619] px-3.5 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308]" />
          <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
            Customer Support Vector
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-sans tracking-[-0.03em] font-normal text-white mb-6">
          Get support.
        </h1>
        <p className="text-[#7d8187] text-base leading-relaxed tracking-[-0.01em] mb-12">
          Encountering issues with a scan? Stripe checkout failure? Contact the VibeAudit operations team directly below.
        </p>

        {success ? (
          <div className="border border-emerald-500/20 bg-emerald-500/5 p-6 rounded-xl text-center">
            <h3 className="text-white text-base font-semibold">Message Transmitted</h3>
            <p className="text-gray-400 text-xs mt-1">Our support agents will respond to your registered email within 2 hours.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="font-mono text-[10px] tracking-[1px] uppercase text-[#474747]">Your Email</label>
              <input
                type="email"
                id="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="developer@vibe.app"
                className="w-full bg-[#0c0c0b] border border-[#1f2228] rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#ff6308]/60 transition-all"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="message" className="font-mono text-[10px] tracking-[1px] uppercase text-[#474747]">Vulnerability description / ticket details</label>
              <textarea
                id="message"
                required
                rows={5}
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                placeholder="Include URL of the scan or the checkout transaction ID..."
                className="w-full bg-[#0c0c0b] border border-[#1f2228] rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#ff6308]/60 transition-all resize-none"
              />
            </div>

            <button
              type="submit"
              className="border border-[#ff6308]/40 hover:border-[#ff6308] hover:bg-[#ff6308]/10 bg-transparent text-white font-mono text-[11px] tracking-[1.5px] uppercase py-3 rounded-full transition-all cursor-pointer"
            >
              Dispatch Ticket ↗
            </button>
          </form>
        )}
      </div>
    </PublicLayout>
  );
}
