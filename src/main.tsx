import { createRoot } from "react-dom/client";
import { ConfigProvider, App, theme as antdTheme } from "antd";
import ptBR from "antd/locale/pt_BR";
import Dashboard from "./pages/dashboard";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <ConfigProvider
    locale={ptBR}
    theme={{
      algorithm: [antdTheme.darkAlgorithm],
      token: {
        colorBgLayout: "#0b1220",
        colorBgContainer: "#111827",
        colorText: "#e5e7eb",
        colorBorderSecondary: "#1f2937",
        colorFillSecondary: "#0f172a",
        borderRadius: 12,
        boxShadow: "0 6px 16px rgba(0,0,0,.35)",
      },
    }}
  >
    <App>
      <Dashboard />
    </App>
  </ConfigProvider>
);
