import Link from "next/link";
import { supabaseConfigured } from "@/lib/supabase/client";
export default function Configuracoes(){return(<><h1>Configurações</h1>
<div className="card"><h2>Conta</h2>{supabaseConfigured
  ? <p>Login real ativo (Fase 1): e-mail e senha ou Google. Perfil, consentimentos LGPD e exclusão de conta ficam em <Link href="/conta">Minha conta</Link>. Telefone (SMS), Apple e Microsoft chegam em fases seguintes.</p>
  : <p>Supabase ainda não configurado (.env.local vazio). Sem isso o app funciona só com o leitor público, sem login.</p>}</div>
<div className="card"><h2>Aparência e leitura</h2><p>Tema (aparelho, claro ou escuro) e tradução preferida são salvos no seu perfil em <Link href="/conta">Minha conta</Link> e aplicados ao entrar. Fonte e tamanho da leitura entram numa fase seguinte.</p></div>
</>);}
