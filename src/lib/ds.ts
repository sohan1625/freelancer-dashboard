// ─── FreelancerOS Design System v2 ─────────────────────────────
// Aesthetic: Premium & bold — dark-first, Vercel-inspired
// Font: Geist (loaded via index.html or main.tsx)

export const ds = {
    font: {
        "2xs": "text-[10px]",
        xs:    "text-[11px]",
        sm:    "text-[12px]",
        base:  "text-[13px]",
        md:    "text-[14px]",
        lg:    "text-[16px]",
        xl:    "text-[20px]",
        "2xl": "text-[24px]",
        "3xl": "text-[32px]",
    },
    weight: {
        normal:   "font-normal",
        medium:   "font-medium",
        semibold: "font-semibold",
        bold:     "font-bold",
    },
    radius: {
        sm:  "rounded-[6px]",
        md:  "rounded-[8px]",
        lg:  "rounded-[12px]",
        xl:  "rounded-[16px]",
        full:"rounded-full",
    },
    color: {
        green:       "#5DCAA5",
        greenDim:    "rgba(93,202,165,0.12)",
        greenBorder: "rgba(93,202,165,0.2)",
        blue:        "#378ADD",
        blueDim:     "rgba(55,138,221,0.12)",
        red:         "#F05252",
        redDim:      "rgba(240,82,82,0.12)",
        orange:      "#F59E0B",
        orangeDim:   "rgba(245,158,11,0.12)",
    },
    dark: {
        bg:           "#101012",
        bgElevated:   "#151418",
        sidebar:      "#131317",
        card:         "#1a1a1f",
        cardHover:    "#222228",
        border:       "rgba(255,255,255,0.06)",
        borderStrong: "rgba(255,255,255,0.14)",
        text: {
            primary:   "#ffffff",
            secondary: "#e4e4e7",
            muted:     "#a1a1aa",
            dim:       "#71717a",
        },
    },
    light: {
        bg:           "#fafafa",
        bgElevated:   "#ffffff",
        sidebar:      "#ffffff",
        card:         "#ffffff",
        cardHover:    "#f9f9f9",
        border:       "rgba(0,0,0,0.08)",
        borderStrong: "rgba(0,0,0,0.15)",
        text: {
            primary:   "#09090b",
            secondary: "#52525b",
            muted:     "#71717a",
            dim:       "#a1a1aa",
        },
    },
} as const;

export function tk(dark: boolean) {
    const t = dark ? ds.dark : ds.light;
    return {
        t,
        card: "surface",
        cardHover: "surface-hover",
        primary: "text-[var(--ink)]",
        secondary: "text-[var(--ink)]",
        muted: "text-[var(--sub)]",
        dim: "text-[var(--sub)]",
        divider: "border-[var(--line)]",

        // Chart
        barEmpty:   dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
        donutTrack: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.07)",
        donutText:  dark ? "#a1a1aa" : "#52525b",

        input: "workspace-field px-3 py-2 text-[13px]",
        btnPrimary: "workspace-primary",
        btnGhost: dark
            ? "bg-transparent border border-[rgba(255,255,255,0.12)] text-[#b2b2bc] hover:bg-[#222228] hover:text-white hover:border-[rgba(255,255,255,0.18)]"
            : "bg-transparent border border-[rgba(0,0,0,0.1)] text-[#52525b] hover:bg-[#f4f4f5] hover:text-[#09090b]",
        btnDanger: "bg-[rgba(240,82,82,0.1)] border border-[rgba(240,82,82,0.2)] text-[#F05252] hover:bg-[rgba(240,82,82,0.15)]",
    };
}

// Status pill helper
export function pill(status: "paid" | "pending" | "overdue" | "draft", dark: boolean) {
    const map = {
        paid:    { bg: dark ? "rgba(93,202,165,0.1)"  : "#ecfdf5", text: dark ? "#5DCAA5" : "#059669", border: dark ? "rgba(93,202,165,0.2)"  : "rgba(5,150,105,0.2)"  },
        pending: { bg: dark ? "rgba(245,158,11,0.1)"  : "#fffbeb", text: dark ? "#F59E0B" : "#d97706", border: dark ? "rgba(245,158,11,0.2)"  : "rgba(217,119,6,0.2)"  },
        overdue: { bg: dark ? "rgba(240,82,82,0.1)"   : "#fef2f2", text: dark ? "#F05252" : "#dc2626", border: dark ? "rgba(240,82,82,0.2)"   : "rgba(220,38,38,0.2)"  },
        draft:   { bg: dark ? "rgba(255,255,255,0.05)" : "#f4f4f5", text: dark ? "#71717a" : "#71717a", border: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"    },
    };
    return map[status];
}
