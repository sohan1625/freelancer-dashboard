import { API_BASE, getAccessToken, refresh } from "./session";
import { toast } from "sonner";

export async function downloadInvoicePdf(invoiceId: number) {
    try {
        const download = () => fetch(API_BASE + "/api/clients/invoices/" + invoiceId + "/pdf", {
            headers: { Authorization: "Bearer " + getAccessToken() },
        });
        let res = await download();
        if (res.status === 401 || res.status === 403) {
            await refresh();
            res = await download();
        }
        if (!res.ok) throw new Error("Failed to generate PDF.");
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `invoice-${invoiceId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
        toast.success(`Invoice #${invoiceId} downloaded.`);
    } catch {
        toast.error("Failed to download PDF.");
    }
}
