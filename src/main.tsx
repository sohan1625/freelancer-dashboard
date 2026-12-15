import { takeGoogleResponse, finishGoogleResponse } from "@/lib/gmail";
import { refresh, clearSession, getAccessToken } from "@/lib/session";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

async function bootstrap() {
    const response = takeGoogleResponse();
    for (const key of ["accessToken", "refreshToken", "token"]) localStorage.removeItem(key);
    if (sessionStorage.getItem("signedIn") || localStorage.getItem("rememberSession")) await refresh().catch(clearSession);
    if (response && getAccessToken()) {
        sessionStorage.setItem("gmailNotice", await finishGoogleResponse(response));
    }
    createRoot(document.getElementById("root")!).render(<App />);
}
void bootstrap();
