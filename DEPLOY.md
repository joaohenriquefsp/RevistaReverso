# Deploy — Revista Reverso

## Onde está hospedado
- **Vercel**, na conta/time da dona da revista (não na conta pessoal do desenvolvedor).
- **Repositório**: [github.com/joaohenriquefsp/RevistaReverso](https://github.com/joaohenriquefsp/RevistaReverso) (conta pessoal do desenvolvedor — GitHub e Vercel são contas diferentes de propósito, ver `ARQUITETURA.md`/histórico do projeto).
- **URL de produção**: https://reverso-tau.vercel.app
- **Projeto na Vercel**: `reverso` (time `reverso1`)

## Por que é por CLI, não por GitHub
O plano gratuito (Hobby) da Vercel não permite adicionar outro membro num time — só o dono da conta consegue importar/deployar direto pelo GitHub dele. Pra manter o repositório na conta pessoal do dev e o hosting na conta da dona da revista, sem precisar dela ter GitHub nem pagar o plano Pro ($20/mês), o deploy é feito **manualmente via CLI**, autenticado com um token da conta dela.

**Consequência importante**: **não tem deploy automático a cada `git push`**. Depois de subir uma feature nova pro GitHub, alguém precisa rodar o deploy manualmente (ver abaixo).

## Pré-requisitos
- Node.js e npm instalados (o projeto já usa isso pra desenvolver).
- Um **token de acesso** da conta Vercel da dona da revista:
  1. Login em [vercel.com](https://vercel.com) (conta dela).
  2. Avatar → **Settings** → **Tokens** → **Create Token**.
  3. Copiar o token (só aparece uma vez).

⚠️ **Nunca cole esse token num chat/IA, num commit, ou em qualquer lugar que fique registrado.** Se ele for exposto acidentalmente, revogue (delete) e crie um novo na mesma tela — isso não afeta o login normal da conta, só invalida aquele código específico.

## Passo a passo pra lançar uma feature nova

1. **Terminar e validar a feature localmente primeiro**:
   ```
   cd app
   npm run lint
   npm run build
   npm run dev   # testar manualmente no navegador
   ```

2. **Commitar e enviar pro GitHub** (histórico do código — sempre fazer isso, mesmo sem deploy automático):
   ```
   git add <arquivos>
   git commit -m "descrição da mudança"
   git push
   ```

3. **Deployar de verdade** — abra um terminal (PowerShell), entre na pasta `app/` e rode:
   ```powershell
   cd "C:\Users\jhfsp\Trabalho Revista Xurin\app"
   $env:VERCEL_TOKEN="COLE_O_TOKEN_AQUI"
   npx vercel --prod
   ```
   Isso builda e sobe a versão atual da pasta `app/` direto pra produção, sem passar pelo GitHub. Como o projeto já foi criado e linkado (existe uma pasta `.vercel/` dentro de `app/`, ignorada pelo git), essa segunda vez em diante não pede mais as perguntas de setup — só builda e sobe.

4. **Conferir**: abrir https://reverso-tau.vercel.app e testar o fluxo (Home, Leitor, atravessar o portal nos dois temas, zoom) antes de considerar a feature "no ar".

## Se algo der errado no deploy
- `npx vercel --prod` mostra o log do build no terminal — os mesmos erros que apareceriam em `npm run build` local.
- Pra ver deploys anteriores (e reverter, se precisar), a dona da revista pode acessar https://vercel.com/reverso1/reverso e usar "Promote to Production" numa versão anterior da lista de deployments.
- Se o token expirar/for revogado, gerar um novo (ver "Pré-requisitos") — não precisa reconfigurar mais nada, só usar o token novo no `$env:VERCEL_TOKEN`.

## Rotas do site (SPA)
O app usa `react-router-dom` com rotas client-side (`/`, `/edicao/atual`, `/leitor/adulto`, `/leitor/infantil`, `/login`, `/conta`, `/assinar`). O arquivo `app/vercel.json` tem uma regra de rewrite (`/(.*)` → `/index.html`) pra essas rotas funcionarem certo mesmo acessando a URL direto (não só navegando a partir da Home) — não remover esse arquivo.
