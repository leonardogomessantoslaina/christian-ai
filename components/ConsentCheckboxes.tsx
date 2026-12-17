"use client";
import { CONSENTS, type ConsentKind } from "@/lib/auth";

export type ConsentState = Record<ConsentKind, boolean>;

export const emptyConsents = (): ConsentState => ({
  termos: false,
  privacidade: false,
  dado_sensivel_religioso: false,
  comunicacoes: false,
});

export default function ConsentCheckboxes({
  value,
  onChange,
}: {
  value: ConsentState;
  onChange: (next: ConsentState) => void;
}) {
  return (
    <fieldset className="consents">
      <legend>Consentimentos (LGPD)</legend>
      {CONSENTS.map((c) => (
        <label key={c.kind} className="consent">
          <input
            type="checkbox"
            checked={value[c.kind]}
            onChange={(e) => onChange({ ...value, [c.kind]: e.target.checked })}
          />
          <span>
            <strong>{c.title}.</strong> {c.text}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
