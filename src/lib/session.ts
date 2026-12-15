import { toast } from "sonner";

export const API_BASE = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? "http://localhost:8081" : "");
let accessToken: string | null = null;
let pending: Promise<void> | undefined;
export const getAccessToken = () => accessToken;
export function startSession(token: string) {
    accessToken = token;
    sessionStorage.setItem("signedIn", "1");
}

function sessionRequest(action: "refresh" | "logout") {
    return fetch(API_BASE + "/api/auth/" + action, {
        method: "POST", credentials: "include", headers: { "X-Session": "1" },
        signal: AbortSignal.timeout(10000),
    });
}

export function refresh() {
    return pending ??= sessionRequest("refresh").then(async res => {
        if (!res.ok) throw new Error("Session expired");
        startSession((await res.json()).accessToken);
    }).finally(() => { pending = undefined; });
}

export function clearSession() {
    accessToken = null;
    sessionStorage.removeItem("signedIn");
    localStorage.removeItem("rememberSession");
    localStorage.removeItem("userDisplayName");
}

export async function signOut() {
    try {
        await pending?.catch(() => {});
        if (!(await sessionRequest("logout")).ok) throw new Error();
        clearSession();
        window.location.replace("/login");
    } catch {
        toast.error("Sign out failed. Please retry.");
    }
}
