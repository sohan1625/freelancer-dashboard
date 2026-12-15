import { useEffect, useState, type ReactNode } from "react";
import { PanelLeft, Menu, Moon, Sun, Search, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { useTheme } from "@/hooks/useTheme";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./ui/dialog";
import "./workspace.css";

const destinations = [
    ["Dashboard","/"],["Clients","/clients"],["Projects","/projects"],["Invoices","/invoices"],
    ["Recurring invoices","/recurring-invoices"],["Expenses","/expenses"],["Analytics","/reports"],["Settings","/settings"],
    ["Email integration","/settings?tab=email"],["Add client","/clients?new=1"],["Create project","/projects?new=1"],["Create invoice","/invoices?new=1"],
];

function Jump() {
    const [open,setOpen] = useState(false);
    const [query,setQuery] = useState("");
    useEffect(() => {
        function shortcut(event: KeyboardEvent) {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && !event.repeat) {
                if (!open && document.querySelector('[role="dialog"]')) return;
                event.preventDefault();
                setQuery("");
                setOpen(!open);
            }
        }
        window.addEventListener("keydown", shortcut);
        return () => window.removeEventListener("keydown", shortcut);
    }, [open]);
    const results = destinations.filter(([label])=>label.toLowerCase().includes(query.trim().toLowerCase()));
    return <Dialog open={open} onOpenChange={v=>{setOpen(v);setQuery("");}}>
        <DialogTrigger className="fos-tool fos-search" aria-label="Find a page or action" title="Find a page or action"><Search size={15}/><span>Search</span><kbd>{/Mac/.test(navigator.platform) ? "⌘" : "Ctrl+"}K</kbd></DialogTrigger>
        <DialogContent className="w-[92vw] rounded-xl">
            <DialogTitle>Find a page or action</DialogTitle>
            <input className="border rounded-lg p-3 bg-background" placeholder="Search pages and actions" aria-label="Search pages and actions"
                value={query} onChange={e=>setQuery(e.target.value)}/>
            <div className="overflow-auto max-h-[45vh]">
                {results.map(([label,to])=><Link className="flex justify-between rounded-lg p-3 hover:bg-muted focus:bg-muted" key={to} to={to} onClick={()=>setOpen(false)}>{label}<ArrowRight size={17}/></Link>)}
                {!results.length && <p className="p-2">No matches. Try “invoice” or “client”.</p>}
            </div>
        </DialogContent>
    </Dialog>;
}
interface Props { title:string; subtitle?:string; children:ReactNode; headerActions?:ReactNode }
export function DashboardLayout({title,subtitle,children,headerActions}:Props) {
    const {theme,toggle} = useTheme();
    const [open,setOpen] = useState(false);
    const [hidden,setHidden] = useState(() => localStorage.getItem("hideNav") === "true");
    return <div className={hidden ? "fos-shell hide-nav" : "fos-shell"}>
        <div className="fos-rail"><AppSidebar/></div>
        <div className="fos-body">
            <header className="fos-header">
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetTrigger className="fos-tool fos-menu" aria-label="Open navigation"><Menu size={21}/></SheetTrigger>
                    <SheetContent side="left" className="p-0 w-[280px]" aria-describedby={undefined}>
                        <SheetTitle className="sr-only">Navigation</SheetTitle>
                        <AppSidebar close={()=>setOpen(false)}/>
                    </SheetContent>
                </Sheet>
                <button className="fos-tool fos-collapse" aria-label="Toggle sidebar" aria-expanded={!hidden}
                    onClick={() => { localStorage.setItem("hideNav", String(!hidden)); setHidden(!hidden); }}>
                    <PanelLeft size={17}/>
                </button>
                <div className="fos-title"><h1>{title}</h1>{subtitle && <small>{subtitle}</small>}</div>
                <Jump/>
                <button className="fos-tool" aria-label="Toggle theme" title="Toggle theme" onClick={toggle}>{theme==="dark"?<Sun size={18}/>:<Moon size={18}/>}</button>
                {headerActions && <div className="fos-actions">{headerActions}</div>}
            </header>
            <main><div className="fos-content">{children}</div></main>
        </div>
    </div>;
}
