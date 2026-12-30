"use client";
import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { Loader } from "@/components/ui";
import { AUTH_EVENT, tokenVarified } from "@/app/utils/LocalStore";

type Role = "DOCTOR" | "ADMIN";

export default function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const router = useRouter();
  const [ok, setOk] = useState(false);
  const allowed = roles.join(",");
  const login = roles.includes("DOCTOR") ? "/doctor_login" : "/admin/login";

  useEffect(() => {
    const check = () => {
      const role = tokenVarified()?.role; // মেয়াদ শেষ হলে টোকেন নিজেই মুছে যায়
      const valid = !!role && allowed.split(",").includes(role);
      setOk(valid);
      if (!valid) {
        const next = window.location.pathname + window.location.search;
        router.replace(`${login}?next=${encodeURIComponent(next)}`);
      }
    };

    check();
    const timer = window.setInterval(check, 30_000); // পেজ খোলা থাকতে মেয়াদ শেষ হলে
    window.addEventListener("storage", check); // অন্য ট্যাবে লগআউট করলে
    window.addEventListener(AUTH_EVENT, check);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", check);
      window.removeEventListener(AUTH_EVENT, check);
    };
  }, [allowed, login, router]);

  if (!ok) return <Loader full label="অ্যাক্সেস যাচাই হচ্ছে…" />;
  return <>{children}</>;
}

/** Where to go after login; only same-site paths are accepted. */
export const nextPath = (fallback: string) => {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && /^\/(?![\/\\])/.test(next) ? next : fallback;
};