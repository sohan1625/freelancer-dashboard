import { Entry } from "@/components/Entry";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";

import { toast } from "sonner";
import { validateEmail, validatePassword, evaluatePassword } from "@/lib/validation";

import { API_BASE } from "@/lib/session";

type FormErrors = {
    username?: string;
    email?: string;
    password?: string;
};

function validate(name: string, email: string, password: string): FormErrors {
    const errors: FormErrors = {};

    const trimmedName = name.trim();
    if (!trimmedName) {
        errors.username = "Username is required.";
    } else if (trimmedName.length < 3 || trimmedName.length > 50) {
        errors.username = "Username must be between 3 and 50 characters.";
    } else if (!/^[a-zA-Z0-9_.-]+$/.test(trimmedName)) {
        errors.username = "Username can only contain letters, numbers, underscores, hyphens, and dots.";
    }

    const emailResult = validateEmail(email);
    if (!emailResult.valid) {
        errors.email = emailResult.error;
    }

    const passwordResult = validatePassword(password, name, email);
    if (!passwordResult.valid) {
        errors.password = passwordResult.error;
    }

    return errors;
}

export default function RegisterPage() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [registerState, setRegisterState] = useState<"idle" | "loading" | "success">("idle");
    const [errors, setErrors] = useState<FormErrors>({});
    const [serverError, setServerError] = useState<string | null>(null);

    const passwordCriteria = useMemo(() => evaluatePassword(password), [password]);

    function clearFieldError(field: keyof FormErrors) {
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }
        setServerError(null);
    }

    async function handleRegister() {
        if (registerState !== "idle") return;
        setServerError(null);

        const validationErrors = validate(name, email, password);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setErrors({});
        setRegisterState("loading");

        try {
            const res = await fetch(`${API_BASE}/api/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
            });

            const text = await res.text();
            let data: { message?: string } = {};
            try {
                data = text ? JSON.parse(text) : {};
            } catch {
                data = { message: text || "Registration failed. Please try again." };
            }

            if (!res.ok) {
                setServerError(data.message || "Registration failed. Please try again.");
                setRegisterState("idle");
                return;
            }

            setRegisterState("success");
            toast.success("Account created! Please log in.");
            setTimeout(() => navigate("/login", { replace: true }), 500);
        } catch {
            setServerError("Could not reach the server. Is Spring Boot running?");
            setRegisterState("idle");
        }
    }

    return <Entry register>
        <form noValidate onSubmit={e=>{e.preventDefault(); void handleRegister();}}>
            {serverError && <p role="alert">{serverError}</p>}
            <div>
                <label htmlFor="username">Username</label>
                <div className="entry-field">
                    <input id="username" type="text" placeholder="Choose a username" autoComplete="username" value={name}
                        onChange={e=>{setName(e.target.value); clearFieldError("username");}}/>
                </div>
                {errors.username && <p role="alert">{errors.username}</p>}
            </div>
            <div>
                <label htmlFor="email">Email</label>
                <div className="entry-field">
                    <input id="email" type="email" placeholder="you@example.com" autoComplete="email" value={email}
                        onChange={e=>{setEmail(e.target.value); clearFieldError("email");}}/>
                </div>
                {errors.email && <p role="alert">{errors.email}</p>}
            </div>
            <div>
                <label htmlFor="password">Password</label>
                <div className="entry-field">
                    <input id="password" type={showPassword ? "text" : "password"} placeholder="Min. 8 chars (A-Z, a-z, 0-9, symbol)" autoComplete="new-password" value={password}
                        onChange={e=>{setPassword(e.target.value); clearFieldError("password");}}/>
                    <button type="button" aria-label={showPassword?"Hide password":"Show password"} onClick={()=>setShowPassword(!showPassword)}>
                        {showPassword?<EyeOff size={18}/>:<Eye size={18}/>}
                    </button>
                </div>
                {errors.password && <p role="alert">{errors.password}</p>}
            </div>
            <div className="text-xs leading-5 text-[#625851]">
                Use 8 or more characters with uppercase and lowercase letters, a number and a symbol.
                {password && <strong className="block">Strength · {passwordCriteria.strength}</strong>}
            </div>
            <button disabled={registerState!=="idle"}>{registerState==="idle"?"Create Account":registerState==="success"?"Account created":"Creating account…"}<ArrowRight size={17}/></button>
        </form>
    </Entry>;
}
