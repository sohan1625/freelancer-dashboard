import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { downloadInvoicePdf } from "@/lib/invoicePdf";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Link, useSearchParams } from "react-router-dom";
import { useGmailSender } from "@/lib/gmail";
import { useTheme } from "@/hooks/useTheme";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MoreHorizontal, CheckCircle, Download, Trash2, Plus, Search } from "lucide-react";
import { toast } from "sonner";

import { InvoiceTabs } from "@/components/InvoiceTabs";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { ds, tk, pill } from "@/lib/ds";
import { apiDelete, apiGet, apiPatch, apiPost, ApiError } from "@/lib/api";
import { getClients, type Client as ApiClient } from "@/lib/clients";

type InvoiceStatus = "paid" | "pending" | "overdue" | "draft";

interface Invoice {
  id: string;
  number: string;
  client: string;
  clientInitials: string;
  amount: number;
  issued: string;
  due: string;
  status: InvoiceStatus;
}

interface NewInvoiceForm {
  clientId: string;
  amount: string;
  issueDate: string;
  dueDate: string;
  description: string;
}

type ApiInvoice = {
  id: number;
  amount: number;
  status: string;
  issueDate?: string;
  dueDate?: string;
  clientId?: number;
  clientName?: string;
};

const INITIAL_INVOICES: Invoice[] = [];

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

