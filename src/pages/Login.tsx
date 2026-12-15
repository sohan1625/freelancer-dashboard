import { Entry } from "@/components/Entry";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { startSession } from "@/lib/session";

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { validateEmail } from "@/lib/validation";

import { API_BASE } from "@/lib/session";

export default function LoginPage() {
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(true);
    const [loginState, setLoginState] = useState<"idle" | "loading" | "success">("idle");
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async () => {
        if (loginState !== "idle") return;

        const trimmedIdentifier = email.trim();
        if (!trimmedIdentifier) {
            setError("Email or username is required.");
            return;
        }

        if (trimmedIdentifier.includes("@")) {
            const emailRes = validateEmail(trimmedIdentifier);
            if (!emailRes.valid) {
                setError(emailRes.error || "Please enter a valid email address.");
                return;
            }
        }

        if (!password) {
            setError("Password is required.");
            return;
        }

        setError(null);
        setLoginState("loading");

        try {
            const res = await fetch(`${API_BASE}/api/auth/login`, {
                method: "POST", credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: email.trim().toLowerCase(),
                    password, remember: String(remember),
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.message || "Invalid credentials");
                setLoginState("idle");
                return;
            }

            if (remember) localStorage.setItem("rememberSession", "1");
            else localStorage.removeItem("rememberSession");
            startSession(data.accessToken);

            if (data.name) {
                localStorage.setItem("userDisplayName", data.name);
            }

            setLoginState("success");

            setTimeout(() => {
                navigate("/", { replace: true });
            }, 500);
        } catch {
            setError("Server error. Try again.");
            setLoginState("idle");
        }
    };

    return <Entry >
        <form noValidate onSubmit={e=>{e.preventDefault(); void handleLogin();}}>
            {error && <p role="alert">{error}</p>}
            <div>
                <label htmlFor="email">Email or username</label>
                <div className="entry-field">
                    <input id="email" type="text" placeholder="you@example.com" autoComplete="username" value={email}
                        onChange={e=>{setEmail(e.target.value); setError(null);}}/>
                </div>
            </div>
            <div>
                <label htmlFor="password">Password</label>
                <div className="entry-field">
                    <input id="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" autoComplete="current-password" value={password}
                        onChange={e=>{setPassword(e.target.value); setError(null);}}/>
                    <button type="button" aria-label={showPassword?"Hide password":"Show password"} onClick={()=>setShowPassword(!showPassword)}>
                        {showPassword?<EyeOff size={18}/>:<Eye size={18}/>}
                    </button>
                </div>
            </div>
            <div className="entry-options">
                <label><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/>Remember me</label>
                <Link to="/forgot-password">Forgot password?</Link>
            </div>
            <button disabled={loginState!=="idle"}>{loginState==="idle"?"Login":loginState==="success"?"Signed in":"Signing in…"}<ArrowRight size={17}/></button>
        </form>
    </Entry>;
}
