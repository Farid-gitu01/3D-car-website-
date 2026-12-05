import React, { useEffect } from 'react';
import { MapPin, Phone, Clock, Shield } from 'lucide-react';
import { BookingInquiryForm } from '../components/common/BookingInquiryForm';

export function Contact() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-3">
          <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#ff4d1c]">
            VELOCITY Concierge Studio
          </span>
          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Book a Test Drive or Request Pricing
          </h1>
          <p className="text-sm leading-relaxed text-[#9aa3b2] sm:text-base">
            Connect with an automotive specialist for test-drive scheduling, detailed on-road pricing breakdowns, or multi-model comparisons.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <BookingInquiryForm />
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className="metallic-card rounded-3xl p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-white">
                Experience Studio Details
              </h2>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4d1c]" />
                <div className="text-xs leading-relaxed text-[#b7c0cf]">
                  <span className="block font-semibold text-white">Flagship Digital Gallery (Demo)</span>
                  Lavelle Road Automotive District, Bengaluru · Studio Hubs in Mumbai &amp; Delhi NCR
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4d1c]" />
                <div className="text-xs leading-relaxed text-[#b7c0cf]">
                  <span className="block font-semibold text-white">Studio Hours</span>
                  Monday – Sunday · 10:00 AM – 8:00 PM IST
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4d1c]" />
                <div className="text-xs leading-relaxed text-[#b7c0cf]">
                  <span className="block font-semibold text-white">Concierge Line (Sample)</span>
                  +91 80 0000 0000 · concierge@velocity.demo
                </div>
              </div>

              <div className="border-t border-white/10 pt-4">
                <div className="flex items-start gap-2.5 text-xs text-[#7c8596]">
                  <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4d1c]" />
                  <span>
                    All booking forms on this frontend showcase perform client-side validation and preview confirmation only. No live dealership reservation is transmitted.
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
