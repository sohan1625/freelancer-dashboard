import { afterEach, expect, it, vi } from "vitest";
import { takeGoogleResponse, finishGoogleResponse } from "@/lib/gmail";

afterEach(() => {
    vi.unstubAllGlobals();
    history.replaceState(null, "", "/");
});

it("strips the Google code and state and forwards them once to the backend", async () => {
    history.replaceState(null, "", "/settings?state=nonce&code=example%2Bcode&scope=email");
    const result = takeGoogleResponse();
    expect(result).toEqual({state:"nonce",code:"example+code"});
    expect(location.search).toBe("?tab=email");
    expect(takeGoogleResponse()).toBeUndefined();
    const fetch = vi.fn().mockResolvedValue(Response.json({email:"example@example.test"}));
    vi.stubGlobal("fetch",fetch);
    await expect(finishGoogleResponse(result!)).resolves.toContain("connected");
    expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/settings\/gmail\/callback$/),
        expect.objectContaining({method:"POST",body:JSON.stringify(result)}));
});

it("cancellation never submits a token exchange", async () => {
    history.replaceState(null, "", "/settings?error=access_denied&state=nonce");
    const fetch = vi.fn();
    vi.stubGlobal("fetch",fetch);
    await expect(finishGoogleResponse(takeGoogleResponse()!)).resolves.toContain("cancelled");
    expect(fetch).not.toHaveBeenCalled();
});

it("does not capture other pages' URL parameters", () => {
    history.replaceState(null, "", "/reset-password?state=a&code=b");
    expect(takeGoogleResponse()).toBeUndefined();
});
