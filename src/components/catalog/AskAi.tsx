"use client";
import { App, Button, Space } from "antd";
import { ExternalLink } from "lucide-react";

const targets = [
  { label: "ChatGPT", url: "https://chatgpt.com/?q=" },
  { label: "Claude", url: "https://claude.ai/new?q=" },
];

export default function AskAi({ name, detail }: { name: string; detail?: string }) {
  const { message } = App.useApp();
  const prompt = `"${name}"${detail ? ` (${detail})` : ""} ওষুধটি সম্পর্কে সহজ বাংলায় জানাও: এটি কী কাজে ব্যবহার হয়, সাধারণ পার্শ্বপ্রতিক্রিয়া ও সতর্কতা কী, এবং কখন ডাক্তারের কাছে যেতে হবে। আমার জন্য ডোজ ঠিক করে দিও না।`;

  const open = (url: string) => {
    window.open(url + encodeURIComponent(prompt), "_blank", "noopener,noreferrer");
    // The clipboard copy is a fallback if the AI site does not pre-fill the question.
    navigator.clipboard?.writeText(prompt).then(
      () => message.info("প্রশ্নটি কপি হয়েছে। বক্স খালি থাকলে পেস্ট করুন।"),
      () => undefined,
    );
  };

  return (
    <Space size={6} wrap>
      {targets.map((t) => (
        <Button key={t.label} size="small" icon={<ExternalLink size={12} />} onClick={() => open(t.url)}>
          {t.label}-কে জিজ্ঞেস করুন
        </Button>
      ))}
    </Space>
  );
}
