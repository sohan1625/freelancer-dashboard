import { CalendarClock, FileText } from "lucide-react";
import { NavLink } from "react-router-dom";

export function InvoiceTabs() {
  return (
    <nav aria-label="Invoice views" className="mb-5 flex gap-6 border-b border-[var(--line)]">
      {[
        { to: "/invoices", label: "All invoices", Icon: FileText },
        { to: "/recurring-invoices", label: "Recurring schedules", Icon: CalendarClock },
      ].map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) =>
          "flex items-center gap-2 border-b-2 pb-3 font-medium " +
          (isActive ? "border-[var(--hot)] text-[var(--hot)]" : "border-transparent text-[var(--sub)] hover:text-[var(--ink)]")
        }>
          <Icon size={16} />{label}
        </NavLink>
      ))}
    </nav>
  );
}