function StatusBadge({ status }: { status: InvoiceStatus }) {
  const dark = useTheme().theme === "dark";
  const p = pill(status, dark);
  return (
    <span
      className="px-2.5 py-0.5 rounded-full text-[11px] font-medium border"
      style={{ backgroundColor: p.bg, color: p.text, borderColor: p.border }}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function initialsFromName(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export default function InvoicesPage() {
  const sender = useGmailSender();
  const ui = tk(useTheme().theme === "dark");
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [clients, setClients] = useState<ApiClient[]>([]);
  const [filter, setFilter] = useState<"all" | InvoiceStatus>("all");
  const [search, setSearch] = useState("");
  const [params, setParams] = useSearchParams();
  const showCreate = params.get("new") === "1";
  function setShowCreate(open: boolean) {
    const next = new URLSearchParams(params);
    if (open) next.set("new", "1");
    else next.delete("new");
    setParams(next, {replace: true});
  }
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<NewInvoiceForm>({
    clientId: "",
    amount: "",
    issueDate: "",
    dueDate: "",
    description: "",
  });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const clientData = await getClients();
        setClients(clientData);

        const allInvoices = await apiGet<ApiInvoice[]>("/api/clients/invoices");
        const mappedInvoices: Invoice[] = allInvoices.map((inv) => {
          const clientName = inv.clientName || clientData.find((c) => c.id === inv.clientId)?.name || "Client";
          return {
            id: String(inv.id),
            number: `INV-${String(inv.id).padStart(3, "0")}`,
            client: clientName,
            clientInitials: initialsFromName(clientName),
            amount: Number(inv.amount),
            issued: inv.issueDate ?? "",
            due: inv.dueDate ?? "",
            status: String(inv.status || "PENDING").toLowerCase() as InvoiceStatus,
          };
        });

        mappedInvoices.sort((a, b) => Number(b.id) - Number(a.id));
        setInvoices(mappedInvoices);
      } catch (err) {
        toast.error(err instanceof ApiError ? err.message : "Failed to load invoices.");
      } finally {
        setLoading(false);
      }
    }

    void loadData();
  }, []);

  const handleMarkAsPaid = async (id: string) => {
    try {
      await apiPatch(`/api/clients/invoices/${id}/paid`);
      setInvoices((prev) => prev.map((inv) => (inv.id === id ? { ...inv, status: "paid" } : inv)));
      toast.success("Invoice updated to Paid");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to update invoice.");

    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiDelete(`/api/clients/invoices/${id}`);
      setInvoices((prev) => prev.filter((inv) => inv.id !== id));
      toast.success("Invoice deleted");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to delete invoice.");

    }
  };

  const handleCreateInvoice = async () => {
    if (!form.clientId) {
      toast.error("Select a client.");
      return;
    }
    if (!form.amount || Number(form.amount) <= 0) {
      toast.error("Enter a valid amount.");
      return;
    }
    if (!form.issueDate || !form.dueDate) {
      toast.error("Issue and due date are required.");
      return;
    }

    if (form.dueDate < form.issueDate) {
      toast.error("The due date must be on or after the issue date.");
      return;
    }
    setCreating(true);
    try {
      const created = await apiPost<{ id: number; amount: number; status: string; issueDate: string; dueDate: string }>(
        `/api/clients/${form.clientId}/invoices`,
        {
          amount: Number(form.amount),
          issueDate: form.issueDate,
          dueDate: form.dueDate,
          description: form.description.trim() || undefined,
          status: "PENDING",
        }
      );

      const client = clients.find((c) => String(c.id) === form.clientId);
      const nextInvoice: Invoice = {
        id: String(created.id),
        number: `INV-${String(created.id).padStart(3, "0")}`,
        client: client?.name ?? "Client",
        clientInitials: initialsFromName(client?.name ?? "Client"),
        amount: Number(created.amount),
        issued: created.issueDate,
        due: created.dueDate,
        status: String(created.status).toLowerCase() as InvoiceStatus,
      };

      setInvoices((prev) => [nextInvoice, ...prev]);
      setShowCreate(false);
      setForm({ clientId: "", amount: "", issueDate: "", dueDate: "", description: "" });
      toast.success("Invoice created.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to create invoice.");
    } finally {
      setCreating(false);
    }
  };

  const filtered = invoices.filter((inv) => {
    const matchStatus = filter === "all" || inv.status === filter;
    const q = search.toLowerCase();
    return matchStatus && (!q || inv.client.toLowerCase().includes(q) || inv.number.toLowerCase().includes(q));
  });

  return (
    <DashboardLayout title="Invoices" subtitle="Track payments for one-time and recurring invoices" headerActions={
        <button onClick={()=>setShowCreate(true)}><Plus size={16}/> New Invoice</button>
    }>
      <InvoiceTabs />
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="fos-form w-[94vw] max-h-[92dvh] overflow-auto rounded-xl" aria-describedby={undefined}>
            <DialogTitle>Create Invoice</DialogTitle>

            {!loading && !clients.length && <Link className="fos-link" to="/clients?new=1">Add your first client to get started →</Link>}
            <div className="space-y-3">
              <label>Client<select
                value={form.clientId}
                onChange={(e) => setForm((prev) => ({ ...prev, clientId: e.target.value }))}
                className={ui.input + " w-full min-w-0"}
              >
                <option value="">Select client</option>
                {clients.map((c) => (
                  <option key={c.id} value={String(c.id)}>{c.name}</option>
                ))}
              </select></label>

              <label>Amount (₹)<input
                type="number"
                placeholder="Amount"
                value={form.amount}
                onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                className={ui.input + " w-full min-w-0"}
              /></label>

              <div className="grid sm:grid-cols-2 gap-3">
                <label>Issue date<input
                  type="date"
                  value={form.issueDate}
                  onChange={(e) => setForm((prev) => ({ ...prev, issueDate: e.target.value }))}
                  className={ui.input + " w-full min-w-0"}
                /></label>
                <label>Due date<input
                  type="date"
                  min={form.issueDate} value={form.dueDate}
                  onChange={(e) => setForm((prev) => ({ ...prev, dueDate: e.target.value }))}
                  className={ui.input + " w-full min-w-0"}
                /></label>
              </div>

              <label>Description<input
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                className={ui.input + " w-full min-w-0"}
              /></label>
            </div>

            <p className="fos-sub">{sender === undefined ? "Checking email connection…" :
              !sender ? <>Save without sending. <Link className="fos-link" to="/settings?tab=email">Connect Gmail</Link> to email invoices.</> :
              form.clientId && !clients.find(c=>String(c.id)===form.clientId)?.email?.trim() ?
              "No client email. This invoice will only be saved." : "A PDF will be emailed from " + sender + "."}</p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
              <Button onClick={() => void handleCreateInvoice()} disabled={creating || !clients.length || sender === undefined} className="fos-cta">
                {creating ? "Creating..." : sender && clients.find(c=>String(c.id)===form.clientId)?.email?.trim() ? "Create and send" : "Create invoice"}
              </Button>
            </div>
        </DialogContent>
      </Dialog>

      <div className={`${ui.card} overflow-visible`}>
        <div className="fos-filter p-4">
          <div className="flex gap-2">
            {["all", "paid", "pending", "overdue"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f as InvoiceStatus | "all")}
                className={`px-3 py-1 text-xs rounded-md transition-colors ${filter === f ? "bg-[#222] text-white" : ui.muted + " hover:text-foreground"}`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              placeholder="Search invoices..."
              className={ui.input + " pl-9 w-64"}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <table className="fos-table w-full text-left border-collapse">
          <thead>
            <tr className={`text-[11px] uppercase tracking-wider ${ui.muted} border-b ${ui.divider}`}>
              <th className="p-4 font-medium">Invoice</th>
              <th className="p-4 font-medium">Client</th>
              <th className="p-4 font-medium text-right">Amount</th>
              <th className="p-4 font-medium text-center">Status</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="p-4 text-sm text-gray-400" colSpan={5}>Loading invoices...</td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td className="p-4 text-sm text-gray-400" colSpan={5}>No invoices found.</td>
              </tr>
            ) : (
              <AnimatePresence>
                {filtered.map((inv) => (
                <motion.tr
                  key={inv.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={`border-b ${ui.divider} last:border-0 hover:bg-[rgba(255,255,255,0.02)] relative`}
                >
                  <td data-label="Invoice" className="p-4 font-mono text-xs text-white">{inv.number}</td>
                  <td data-label="Client" className="p-4 text-sm text-gray-300">{inv.client}</td>
                  <td data-label="Amount" className="p-4 text-sm font-semibold text-right text-white">{fmt(inv.amount)}</td>
                  <td data-label="Status" className="p-4 text-center"><StatusBadge status={inv.status} /></td>
                  <td data-label="Actions" className="p-4 text-right relative">
                    <DropdownMenu>
                      <DropdownMenuTrigger aria-label={"Actions for "+inv.number} className="inline-grid place-items-center h-9 w-9 rounded-lg hover:bg-muted">
                        <MoreHorizontal size={18}/>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {inv.status!=="paid" && <DropdownMenuItem onSelect={()=>void handleMarkAsPaid(inv.id)}>
                          <CheckCircle size={16} className="mr-2"/> Mark as paid
                        </DropdownMenuItem>}
                        <DropdownMenuItem onSelect={()=>void downloadInvoicePdf(Number(inv.id))}>
                          <Download size={16} className="mr-2"/> Download PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-500" onSelect={()=>{
                          if(window.confirm("Permanently delete "+inv.number+"?")) void handleDelete(inv.id);
                        }}><Trash2 size={16} className="mr-2"/> Delete invoice</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
