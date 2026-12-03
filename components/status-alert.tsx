import type { ReactNode } from "react";

// From Uiverse.io by Cybercom682 - https://uiverse.io/Cybercom682/empty-wolverine-58
// MIT License, Copyright (c) Cybercom682
type Status = "success" | "info" | "warning" | "error";

const labels: Record<Status, string> = {
  success: "تم بنجاح",
  info: "معلومة",
  warning: "تنبيه",
  error: "حدث خطأ",
};

export function StatusAlert({ status = "info", children }: { status?: Status; children: ReactNode }) {
  return <div className={`status-alert status-alert-${status}`} role="status">
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 16h-.01M12 12v-4m9 4a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    <span className="status-alert-label">{labels[status]}</span>
    <span className="status-alert-message">{children}</span>
  </div>;
}
