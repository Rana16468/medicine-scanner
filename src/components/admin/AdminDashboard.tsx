"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { App } from "antd";
import {
  Database,
  Files,
  LayoutDashboard,
  QrCode,
  UserPlus,
  Users,
} from "lucide-react";
import { deleteToken, TOKEN_NAME, tokenVarified } from "@/app/utils/LocalStore";
import { baseApi } from "@/redux/api/baseApi";
import { useAppDispatch } from "@/redux/hooks";
import { useGetAdminProfileQuery } from "@/redux/features/adminApi";
import PortalShell from "@/components/layout/PortalShell";
import RequireRole from "@/components/layout/RequireRole";
import QrScanner from "@/components/qr/QrScanner";
import Overview from "./Overview";
import CatalogAdmin from "./CatalogAdmin";
import PrescriptionAdmin from "./PrescriptionAdmin";
import UserList from "./UserList";
import CreateAdmin from "./CreateAdmin";
import UnmatchedMedicine from "./UnmatchedMedicine";
import Unmatchedtest from "./Unmatchedtest";

function Dashboard({ initialView }: { initialView: string }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { modal } = App.useApp();
  const [view, setView] = useState(initialView);
  const profile = tokenVarified(TOKEN_NAME);

  const logout = () =>
    modal.confirm({
      title: "লগ আউট করবেন?",
      okText: "লগ আউট",
      cancelText: "থাকুন",
      centered: true,
      onOk: () => {
        deleteToken();
        dispatch(baseApi.util.resetApiState());
        router.replace("/admin/login");
      },
    });

  return (
    <PortalShell
      variant="admin"
      title="অ্যাডমিন কনসোল"
      userName={profile?.role || "Administrator"}
      userSub={profile?.email || ""}
      active={view}
      onSelect={setView}
      onLogout={logout}
      items={[
        {
          key: "overview",
          icon: <LayoutDashboard size={17} />,
          label: "ওভারভিউ",
        },
        { key: "catalog", icon: <Database size={17} />, label: "ক্যাটালগ" },
        {
          key: "prescriptions",
          icon: <Files size={17} />,
          label: "প্রেসক্রিপশন",
        },
        { key: "scan", icon: <QrCode size={17} />, label: "QR স্ক্যান" },
        { key: "users", icon: <Users size={17} />, label: "ইউজার ও অ্যাডমিন" },
        { key: "create", icon: <UserPlus size={17} />, label: "নতুন অ্যাডমিন" },
        {
          key: "unmatchedmedicine",
          icon: <UserPlus size={17} />,
          label: "অমিল ওষুধ",
        },
        {
          key: "unmatchedtest",
          icon: <UserPlus size={17} />,
          label: "অমিল পরীক্ষা",
        },
      ]}>
      {view === "overview" && <Overview go={setView} />}
      {view === "catalog" && <CatalogAdmin />}
      {view === "prescriptions" && <PrescriptionAdmin />}
      {view === "scan" && <QrScanner />}
      {view === "users" && <UserList />}
      {view === "create" && <CreateAdmin />}
      {view === "unmatchedmedicine" && <UnmatchedMedicine />}
      {view === "unmatchedtest" && <Unmatchedtest />}
    </PortalShell>
  );
}

export default function AdminDashboard({
  initialView = "overview",
}: {
  initialView?: string;
}) {
  return (
    <RequireRole roles={["ADMIN"]}>
      <Dashboard initialView={initialView} />
    </RequireRole>
  );
}
