import { useSyncExternalStore } from "react";

function current() {
    return localStorage.getItem("theme") === "light" ? "light" : "dark";
}
function apply() {
    document.documentElement.classList.toggle("dark", current() === "dark");
    document.documentElement.dataset.theme = current();
}
apply();
function subscribe(notify: () => void) {
    const update = () => { apply(); notify(); };
    window.addEventListener("storage", update);
    window.addEventListener("themechange", update);
    return () => {
        window.removeEventListener("storage", update);
        window.removeEventListener("themechange", update);
    };
}
export function useTheme() {
    const theme = useSyncExternalStore(subscribe, current);
    function toggle() {
        localStorage.setItem("theme", theme === "dark" ? "light" : "dark");
        window.dispatchEvent(new Event("themechange"));
    }
    return { theme, toggle };
}
