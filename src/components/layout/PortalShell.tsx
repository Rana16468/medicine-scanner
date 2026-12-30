"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Button, Drawer, Menu, ConfigProvider, type MenuProps } from "antd";
import { LogOut, Menu as MenuIcon, ShieldPlus } from "lucide-react";

interface Props {
  variant: "doctor" | "admin";
  title: string;
  userName: string;
  userSub: string;
  items: NonNullable<MenuProps["items"]>;
  active: string;
  onSelect: (key: string) => void;
  onLogout: () => void;
  children: ReactNode;
  mobileTabs?: { key: string; icon: ReactNode; label: string }[];
}

export default function PortalShell({ variant, title, userName, userSub, items, active, onSelect, onLogout, children, mobileTabs }: Props) {
  const [open, setOpen] = useState(false);
  const gold = variant === "admin";

  const side = (
    <ConfigProvider
      theme={{
        components: {
          Menu: {
            darkItemBg: "transparent",
            darkItemSelectedBg: gold ? "#C9973B" : "#14897B",
            darkItemSelectedColor: gold ? "#191309" : "#fff",
            itemHeight: 46,
          },
        },
      }}>
      <div className="side">
        <Link href="/" className="side-brand"><ShieldPlus size={22} /> RogeAchi</Link>
        <span className="side-title">{title}</span>
        <Menu theme="dark" mode="inline" items={items} selectedKeys={[active]}
          onClick={({ key }) => { onSelect(key); setOpen(false); }} />
        <div className="side-user">
          <div><strong>{userName}</strong><small>{userSub}</small></div>
          <Button ghost icon={<LogOut size={15} />} onClick={onLogout}>লগ আউট</Button>
        </div>
      </div>
    </ConfigProvider>
  );

  return (
    <div className={`portal portal-${variant}`}>
      <aside className="portal-aside">{side}</aside>
      <div className="portal-mobile">
        {!mobileTabs && <Button type="text" aria-label="মেনু খুলুন" icon={<MenuIcon size={20} />} onClick={() => setOpen(true)} />}
        <strong>{title}</strong>
        {mobileTabs && <Button type="text" className="mobile-logout" aria-label="লগ আউট" icon={<LogOut size={19} />} onClick={onLogout} />}
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} placement="left" width={270}
        closable={false} rootClassName={`portal-${variant}`} styles={{ body: { padding: 0 } }}>
        {side}
      </Drawer>
      <main className={mobileTabs ? "portal-main has-tabs" : "portal-main"}>{children}</main>
      {mobileTabs && (
        <nav className="tabbar">
          {mobileTabs.map((t) => (
            <button key={t.key} type="button" aria-current={active === t.key ? "page" : undefined}
              onClick={() => { onSelect(t.key); window.scrollTo(0, 0); }}>
              {t.icon}<span>{t.label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
