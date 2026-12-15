import { LayoutDashboard, FileText, Users, FolderOpen, Receipt, ChartColumn, Settings, LogOut } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";
import { signOut } from "@/lib/session";
import { Wordmark } from "./Wordmark";

const sections = [
    {label: "Workspace", items: [
        ["Dashboard", "/", LayoutDashboard], ["Clients", "/clients", Users],
        ["Projects", "/projects", FolderOpen],
    ]},
    {label: "Finance", items: [
        ["Invoices", "/invoices", FileText],
        ["Expenses", "/expenses", Receipt], ["Analytics", "/reports", ChartColumn],
    ]},
] as const;

export function AppSidebar({close}: {close?: () => void}) {
    const { pathname } = useLocation();
    const [name,setName] = useState(localStorage.getItem("userDisplayName") || "Account");
    useEffect(() => {
        apiGet<{name:string}>("/api/settings/profile").then(p => setName(p.name)).catch(() => {});
    }, []);
    return <aside className="fos-side">
        <NavLink to="/" onClick={close} className="fos-home"><Wordmark /></NavLink>
        <nav aria-label="Workspace">
            {sections.map(({label,items}) => <section key={label}>
                <h2>{label}</h2>
                {items.map(([text,to,Icon]) => <NavLink key={to} to={to} className={to === "/invoices" && pathname === "/recurring-invoices" ? "active" : undefined} onClick={close}>
                    <Icon size={18}/>{text}
                </NavLink>)}
            </section>)}
        </nav>
        <NavLink className="fos-settings" to="/settings" onClick={close}><Settings size={18}/> Settings</NavLink>
        <div className="fos-profile">
            <NavLink to="/settings" onClick={close}>
                <span>{name.slice(0,2).toUpperCase()}</span>
                <div><strong>{name}</strong><small>My account</small></div>
            </NavLink>
            <button onClick={signOut} title="Sign out" aria-label="Sign out"><LogOut size={17}/></button>
        </div>
    </aside>;
}
