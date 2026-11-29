import type React from "react";
import {
  Award,
  BarChart3,
  Brain,
  Cpu,
  Database,
  FlaskConical,
  Flower2,
  Info,
  LayoutDashboard,
} from "lucide-react";
import type { Page } from "../types";

interface LayoutProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
  children: React.ReactNode;
}

interface NavItem {
  id: Page;
  label: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "dataset", label: "Dataset Explorer", icon: Database },
  { id: "visualization", label: "Data Visualization", icon: BarChart3 },
  { id: "training", label: "Model Training", icon: Cpu },
  { id: "evaluation", label: "Model Evaluation", icon: Award },
  { id: "prediction", label: "Flower Prediction", icon: Flower2 },
  { id: "explainability", label: "Model Explainability", icon: Brain },
  { id: "about", label: "About", icon: Info },
];

export default function Layout({ activePage, onNavigate, children }: LayoutProps) {
  return (
    <div className="flex min-h-screen w-full bg-[#0a0e1a] text-slate-100">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 border border-blue-500/30 text-blue-400">
              <FlaskConical size={20} />
            </div>
            <div>
              <h1>IRIS INTELLIGENCE LAB</h1>
              <p>Interactive ML &amp; Prediction Platform</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`nav-item w-full text-left ${isActive ? "active" : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon
                  size={18}
                  className={isActive ? "text-blue-400" : "text-slate-400"}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <footer className="mt-auto border-t border-slate-800/80 px-5 pt-4">
          <p className="text-xs text-slate-500">
            Powered by scikit-learn &amp; FastAPI
          </p>
        </footer>
      </aside>

      <main className="main-content">{children}</main>
    </div>
  );
}
