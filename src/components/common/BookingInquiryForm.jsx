import React, { useState } from 'react';
import { CheckCircle2, Calendar, PhoneCall, IndianRupee, Building2, AlertCircle } from 'lucide-react';
import { CARS } from '../../data/cars';

const INQUIRY_TYPES = [
  { id: 'test-drive', label: 'Request a Test Drive', icon: Calendar },
  { id: 'callback', label: 'Request a Callback', icon: PhoneCall },
  { id: 'price', label: 'Get Price Details', icon: IndianRupee },
  { id: 'dealership', label: 'Contact Dealership', icon: Building2 },
];

export function BookingInquiryForm({ defaultCarId = CARS[0].id, defaultType = 'test-drive' }) {
  const [inquiryType, setInquiryType] = useState(defaultType);
  const [vehicleId, setVehicleId] = useState(defaultCarId);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});
  const [submittedPayload, setSubmittedPayload] = useState(null);

  const selectedCar = CARS.find((c) => c.id === vehicleId) || CARS[0];

  const validate = () => {
    const nextErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!/^[+\d][\d\s-]{8,14}$/.test(phone.trim())) {
      nextErrors.phone = 'Enter a valid 10+ digit contact number.';
    }
    if (!city.trim()) {
      nextErrors.city = 'Please enter your city.';
    }
    if (inquiryType === 'test-drive' && !preferredDate) {
      nextErrors.preferredDate = 'Please select a preferred test-drive date.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmittedPayload({
      inquiryLabel: INQUIRY_TYPES.find((t) => t.id === inquiryType)?.label,
      vehicleName: selectedCar.fullName,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim(),
      preferredDate,
      referenceCode: `VEL-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    });
  };

  if (submittedPayload) {
    return (
      <div className="metallic-card rounded-3xl p-8 sm:p-10">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <span className="mt-4 block font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-400">
          Frontend Preview Confirmed · {submittedPayload.referenceCode}
        </span>
        <h3 className="mt-2 font-display text-2xl font-bold text-white">
          {submittedPayload.inquiryLabel} — Preview Recorded
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#9aa3b2]">
          Your details for <strong className="text-white">{submittedPayload.vehicleName}</strong> passed client-side validation. Because this platform runs as a frontend showcase without a live dealership backend, no external booking or CRM submission was sent.
        </p>

        <div className="mt-6 grid gap-3 rounded-2xl border border-white/10 bg-black/45 p-5 text-xs sm:grid-cols-2">
          <div>
            <span className="block font-mono text-[10px] uppercase text-[#646d7d]">Applicant</span>
            <span className="text-white">{submittedPayload.fullName}</span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase text-[#646d7d]">City</span>
            <span className="text-white">{submittedPayload.city}</span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase text-[#646d7d]">Contact</span>
            <span className="text-white">{submittedPayload.phone} · {submittedPayload.email}</span>
          </div>
          {submittedPayload.preferredDate && (
            <div>
              <span className="block font-mono text-[10px] uppercase text-[#646d7d]">Preferred Date</span>
              <span className="text-white">{submittedPayload.preferredDate}</span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setSubmittedPayload(null)}
          className="mt-6 rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:border-[#ff4d1c]"
        >
          Submit Another Inquiry Preview
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="metallic-card rounded-3xl p-6 sm:p-8 space-y-6">
      {/* Inquiry Type Selector */}
      <div>
        <span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-[#9aa3b2]">
          Select Concierge Action
        </span>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {INQUIRY_TYPES.map(({ id, label, icon: Icon }) => {
            const active = inquiryType === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setInquiryType(id)}
                className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left text-xs font-medium transition ${
                  active
                    ? 'border-[#ff4d1c] bg-[#ff4d1c]/15 text-white'
                    : 'border-white/10 bg-black/40 text-[#9aa3b2] hover:border-white/25 hover:text-white'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#ff4d1c]' : ''}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Fields */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="inq-vehicle" className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#9aa3b2]">
            Vehicle of Interest
          </label>
          <select
            id="inq-vehicle"
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-white/12 bg-black/55 px-4 py-3 text-sm text-white outline-none focus:border-[#ff4d1c]"
          >
            {CARS.map((car) => (
              <option key={car.id} value={car.id}>
                {car.fullName} ({car.priceRange.split('–')[0].trim()})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="inq-city" className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#9aa3b2]">
            City / Dealership Zone
          </label>
          <input
            id="inq-city"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Bengaluru, Mumbai, Delhi NCR"
            className="mt-1.5 w-full rounded-xl border border-white/12 bg-black/55 px-4 py-3 text-sm text-white outline-none focus:border-[#ff4d1c]"
          />
          {errors.city && <p className="mt-1 text-xs text-rose-400">{errors.city}</p>}
        </div>

        <div>
          <label htmlFor="inq-name" className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#9aa3b2]">
            Full Name
          </label>
          <input
            id="inq-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="mt-1.5 w-full rounded-xl border border-white/12 bg-black/55 px-4 py-3 text-sm text-white outline-none focus:border-[#ff4d1c]"
          />
          {errors.fullName && <p className="mt-1 text-xs text-rose-400">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="inq-phone" className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#9aa3b2]">
            Phone Number
          </label>
          <input
            id="inq-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="mt-1.5 w-full rounded-xl border border-white/12 bg-black/55 px-4 py-3 text-sm text-white outline-none focus:border-[#ff4d1c]"
          />
          {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>}
        </div>

        <div>
          <label htmlFor="inq-email" className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#9aa3b2]">
            Email Address
          </label>
          <input
            id="inq-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="mt-1.5 w-full rounded-xl border border-white/12 bg-black/55 px-4 py-3 text-sm text-white outline-none focus:border-[#ff4d1c]"
          />
          {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
        </div>

        {inquiryType === 'test-drive' && (
          <div>
            <label htmlFor="inq-date" className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#9aa3b2]">
              Preferred Date
            </label>
            <input
              id="inq-date"
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/12 bg-black/55 px-4 py-3 text-sm text-white outline-none focus:border-[#ff4d1c]"
            />
            {errors.preferredDate && (
              <p className="mt-1 text-xs text-rose-400">{errors.preferredDate}</p>
            )}
          </div>
        )}
      </div>

      <div>
        <label htmlFor="inq-notes" className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#9aa3b2]">
          Trim Preference or Questions (Optional)
        </label>
        <textarea
          id="inq-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Specify preferred fuel type, transmission, or variant..."
          className="mt-1.5 w-full rounded-xl border border-white/12 bg-black/55 px-4 py-3 text-sm text-white outline-none focus:border-[#ff4d1c]"
        />
      </div>

      <div className="flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2 text-xs text-[#7c8596]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4d1c]" />
          <span>
            Frontend validation demo only — inquiries are previewed locally without live dealership transmission.
          </span>
        </div>
        <button
          type="submit"
          className="shrink-0 rounded-full bg-[#ff4d1c] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-[0_10px_28px_rgba(255,77,28,0.38)] transition hover:bg-[#ff6438]"
        >
          Confirm Preview
        </button>
      </div>
    </form>
  );
}
