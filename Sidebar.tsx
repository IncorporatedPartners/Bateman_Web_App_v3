import React from "react";

export const Sidebar: React.FC = () => {
  return (
    <aside className="hidden lg:flex flex-col w-64 border-r border-slate-200 bg-white fixed inset-y-0">
      <div className="p-6 border-b border-slate-200 flex items-center gap-3">
        <div className="h-8 w-8 rounded-full border border-slate-900 flex items-center justify-center text-xs font-semibold tracking-[0.2em]">
          B
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.18em]">
            Bateman
          </div>
          <div className="text-[11px] text-slate-500">Automation</div>
        </div>
      </div>
    </aside>
  );
};
