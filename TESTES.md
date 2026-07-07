# Testes e Validação — Revista Reverso

Roteiro manual pra validar o estado atual do site (pós-Fase 8 + refinação). Marque os itens conforme for testando.

## Como rodar
```
cd app
npm install      # só na primeira vez
npm run dev
```
Abre em `http://localhost:5173` (ou a próxima porta livre, o terminal avisa qual).

**Atenção**: não rode `npm run dev` duas vezes ao mesmo tempo pra essa pasta — os dois processos brigam pelo cache do Vite e corrompem o que é servido (tela em branco). Se isso acontecer: pare todos os processos, apague `app/node_modules/.vite`, rode de novo.

Comandos de verificação técnica (sem abrir navegador):
```
npm run lint
npm run build
```
Ambos devem terminar sem erro.

---

## 1. Home (`/`)
- [ ] A tela abre dividida: lado escuro (Adulto) e lado claro/creme (Infantil), com a **capa real** de cada lado (imagem da página 1).
- [ ] No celular/janela estreita, a divisão vira em cima/embaixo em vez de lado a lado.
- [ ] Passar o mouse em cima de um lado expande ele levemente.
- [ ] **Lado adulto**: um campo de estrelas em 3D aparece no fundo; ao mover o mouse *sobre esse lado*, as estrelas aceleram (efeito "velocidade de dobra") e a câmera acompanha o cursor. Ao tirar o mouse, volta a andar devagar.
- [ ] **Lado infantil**: ilustrações do cliente (sol+planeta, crianças com telescópio) aparecem no fundo e reagem sutilmente ao hover do card.
- [ ] Clicar no lado adulto leva para `/leitor/adulto`; clicar no infantil leva para `/leitor/infantil`.
- [ ] Link "Entrar" (ou "Minha conta", se já logado) aparece fixo no canto superior direito, legível em cima dos dois fundos.
- [ ] Navegar só com Tab (teclado) até um dos lados e apertar Enter também funciona.

## 2. Leitor — navegação (`/leitor/adulto` e `/leitor/infantil`)
- [ ] A primeira tela mostra só a página 1 (capa), sozinha.
- [ ] Avançar mostra páginas em dupla, lado a lado, com uma sombra sutil simulando a lombada entre elas — conteúdo real da revista (não placeholder).
- [ ] Setas na tela (‹ ›) avançam/retrocedem; ficam desabilitadas nas pontas.
- [ ] Teclado (← →) e swipe (celular/DevTools) também navegam.
- [ ] O indicador de bolinhas embaixo bate com o número de "aberturas" da revista.
- [ ] Link "← Voltar" e "Entrar"/"Minha conta" aparecem nos cantos superiores.
- [ ] **Lado adulto**: o mesmo campo de estrelas 3D da Home aparece atrás das páginas, mas sempre devagar (não deve acelerar ao mover o mouse aqui — só na Home).
- [ ] **Lado infantil**: fundo simples (blobs coloridos), sem as ilustrações da Home — isso é esperado, não bug.

## 3. Zoom / leitura ampliada (PhotoSwipe)
- [ ] Clicar em qualquer página abre um visualizador em tela cheia, fundo 100% opaco (sem transparência).
- [ ] **A abertura deve ser praticamente instantânea** — se demorar vários segundos ou travar a aba, é regressão de um bug já corrigido (composição de imagem pesada demais).
- [ ] Se clicou numa página que faz parte de uma dupla, as duas páginas aparecem juntas como uma imagem só.
- [ ] Dentro do zoom, dá pra ampliar (scroll do mouse ou pinça no celular) e arrastar pra navegar pela imagem.
- [ ] Setas de próxima/anterior (nativas do PhotoSwipe) navegam entre as páginas sem fechar o zoom.
- [ ] Fechar o zoom (X ou Esc) volta pro Leitor normal, na mesma página de antes.

## 4. Paywall (sem estar logado/assinante)
- [ ] Nas primeiras páginas (até a 4), o conteúdo aparece normalmente.
- [ ] Ao avançar além da página 4, aparece um card "Conteúdo exclusivo para assinantes" com botão pra assinar, no lugar da página.
- [ ] A página 4 em si (não a 5) ainda deve aparecer normalmente — só a partir da 5 é que bloqueia.
- [ ] Isso acontece nos dois temas.
- [ ] Enquanto bloqueado, o portal do wormhole (item 5) **não aparece** mesmo na última página — só o card de assinatura.
- [ ] A galeria de zoom (item 3), quando bloqueado, não deve ter páginas bloqueadas acessíveis via as setas de navegação do PhotoSwipe.

## 5. Wormhole / Portal (precisa estar assinante — ver item 6)
- [ ] Navegue até a última página de um tema: aparece o **spread real** do meio da revista (as duas artes do buraco negro, adulto e infantil, lado a lado) como se fossem uma imagem só.
- [ ] Passar o mouse por cima faz as duas páginas girarem juntas (não cada uma separada).
- [ ] Clicar dispara a travessia: o mesmo spread gira (~1,5 volta, termina de cabeça pra baixo) e desliza pra **direita** até sair da tela, enquanto o fundo muda de cor.
- [ ] A travessia funciona nos dois sentidos (adulto → infantil e infantil → adulto) — em ambos os casos sai pela direita.
- [ ] Ao terminar, você cai no **meio** do outro tema (não na capa dele).
- [ ] A animação deve tocar completa mesmo com "reduzir movimento" ativado no sistema operacional (essa preferência foi removida do site de propósito — testar não é sinal de bug).

## 6. Auth mock (login, assinatura, conta)
- [ ] Ir em `/login`, tentar um e-mail/senha errado → mensagem de erro aparece.
- [ ] Entrar com `demo@revista.com` / `1234` → deve levar direto pra **Home** (`/`), e você já entra como **assinante** (sem precisar clicar em "Assinar").
- [ ] Em `/conta`, aparece o e-mail logado e "Assinante ✅".
- [ ] Clicar em "Sair" derruba a sessão e volta pra Home.
- [ ] Fechar e reabrir a aba (sem fechar o navegador inteiro) mantém a sessão ativa (`sessionStorage`). Fechando o navegador por completo, a sessão some.
- [ ] Acessar `/conta` sem estar logado → mostra convite pra fazer login, sem quebrar a página.

## 7. Geral / responsivo / acessibilidade
- [ ] Testar em pelo menos uma largura de celular (DevTools, modo responsivo) em todas as telas acima.
- [ ] Nenhuma tela deve ter scroll horizontal indesejado.
- [ ] `npm run lint` e `npm run build` (pasta `app/`) rodam sem erro.
- [ ] Navegar só com teclado consegue: entrar no leitor pela Home, virar página, ampliar/fechar o zoom, e atravessar o portal — sem precisar de mouse.

---

## Limitações conhecidas (não são bugs)
- **Lado infantil só tem 7 páginas** (capa + 5 de conteúdo + portal) — o cliente ainda não terminou o resto dessa metade da revista.
- **Conteúdo pode mudar**: nem o lado adulto (26 páginas) tem confirmação de que está 100% completo — pode ser re-extraído se o cliente mandar uma versão nova do PDF.
- **Fase 9 (bônus, trocar auth mock por Supabase)** não foi implementada — depende de o usuário decidir se vale a pena e fornecer credenciais de um projeto Supabase real.
- **3 ideias de refinação visual ainda não implementadas**: ilustrações flutuando de forma mais elaborada, animação de "criança correndo" no lado infantil, e deixar a seleção da Home mais "menu de jogo" (tipo Hearthstone). Ver `PROGRESSO.md` pra detalhes e opções de tecnologia levantadas.
