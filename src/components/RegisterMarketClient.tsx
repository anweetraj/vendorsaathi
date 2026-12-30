"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Printer,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import {
  BENGALURU_ZONES,
  VENDOR_CATEGORIES,
  cn,
  type VendorDTO,
} from "@/lib/constants";
import { getCartStyle } from "@/lib/marketTheme";
import { saveVendorLocally } from "@/lib/localCache";
import { MiniCartAvatar } from "./ThelaIllustrations";
import { DigitalIdCard } from "./DigitalIdCard";

const TIME_PRESETS = [
  "06:30 AM – 12:00 PM",
  "07:00 AM – 07:00 PM",
  "04:00 PM – 10:00 PM",
  "09:00 AM – 08:30 PM",
];

export function RegisterMarketClient({
  initialCategory,
}: {
  initialCategory?: string;
}) {
  const validInitialCategory =
    initialCategory &&
    (VENDOR_CATEGORIES as readonly string[]).includes(initialCategory)
      ? initialCategory
      : VENDOR_CATEGORIES[0];

  const [step, setStep] = useState<1 | 2>(1);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [aadhaarLast4, setAadhaarLast4] = useState("");

  // OTP Verification State
  const [otpToken, setOtpToken] = useState<string | null>(null);
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Step 2
  const [stallName, setStallName] = useState("");
  const [category, setCategory] = useState<string>(validInitialCategory);
  const [zone, setZone] = useState<string>(BENGALURU_ZONES[0]);
  const [landmark, setLandmark] = useState("");
  const [operatingHours, setOperatingHours] = useState("07:00 AM – 07:00 PM");
  const [yearsActive, setYearsActive] = useState("1");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdVendor, setCreatedVendor] = useState<VendorDTO | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const handlePhoneChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 10);
    if (digits !== phone) {
      setPhone(digits);
      // Reset OTP verification whenever the phone number changes
      setPhoneVerified(false);
      setOtpSent(false);
      setOtpToken(null);
      setDemoOtp(null);
      setOtpInput("");
      setOtpError(null);
    }
  };

  const handleSendOtp = async () => {
    setOtpError(null);
    setError(null);
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setOtpError("Enter a valid 10-digit Indian mobile number starting with 6–9.");
      return;
    }

    setOtpSending(true);
    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOtpError(data.error || "Could not send OTP.");
        return;
      }
      setOtpToken(data.token);
      setDemoOtp(data.demoOtp ?? null);
      setOtpSent(true);
      setOtpInput("");
      setPhoneVerified(false);
      setResendCooldown(30);
    } catch {
      setOtpError("Network error while sending OTP. Please try again.");
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpError(null);
    setError(null);
    if (!otpToken) {
      setOtpError("Please click Send OTP first.");
      return;
    }
    if (!/^\d{6}$/.test(otpInput.trim())) {
      setOtpError("Enter the 6-digit OTP code.");
      return;
    }

    setOtpVerifying(true);
    try {
      const res = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phone.trim(),
          otp: otpInput.trim(),
          token: otpToken,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.verified) {
        setOtpError(data.error || "Incorrect OTP. Please try again.");
        return;
      }
      setPhoneVerified(true);
      setOtpError(null);
    } catch {
      setOtpError("Network error while verifying OTP. Please try again.");
    } finally {
      setOtpVerifying(false);
    }
  };

  const goStep2 = () => {
    setError(null);
    if (fullName.trim().length < 2) {
      setError("Please enter the owner's full name (at least 2 characters).");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!phoneVerified) {
      setError("Please verify your mobile number using OTP before continuing.");
      return;
    }
    if (!/^\d{4}$/.test(aadhaarLast4.trim())) {
      setError("Please enter exactly the last 4 digits of Aadhaar.");
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (stallName.trim().length < 2) {
      setError("Please enter your stall or cart name.");
      return;
    }
    if (operatingHours.trim().length < 4) {
      setError("Please provide your daily timings.");
      return;
    }
    const yrs = Number(yearsActive);
    if (!Number.isFinite(yrs) || yrs < 0 || yrs > 60) {
      setError("Years operating must be between 0 and 60.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/vendors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          phoneVerified,
          aadhaarLast4: aadhaarLast4.trim(),
          stallName: stallName.trim(),
          category,
          zone,
          landmark: landmark.trim(),
          operatingHours: operatingHours.trim(),
          yearsActive: Math.floor(yrs),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg =
          Array.isArray(data.issues) && data.issues[0]?.message
            ? data.issues[0].message
            : data.error || "Could not register cart.";
        setError(msg);
        return;
      }
      const vendor = data.vendor as VendorDTO;
      if (data.source === "fallback") {
        saveVendorLocally(vendor);
      }
      setCreatedVendor(vendor);
    } catch {
      setError("Network error while saving your cart. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (createdVendor) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] bg-paper-dots py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl space-y-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#1F1A17] bg-[#10B981] px-4 py-1.5 text-sm font-extrabold text-white shadow-[3px_3px_0_#1F1A17]">
              <CheckCircle2 className="h-4 w-4" />
              Cart Registered Successfully!
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F1A17]">
              Here is your Digital Vendor ID
            </h1>
            <p className="text-sm sm:text-base font-medium text-[#1F1A17]/75">
              Saved with code{" "}
              <span className="font-mono font-bold text-[#E85D04]">
                {createdVendor.vendorCode}
              </span>
              . Initial status is <strong>Pending</strong> until approved in{" "}
              <Link href="/admin" className="underline font-bold">
                Admin
              </Link>
              .
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="text-left"
          >
            <DigitalIdCard vendor={createdVendor} />
          </motion.div>

          <div className="no-print flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="sticker-btn inline-flex items-center gap-2 rounded-2xl bg-[#FFB800] px-6 py-3 text-sm font-extrabold text-[#1F1A17] cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Print / Save ID Card
            </button>
            <Link
              href={`/directory?search=${encodeURIComponent(createdVendor.vendorCode)}`}
              className="sticker-btn inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-extrabold text-[#1F1A17]"
            >
              Find in Directory
            </Link>
            <button
              type="button"
              onClick={() => {
                setCreatedVendor(null);
                setStep(1);
                setFullName("");
                setPhone("");
                setPhoneVerified(false);
                setOtpSent(false);
                setOtpToken(null);
                setDemoOtp(null);
                setOtpInput("");
                setAadhaarLast4("");
                setStallName("");
                setLandmark("");
                setYearsActive("1");
              }}
              className="text-sm font-bold text-[#E85D04] underline px-3 py-2 cursor-pointer"
            >
              + Register another cart
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF9EE] bg-paper-dots py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="text-center">
          <span className="inline-block rounded-full border-2 border-[#1F1A17] bg-[#FFB800] px-3.5 py-1 font-mono text-xs font-bold uppercase text-[#1F1A17] shadow-[2px_2px_0_#1F1A17] mb-2">
            2-Minute Registration
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#1F1A17] tracking-tight">
            Register Your Cart
          </h1>
          <p className="text-base font-medium text-[#1F1A17]/75 mt-2">
            Verify your mobile number via OTP and get a free printable QR ID card.
          </p>
        </div>

        {/* Clear 2-Step Indicator */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { num: 1, title: "Owner & OTP Verify" },
            { num: 2, title: "Stall & Zone" },
          ].map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => {
                  if (s.num < step) setStep(1);
                }}
                className={cn(
                  "rounded-2xl border-2 border-[#1F1A17] p-3.5 flex items-center gap-3 font-extrabold text-left transition-all",
                  active
                    ? "bg-[#FFB800] shadow-[3px_3px_0_#1F1A17]"
                    : done
                    ? "bg-[#D1FAE5] cursor-pointer"
                    : "bg-white opacity-60"
                )}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#1F1A17] bg-white font-mono text-sm font-bold">
                  {done ? "✓" : s.num}
                </span>
                <div>
                  <p className="font-mono text-[10px] uppercase opacity-70">
                    Step {s.num} of 2
                  </p>
                  <p className="text-sm sm:text-base leading-tight">{s.title}</p>
                </div>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="sticker rounded-[28px] bg-white p-6 sm:p-8 space-y-6"
        >
          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl border-2 border-[#1F1A17] bg-[#FEE2E2] px-4 py-3 text-sm font-bold text-[#991B1B]">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="reg-step-1"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div>
                  <label className="block text-sm font-extrabold text-[#1F1A17] mb-1.5">
                    Owner Full Name *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Srinivas Murthy"
                    className="w-full rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] px-4 py-3 text-base font-semibold outline-none focus:bg-white"
                  />
                </div>

                {/* Mobile Number + OTP Verification Box */}
                <div className="rounded-2xl border-2 border-[#1F1A17] bg-[#F6EEDB]/70 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-sm font-extrabold text-[#1F1A17]">
                      Mobile Number (OTP Verification Required) *
                    </label>
                    {phoneVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#1F1A17] bg-[#10B981] px-2.5 py-0.5 text-xs font-extrabold text-white">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="flex flex-1 rounded-2xl border-2 border-[#1F1A17] bg-white overflow-hidden">
                      <span className="flex items-center px-3 font-mono text-sm font-bold border-r-2 border-[#1F1A17] bg-[#FFF9EE]">
                        +91
                      </span>
                      <input
                        type="tel"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        placeholder="9845012345"
                        className="w-full bg-transparent px-3.5 py-3 font-mono text-base font-semibold outline-none"
                      />
                    </div>
                    {!phoneVerified && (
                      <button
                        type="button"
                        disabled={otpSending || resendCooldown > 0}
                        onClick={handleSendOtp}
                        className="sticker-btn shrink-0 rounded-2xl bg-[#FFB800] px-5 py-3 text-sm font-extrabold text-[#1F1A17] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                      >
                        {otpSending
                          ? "Sending..."
                          : resendCooldown > 0
                          ? `Resend (${resendCooldown}s)`
                          : otpSent
                          ? "Resend OTP"
                          : "Send OTP"}
                      </button>
                    )}
                  </div>

                  {otpSent && !phoneVerified && (
                    <div className="space-y-2.5 pt-1">
                      {demoOtp && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#1F1A17] bg-[#FEF3C7] px-3 py-2 text-xs font-bold text-[#1F1A17]">
                          <span className="inline-flex items-center gap-1.5">
                            <ShieldCheck className="h-4 w-4 text-[#E85D04]" />
                            Demo SMS OTP:{" "}
                            <span className="font-mono text-sm font-extrabold tracking-widest text-[#E85D04]">
                              {demoOtp}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setOtpInput(demoOtp)}
                            className="underline font-extrabold text-[#1F1A17] cursor-pointer"
                          >
                            Auto-fill
                          </button>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpInput}
                          onChange={(e) => {
                            setOtpInput(e.target.value.replace(/\D/g, "").slice(0, 6));
                            if (otpError) setOtpError(null);
                          }}
                          placeholder="Enter 6-digit OTP"
                          className="flex-1 rounded-2xl border-2 border-[#1F1A17] bg-white px-4 py-2.5 font-mono text-base font-bold tracking-[0.2em] outline-none"
                        />
                        <button
                          type="button"
                          disabled={otpVerifying}
                          onClick={handleVerifyOtp}
                          className="sticker-btn shrink-0 rounded-2xl bg-[#10B981] px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-50 cursor-pointer"
                        >
                          {otpVerifying ? "Verifying..." : "Verify OTP"}
                        </button>
                      </div>
                    </div>
                  )}

                  {otpError && (
                    <p className="text-xs font-bold text-[#991B1B] flex items-center gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {otpError}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-extrabold text-[#1F1A17] mb-1.5">
                    Masked Aadhaar (Last 4 Digits) *
                  </label>
                  <div className="flex max-w-xs rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] overflow-hidden focus-within:bg-white">
                    <span className="flex items-center px-3 font-mono text-xs font-bold border-r-2 border-[#1F1A17] bg-[#F6EEDB]">
                      XXXX-XXXX-
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={aadhaarLast4}
                      onChange={(e) =>
                        setAadhaarLast4(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="4821"
                      className="w-full bg-transparent px-3.5 py-3 font-mono text-base font-semibold outline-none"
                    />
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-[#1F1A17]/65">
                    Privacy safe: we only store the last 4 digits of your Aadhaar number.
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="reg-step-2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div>
                  <label className="block text-sm font-extrabold text-[#1F1A17] mb-1.5">
                    Stall / Cart Name *
                  </label>
                  <input
                    type="text"
                    value={stallName}
                    onChange={(e) => setStallName(e.target.value)}
                    placeholder="e.g., Srinivas Filter Coffee & Idli"
                    className="w-full rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] px-4 py-3 text-base font-semibold outline-none focus:bg-white"
                  />
                </div>

                {/* Category Picker with Mini Cart Icons */}
                <div>
                  <label className="block text-sm font-extrabold text-[#1F1A17] mb-2">
                    Pick Your Cart Category *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {VENDOR_CATEGORIES.map((cat) => {
                      const active = category === cat;
                      const style = getCartStyle(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={cn(
                            "rounded-2xl border-2 border-[#1F1A17] p-2.5 flex items-center gap-2.5 text-left transition-all cursor-pointer",
                            active
                              ? "shadow-[3px_3px_0_#1F1A17] -translate-y-0.5"
                              : "bg-white hover:bg-[#FFF9EE]"
                          )}
                          style={
                            active ? { backgroundColor: style.chipBg } : undefined
                          }
                        >
                          <MiniCartAvatar
                            category={cat}
                            className="h-10 w-10 rounded-xl shadow-none"
                          />
                          <span className="text-xs font-extrabold leading-tight">
                            {cat}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-extrabold text-[#1F1A17] mb-1.5">
                      Bengaluru Zone *
                    </label>
                    <select
                      value={zone}
                      onChange={(e) => setZone(e.target.value)}
                      className="w-full rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] px-3.5 py-3 text-sm font-bold outline-none focus:bg-white"
                    >
                      {BENGALURU_ZONES.map((z) => (
                        <option key={z} value={z}>
                          {z}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-extrabold text-[#1F1A17] mb-1.5">
                      Nearby Landmark
                    </label>
                    <input
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="Near BDA Complex"
                      className="w-full rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] px-3.5 py-3 text-sm font-semibold outline-none focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-extrabold text-[#1F1A17] mb-1.5">
                      Years Operating
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={yearsActive}
                      onChange={(e) => setYearsActive(e.target.value)}
                      className="w-full rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] px-3.5 py-3 font-mono text-sm font-semibold outline-none focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-extrabold text-[#1F1A17] mb-1.5">
                    Daily Operating Timings *
                  </label>
                  <input
                    type="text"
                    value={operatingHours}
                    onChange={(e) => setOperatingHours(e.target.value)}
                    className="w-full rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] px-4 py-3 text-sm font-semibold outline-none focus:bg-white"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {TIME_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setOperatingHours(preset)}
                        className={cn(
                          "rounded-full border-2 border-[#1F1A17] px-3 py-1 text-[11px] font-bold cursor-pointer",
                          operatingHours === preset
                            ? "bg-[#FFB800]"
                            : "bg-white hover:bg-[#FFF9EE]"
                        )}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pt-4 border-t-2 border-dashed border-[#1F1A17]/20 flex items-center justify-between gap-3">
            {step === 2 ? (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="sticker-btn inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-extrabold text-[#1F1A17] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            ) : (
              <span className="font-mono text-xs font-bold text-[#1F1A17]/50">
                Free Civic Registry
              </span>
            )}

            {step === 1 ? (
              <button
                type="button"
                onClick={goStep2}
                className="sticker-btn inline-flex items-center gap-2 rounded-2xl bg-[#FFB800] px-6 py-3 text-base font-extrabold text-[#1F1A17] cursor-pointer"
              >
                Next: Stall Details
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="sticker-btn inline-flex items-center gap-2 rounded-2xl bg-[#E85D04] px-6 py-3 text-base font-extrabold text-white disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Creating Digital ID..." : "Get My QR ID Card"}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
