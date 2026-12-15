import { afterEach, expect, it, vi } from "vitest";
import { clearSession, getAccessToken, refresh, startSession } from "../lib/session";
import { apiGet } from "../lib/api";

afterEach(() => {
    clearSession();
    vi.unstubAllGlobals();
});

it("keeps credentials out of persistent storage and clears the tab on sign-out", () => {
    startSession("example-access");
    expect(getAccessToken()).toBe("example-access");
    expect(JSON.stringify([localStorage, sessionStorage])).not.toContain("example-access");
    clearSession();
    expect(getAccessToken()).toBeNull();
    expect(sessionStorage.getItem("signedIn")).toBeNull();
});

it("shares a single credentialed refresh for simultaneous requests", async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ accessToken: "fresh" }));
    vi.stubGlobal("fetch", fetch);
    await Promise.all([refresh(), refresh()]);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/auth\/refresh$/),
        expect.objectContaining({credentials: "include", headers: {"X-Session": "1"}}));
    expect(getAccessToken()).toBe("fresh");
});

it("retries the original request with a renewed bearer token", async () => {
    const fetch = vi.fn()
        .mockResolvedValueOnce(new Response(null, {status: 401}))
        .mockResolvedValueOnce(Response.json({accessToken: "new"}))
        .mockResolvedValueOnce(Response.json([{id: 42}]));
    vi.stubGlobal("fetch", fetch);
    await expect(apiGet("/api/clients")).resolves.toEqual([{id: 42}]);
    expect(fetch.mock.calls[2][1].headers.Authorization).toBe("Bearer new");
});
