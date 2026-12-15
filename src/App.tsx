import { getAccessToken } from "@/lib/session";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import React from "react";

const Index = React.lazy(() => import("./pages/Index.tsx"));
const InvoicesPage = React.lazy(() => import("@/pages/Invoices"));
const RecurringInvoicesPage = React.lazy(() => import("@/pages/RecurringInvoices"));
const Clients = React.lazy(() => import("./pages/Clients.tsx"));
const ClientDetail = React.lazy(() => import("./pages/ClientDetail.tsx"));
const Projects = React.lazy(() => import("./pages/Projects.tsx"));
const Expenses = React.lazy(() => import("./pages/Expenses.tsx"));
const Reports = React.lazy(() => import("./pages/Reports.tsx"));
const Settings = React.lazy(() => import("./pages/Settings.tsx"));
const NotFound = React.lazy(() => import("./pages/NotFound.tsx"));
const Login = React.lazy(() => import("./pages/Login.tsx"));
const Register = React.lazy(() => import("./pages/Register.tsx"));
const ForgotPassword = React.lazy(() => import("./pages/ForgotPassword.tsx"));
const ResetPassword = React.lazy(() => import("./pages/ResetPassword.tsx"));
const ClientPortal = React.lazy(() => import("./pages/ClientPortal.tsx"));

const queryClient = new QueryClient();

function RequireAuth({ children }: { children: React.ReactNode }) {
    const token = getAccessToken();
    if (!token) return <Navigate to="/login" replace />;
    return <>{children}</>;
}

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <Toaster richColors position="top-right" closeButton />

                <React.Suspense fallback={<div role="status" className="grid min-h-screen place-items-center text-sm">Loading workspace…</div>}>
                <Routes>
                    {/* PUBLIC */}
                    <Route
                        path="/login"
                        element={
                            getAccessToken()
                                ? <Navigate to="/" replace />
                                : <Login />
                        }
                    />
                    <Route
                        path="/register"
                        element={
                            getAccessToken()
                                ? <Navigate to="/" replace />
                                : <Register />
                        }
                    />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    <Route path="/portal/:token" element={<ClientPortal />} />

                    {/* PROTECTED */}
                    <Route path="/" element={<RequireAuth><Index /></RequireAuth>} />
                    <Route path="/clients" element={<RequireAuth><Clients /></RequireAuth>} />
                    <Route path="/clients/:id" element={<RequireAuth><ClientDetail /></RequireAuth>} />
                    <Route path="/invoices" element={<RequireAuth><InvoicesPage /></RequireAuth>} />
                    <Route path="/recurring-invoices" element={<RequireAuth><RecurringInvoicesPage /></RequireAuth>} />
                    <Route path="/projects" element={<RequireAuth><Projects /></RequireAuth>} />
                    <Route path="/expenses" element={<RequireAuth><Expenses /></RequireAuth>} />
                    <Route path="/reports" element={<RequireAuth><Reports /></RequireAuth>} />
                    <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />

                    {/* 404 */}
                    <Route path="*" element={<NotFound />} />
                </Routes>
                </React.Suspense>
            </BrowserRouter>
        </QueryClientProvider>
    );
}