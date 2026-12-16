import { supabaseConfigured } from "@/lib/supabase/client";
export default function Configuracoes(){return(<><h1>Configurações</h1>
<div className="card"><h2>Conta</h2><p>{supabaseConfigured
  ? "Supabase configurado por variáveis de ambiente. O login real (e-mail, telefone, Google, Apple, Microsoft) é a Fase 1."
  : "Supabase ainda não configurado (.env.local vazio). Nesta Fase 0 o app funciona só com o leitor público, sem login."}</p></div>
<div className="card"><h2>Aparência</h2><p>O tema segue o claro/escuro do aparelho. Temas de cor de fundo, fonte e tamanho da leitura entram com o perfil, na Fase 1.</p></div>
</>);}
