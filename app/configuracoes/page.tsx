"use client";
import Link from "next/link";
import Logo from "@/components/Logo";
import TranslationPicker from "@/components/TranslationPicker";
import { useAppState, update, DEFAULT_SETTINGS, type Settings } from "@/lib/store";
import { THEMES, LOGO_VARIANTS } from "@/lib/themes";

export default function Configuracoes() {
  const state = useAppState();
  const s = state.settings;
  const set = (patch: Partial<Settings>) =>
    update(x => ({ ...x, settings: { ...x.settings, ...patch } }));
  return (<>
    <h1>Configurações</h1>
    <div className="card">
      <h2>Logo</h2>
      <div className="row">
        <Logo size={72} />
        {LOGO_VARIANTS.map(v => (
          <button key={v.id} type="button" className={"chip" + (s.logoVariant === v.id ? " selected" : "")}
            onClick={() => set({ logoVariant: v.id })}>{v.name}</button>
        ))}
      </div>
    </div>
    <div className="card">
      <h2>Cor de fundo (11 temas)</h2>
      <div className="chips">
        {THEMES.map(t => (
          <button key={t.id} type="button" className={"chip" + (s.theme === t.id && !s.customBg ? " selected" : "")}
            style={{ background: t.bg, color: t.text, borderColor: t.border }}
            onClick={() => set({ theme: t.id, customBg: undefined })}>{t.name}</button>
        ))}
      </div>
      <div className="row">
        <label>Fundo personalizado
          <input type="color" value={s.customBg || "#f7f1de"} onChange={e => set({ customBg: e.target.value })} /></label>
        <label>Cor de destaque
          <input type="color" value={s.customAccent || "#1d2a4a"} onChange={e => set({ customAccent: e.target.value })} /></label>
        <button type="button" onClick={() => set({ customBg: undefined, customAccent: undefined })}>Limpar cores</button>
      </div>
    </div>
    <div className="card">
      <h2>Leitura</h2>
      <TranslationPicker label="Tradução padrão" value={s.defaultTranslation}
        onChange={code => set({ defaultTranslation: code })} />
      <div className="row">
        <label>Fonte
          <select value={s.font} onChange={e => set({ font: e.target.value })}>
            <option value="serif">Serifada (clássica)</option>
            <option value="sans">Sem serifa (moderna)</option>
            <option value="mono">Monoespaçada</option>
          </select></label>
        <label>Tamanho: {s.fontSize}px
          <input type="range" min={14} max={26} value={s.fontSize}
            onChange={e => set({ fontSize: parseInt(e.target.value, 10) })} /></label>
        <label>Espaçamento: {s.lineHeight}
          <input type="range" min={1.3} max={2.2} step={0.05} value={s.lineHeight}
            onChange={e => set({ lineHeight: parseFloat(e.target.value) })} /></label>
      </div>
      <p className="verse">“Lâmpada para os meus pés é a tua palavra, e luz para o meu caminho.” — Salmos 119:105</p>
      <button type="button" onClick={() => set({ ...DEFAULT_SETTINGS })}>Restaurar padrões</button>
    </div>
    <div className="card">
      <h2>Conta</h2>
      <p>Login real (e-mail e Google), perfil, consentimentos LGPD e exclusão de conta em{" "}
        <Link href="/conta">Minha conta</Link>. Sem login, tudo fica salvo neste aparelho e
        migra para a conta no primeiro acesso. Telefone (SMS), Apple e Microsoft em breve.</p>
    </div>
  </>);
}
