import { useId } from "react";
import { IoMdClose } from "react-icons/io";

export default function ProductFormDialog({ title, theme, onClose, isSaving, children }) {
  const titleId = useId();
  const isLight = theme === "light";

  return (
    <div className={`fixed inset-0 z-[60] flex items-center justify-center ${
      isLight ? "bg-slate-200/50" : "bg-slate-800/70"
    }`}>
      <div
        role="dialog"
        aria-labelledby={titleId}
        className={`flex max-h-[85%] w-full max-w-2xl flex-col overflow-hidden rounded shadow-sm ${
          isLight ? "bg-white" : "bg-black"
        }`}
      >
        <div className="flex shrink-0 items-center justify-between gap-2 px-5 pt-3 pb-2">
          <h2 id={titleId} className="text-2xl font-bold">{title}</h2>
          <button
            type="button"
            aria-label="Close product form"
            title="Close product form"
            className="grid h-11 w-11 shrink-0 place-items-center rounded hover:bg-slate-500/15 disabled:opacity-50"
            disabled={isSaving}
            onClick={onClose}
          >
            <IoMdClose aria-hidden="true" className="text-3xl" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-5 pt-1">
          {children}
        </div>
      </div>
    </div>
  );
}
