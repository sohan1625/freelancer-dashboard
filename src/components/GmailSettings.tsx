import { useCallback, useEffect, useState } from "react";
import { Mail, Send, Unplug, CheckCircle, LoaderCircle } from "lucide-react";
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { endpoint, type GmailStatus } from "@/lib/gmail";
import { Button } from "./ui/button";

export function GmailSettings() {
    const [status, setStatus] = useState<GmailStatus>();
    const [busy, setBusy] = useState("");
    const [message, setMessage] = useState(() => sessionStorage.getItem("gmailNotice") ?? "");
    const load = useCallback(async () => {
        try {
            setStatus(await apiGet<GmailStatus>(endpoint));
        } catch {
            setMessage("Could not load your Gmail connection.");
        }
    }, []);
    useEffect(() => {
        sessionStorage.removeItem("gmailNotice");
        void load();
        function restore(e: PageTransitionEvent) {
            if (e.persisted) { setBusy(""); void load(); }
        }
        window.addEventListener("pageshow", restore);
        return () => window.removeEventListener("pageshow", restore);
    }, [load]);

    async function run(action: "connect" | "test" | "disconnect") {
        if (busy) return;
        if (action === "disconnect" && !window.confirm("Disconnect Gmail for this workspace? Scheduled invoices will still be created, but emails and reminders will stop.")) return;
        setMessage("");
        setBusy(action);
        try {
            if (action === "connect") {
                const {url} = await apiPost<{url:string}>(endpoint + "/connect", {});
                if (new URL(url).origin !== "https://accounts.google.com") throw new Error("Unexpected authorization URL.");
                window.location.assign(url);
                return;
            }
            if (action === "test") {
                await apiPost(endpoint + "/test", {});
                setMessage("Gmail accepted the test email. Check your connected inbox.");
            } else {
                const result = await apiDelete<{revoked:boolean}>(endpoint);
                setMessage(result.revoked ? "Gmail disconnected." : "Disconnected locally. Remove FreelancerOS access in your Google Account too.");
            }
        } catch (e) {
            setMessage(e instanceof Error ? e.message : "Something went wrong. Please try again.");
        }
        await load();
        setBusy("");
    }

    const connected = status?.email && status.configured && !status.needsReconnect;
    return <section className="fos-card space-y-5" aria-busy={!!busy}>
        <div className="flex items-center gap-3">
            <span className="fos-icon"><Mail size={19}/></span>
            <div><h3>Gmail</h3><p className="fos-sub">Workspace email integration</p></div>
        </div>
        <p>Use your Google account to send invoice PDFs, recurring invoices and payment reminders. FreelancerOS can send mail and confirm your address, but cannot read your inbox.</p>
        {status ? <>
            <div className="rounded-xl border p-4 space-y-2">
                <strong className="flex gap-2 items-center">{connected && <CheckCircle size={17} className="text-emerald-500"/>}
                    {!status.configured ? "Setup required" : status.needsReconnect ? "Reconnect required" : connected ? "Connected" : "Not connected"}
                </strong>
                {status.email && <p className="break-all">{status.email}</p>}
                {!status.configured && <p className="fos-sub">Configure the Google OAuth client on the server to enable Gmail.</p>}
                {status.deliveryFailed && <p role="alert">A recent email failed. Check the connection and follow up on missed invoices.</p>}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                    {status.configured && <button className="fos-cta" disabled={!!busy} onClick={()=>void run("connect")}>
                        {status.email ? "Reconnect Gmail" : "Connect Gmail"}
                    </button>}
                    {connected && <Button variant="outline" disabled={!!busy} onClick={()=>void run("test")}><Send size={15}/>Send test email</Button>}
                    {status.email && <Button variant="ghost" disabled={!!busy} onClick={()=>void run("disconnect")}><Unplug size={15}/>Disconnect</Button>}
                </div>
                {connected && <p className="fos-sub">Test messages go only to the connected address.</p>}
            </div>
            <p className="fos-sub">One Gmail account per workspace. Disconnecting stops future client emails. Password resets use the separate FreelancerOS system sender.</p>
        </> : message ? <Button onClick={()=>void load()}>Retry</Button> : <p>Checking connection…</p>}
        <div role="status" className="flex gap-2 items-center">
            {busy && <LoaderCircle className="animate-spin" size={16}/>}{message}
        </div>
    </section>;
}
