import React from "react";

const Checkbox: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  children: React.ReactNode;
}> = ({ checked, onChange, disabled, children }) => (
  <label
    className={`flex items-start gap-3 text-sm text-slate-200 ${disabled ? "opacity-50" : "cursor-pointer"}`}
  >
    <input
      type="checkbox"
      className="mt-1 accent-primary shrink-0"
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
    />
    <span>{children}</span>
  </label>
);

export default Checkbox;
