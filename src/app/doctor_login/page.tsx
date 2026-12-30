"use client";

import { useEffect, useState } from "react";
import { Alert } from "antd";
import { Stethoscope } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  GoogleLogin,
  GoogleOAuthProvider,
  type CredentialResponse,
} from "@react-oauth/google";
import { UAParser } from "ua-parser-js";
import { useDoctorLoginMutation } from "@/redux/features/authApi";
import { TOKEN_NAME, tokenRecorded, tokenVarified } from "../utils/LocalStore";
import { getApiErrorMessage } from "@/redux/api/error";
import { nextPath } from "@/components/layout/RequireRole";
import { Loader } from "@/components/ui";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

// Google credential (JWT) থেকে name, email বের করা
const decodeCredential = (credential: string) => {
  const base64 = credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(
    atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")),
    (c) => c.charCodeAt(0),
  );
  return JSON.parse(new TextDecoder().decode(bytes)) as {
    name?: string;
    email?: string;
  };
};

const getDeviceInfo = () => {
  const { browser, os, device } = new UAParser(navigator.userAgent).getResult();
  return {
    os: [os.name, os.version].filter(Boolean).join(" ") || "Unknown",
    browser: browser.name || "Unknown",
    device:
      [device.vendor, device.model].filter(Boolean).join(" ") || "Desktop",
  };
};

const DoctorLogin = () => {
  const router = useRouter();
  const [doctorLogin, { isLoading }] = useDoctorLoginMutation();
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (tokenVarified()?.role === "DOCTOR") router.replace(nextPath("/prescription"));
  }, [router]);

  const handleSuccess = async ({ credential }: CredentialResponse) => {
    setErrorMsg("");
    if (!credential) {
      setErrorMsg("Google sign-in failed. Please try again.");
      return;
    }

    try {
      const { name, email } = decodeCredential(credential);

      if (!email) {
        setErrorMsg("Your Google account does not provide an email address.");
        return;
      }

      const res = await doctorLogin({
        name: name ?? "Unknown",
        email,
        role: "DOCTOR",
        ...getDeviceInfo(),
        credential, // ব্যাকএন্ডে verify করার জন্য
      }).unwrap();

      const token = res.data?.accessToken;
      if (!res?.success || !token) {
        setErrorMsg(res?.message || "Login failed. No access token received.");
        return;
      }

      if (!tokenRecorded(token, TOKEN_NAME)) {
        setErrorMsg("The server returned an invalid access token.");
        return;
      }

      router.replace(nextPath("/prescription"));
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, "Could not sign you in. Please try again."),
      );
    }
  };

  return (
    <main className="auth">
      <section className="auth-card">
        <Stethoscope size={36} aria-hidden />
        <h1>ডাক্তার পোর্টাল</h1>
        <p>প্রেসক্রিপশন লিখতে আপনার Google অ্যাকাউন্ট দিয়ে প্রবেশ করুন।</p>
        {GOOGLE_CLIENT_ID ? (
          <div className="google" aria-busy={isLoading}>
            <GoogleLogin onSuccess={handleSuccess} onError={() => setErrorMsg("Google sign-in failed. Please try again.")}
              text="continue_with" shape="pill" width="280" />
          </div>
        ) : (
          <Alert type="warning" showIcon message="NEXT_PUBLIC_GOOGLE_CLIENT_ID সেট করা নেই।" />
        )}
        {isLoading && <Loader label="প্রবেশ করা হচ্ছে…" />}
        {errorMsg && <Alert type="error" showIcon message={errorMsg} />}
      </section>
    </main>
  );
};

export default function Page() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <DoctorLogin />
    </GoogleOAuthProvider>
  );
}
