"use client";

import { Eye, EyeOff } from "lucide-react";
import { useMemo, useState } from "react";

type PasswordFieldProps = {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  showStrength?: boolean;
  required?: boolean;
};

function scorePassword(password: string): number {
  let score = 0;
  if (password.length >= 10) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

const STRENGTH_LABELS = ["Muy débil", "Débil", "Aceptable", "Buena", "Fuerte"] as const;

export function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  autoComplete = "current-password",
  showStrength = false,
  required = true,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const score = useMemo(() => scorePassword(value), [value]);

  const barClass =
    score <= 1 ? "on-weak" : score === 2 ? "on-fair" : score === 3 ? "on-good" : "on-strong";

  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-password-wrap">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          required={required}
        />
        <button
          type="button"
          className="auth-password-toggle"
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {showStrength && value ? (
        <div className="password-meter" aria-live="polite">
          <div className="password-meter-bars">
            {[0, 1, 2, 3].map((index) => (
              <span
                key={index}
                className={score > index ? barClass : undefined}
              />
            ))}
          </div>
          <span className="password-meter-label">
            Fortaleza: {STRENGTH_LABELS[score]}
          </span>
        </div>
      ) : null}
    </div>
  );
}
