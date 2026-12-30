"use client";
import type { ReactNode } from "react";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { App, ConfigProvider } from "antd";

export const appTheme = {
  token: {
    colorPrimary: "#0F766E",
    colorInfo: "#0F766E",
    colorText: "#12211F",
    colorTextSecondary: "#5A6E6A",
    colorBorderSecondary: "#E1EAE8",
    borderRadius: 10,
    controlHeight: 38,
    fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
    fontSize: 14,
  },
  components: {
    Button: { fontWeight: 600, primaryShadow: "none" },
    Table: { headerBg: "#F1F6F5", headerSplitColor: "transparent" },
  },
};

export default function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <AntdRegistry>
      <ConfigProvider theme={appTheme}>
        <App>{children}</App>
      </ConfigProvider>
    </AntdRegistry>
  );
}
