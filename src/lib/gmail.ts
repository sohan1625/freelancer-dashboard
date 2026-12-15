import { useEffect, useState } from "react";
import { apiGet, apiPost } from "./api";

export type GmailStatus = {
    configured: boolean;
    email: string | null;
    needsReconnect: boolean;
    deliveryFailed: boolean;
};
export const endpoint = "/api/settings/gmail";

export function useGmailSender() {
    const [sender, setSender] = useState<string | null>();
    useEffect(() => {
        let live = true;
        apiGet<GmailStatus>(endpoint).then(status => {
            if (live) setSender(status.configured && !status.needsReconnect ? status.email : null);
        }).catch(() => { if (live) setSender(null); });
        return () => { live = false; };
    }, []);
    return sender;
}

// Capture the authorization response before rendering, then remove it from browser history.
export function takeGoogleResponse() {
    const url = new URL(location.href);
    if (url.pathname !== "/settings" || !url.searchParams.has("state")) return;
    const state = url.searchParams.get("state");
    const code = url.searchParams.get("code");
    history.replaceState(null, "", "/settings?tab=email");
    return {state, code};
}

export async function finishGoogleResponse(response: NonNullable<ReturnType<typeof takeGoogleResponse>>) {
    if (!response.code) return "Google authorization was cancelled. Your existing settings are unchanged.";
    try {
        await apiPost<GmailStatus>(endpoint + "/callback", response);
        return "Gmail connected. You can now send a test email.";
    } catch (e) {
        return e instanceof Error ? e.message : "Could not connect Gmail. Please try again.";
    }
}
