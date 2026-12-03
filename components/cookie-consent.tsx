"use client";

import { useEffect, useState } from "react";
import { AnalyticsTracker } from "@/components/analytics-tracker";

export function CookieConsent() {
  const [ready, setReady] = useState(false);
  const [accepted, setAccepted] = useState(false);
  useEffect(() => { const allowed = localStorage.getItem("mrs-cookie-consent") === "accepted"; setAccepted(allowed); setReady(true); }, []);
  return <>{accepted && <AnalyticsTracker />}{ready && !accepted && <div className="cookie-consent" role="dialog" aria-label="Cookie consent">
    <p>نستخدم ملفات الارتباط لتحسين تجربة استخدام الموقع وحفظ تفضيلاتك.</p>
    <button type="button" onClick={() => { localStorage.setItem("mrs-cookie-consent", "accepted"); setAccepted(true); }}>موافق</button>
  </div>}</>;
}
