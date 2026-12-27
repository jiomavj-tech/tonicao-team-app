/* ===== help.js ===== */
/* =====================================================================
   Tonicão Team — Ajuda "?" (v0.25)
   Botão flutuante que explica a tela atual, passo a passo, com o porquê
   de cada ação. Também abre o manual completo do perfil logado.
   Não altera dados: só lê a tela atual e o perfil do usuário.
   ===================================================================== */
(function () {
  "use strict";

  /* Cada passo: [o que fazer, por que fazer] */
  const LOGIN = {
    title: "Entrar no aplicativo",
    steps: [
      ["Primeiro acesso do Dono: o link \"Primeira configuração da academia\" aparece só enquanto a academia não tem Dono. Depois disso, entre com e-mail e senha: o app já sabe que você é o Administrador.",
       "O Dono é quem cria as contas dos professores e controla o acesso da academia. Só existe um."],
      ["A senha precisa ter 9 caracteres ou mais, com letra MAIÚSCULA, letra minúscula, número e símbolo (. ! @ #), em qualquer ordem.",
       "Senha longa e variada é muito mais difícil de adivinhar. Evite nome e data de nascimento."],
      ["Já tem conta? Digite seu e-mail e senha e toque em Entrar. Esqueceu a senha? Toque em \"Esqueci a senha\" e confira seu e-mail.",
       "Cada pessoa usa a própria conta — assim o app sabe o que ela pode ver e fazer."],
      ["Aluno novo sem conta: toque em \"Quero me cadastrar como aluno\".",
       "O cadastro vai para o professor aprovar. Ninguém entra na academia sem aprovação."],
      ["Botão do Google: a conta nova fica aguardando até o Professor ou o Dono liberar e vincular à ficha do aluno.",
       "Com Google, o aluno não precisa decorar senha — e a conta dele já é verificada pelo Google."]
    ]
  };

  const PROF = {
    home: {
      title: "Início — Painel do professor",
      steps: [
        ["Toque em \"Iniciar aula\" no começo de cada treino.",
         "Sem aula aberta, os alunos não conseguem fazer check-in."],
        ["Olhe o quadro \"Precisa de atenção\".",
         "Mostra quem está com pagamento pendente, sumido dos treinos ou perto de graduar — dá pra agir antes do aluno desistir."],
        ["Confira \"Próximas avaliações\" e toque em \"Abrir graduações\" para ver os detalhes.",
         "Você não esquece nenhuma prova marcada."],
        ["\"Ranking completo\" mostra os destaques do ano.",
         "Reconhecer quem treina com frequência motiva a turma toda."]
      ]
    },
    checkin: {
      title: "Check-in — Abrir aula e registrar presença",
      steps: [
        ["Toque em \"Iniciar aula\", dê um nome (ex.: Gi Fundamentos), escolha a validade e toque em \"Abrir aula e gerar QR\".",
         "O código da aula é a prova de que o aluno estava no treino. Sem ele, qualquer um marcaria presença de casa."],
        ["Mostre o QR na tela ou dite o código de 6 dígitos. Use \"Copiar código\" para mandar no grupo, se preferir.",
         "Cada aluno registra a própria presença pelo celular — você não perde tempo fazendo chamada."],
        ["Aluno sem celular? Use \"Presença manual\" e marque \"Presente\".",
         "Ninguém fica sem presença por falta de aparelho."],
        ["No fim do treino, toque em \"Encerrar\".",
         "Fecha a aula. Quem ficou sem internet ainda consegue confirmar até 6 horas depois — e ninguém marca presença em aula que já passou."]
      ]
    },
    students: {
      title: "Alunos — Cadastro e fichas",
      steps: [
        ["No topo há dois caminhos: \"📩 Aluno preenche\" manda o link pelo WhatsApp; \"✍️ Eu cadastro\" é você digitando.",
         "Os dois servem. Use o link para adulto que se vira com celular, e digite você quando ele estiver no tatame agora."],
        ["Em \"✍️ Eu cadastro\", o telefone é opcional. Sem telefone, o botão vira \"Cadastrar ficha\" e cria a ficha na hora, sem convite.",
         "É assim que se cadastra o Baby e a criança cujos pais você não tem contato. Ela treina, pontua e gradua; só não usa o aplicativo."],
        ["Ficha e conta de acesso são coisas diferentes. A ficha é o cadastro; a conta é o e-mail e a senha que abrem o app no celular do aluno.",
         "Um aluno pode ter ficha sem conta, como o Baby. Em \"🔐 Contas de acesso\" você liga uma coisa à outra."],
        ["Quando alguém entra com o Google, aparece em \"🔐 Contas de acesso\" como aguardando liberação, e a seção sobe para o topo da aba.",
         "Toque em Liberar e escolha a ficha. Sem isso a pessoa tem conta, mas não enxerga nada."],
        ["Aluno sem Gmail? Use \"➕ Criar acesso com e-mail e senha\": você define a senha, confere pelo 👁 e manda pelo WhatsApp.",
         "A senha aparece uma vez só. Depois ninguém consegue vê-la, nem você — o servidor guarda só um cálculo embaralhado."],
        ["Em \"Aguardando confirmação\", toque em \"Confirmar cadastro\" ou \"Recusar\".",
         "Só entra na academia quem você aprovou. Se o aluno criou a senha pelo link, confirmar já libera o acesso dele: aparece \"Cadastro confirmado e acesso liberado\"."],
        ["Toque no aluno para abrir a ficha: Foto, Graduação, Trilha/Faixa e Convite.",
         "A ficha é o histórico oficial do aluno: faixa, graus, treinos e pagamento."],
        ["Em \"Situação\", use \"Liberar\" ou \"Pendente\".",
         "Aluno com mensalidade Pendente não consegue fazer check-in até ser liberado."],
        ["Aniversariante? Use \"Mensagem de aniversário\" e \"Copiar mensagem\".",
         "Um detalhe que faz o aluno se sentir parte da equipe."]
      ]
    },
    graduation: {
      title: "Graduação — Do preparo à faixa nova",
      steps: [
        ["Veja \"Elegíveis para avaliação\": são os alunos que bateram a meta de treinos da faixa.",
         "O app conta os treinos por você — a decisão continua sendo sua."],
        ["Toque em \"Liberar preparação\".",
         "O aluno passa a ver o conteúdo prático, teórico e o PDF do próximo exame para estudar."],
        ["Toque em \"📅 Agendar\" e defina data, horário, local e um recado.",
         "O aluno recebe o aviso e se prepara com antecedência."],
        ["No dia, toque em \"📝 Avaliar\", marque o checklist e depois \"Confirmar graduação\".",
         "Fica registrado quem aprovou, quando e o que foi avaliado."],
        ["Não foi dessa vez? Use \"Reavaliar depois\": escolha por número de aulas ou por data e escreva o que precisa melhorar.",
         "O app te lembra na hora certa e o aluno sabe exatamente no que focar."],
        ["Em \"Planos de graduação\" você edita os itens de cada exame e anexa o PDF.",
         "Todos os alunos da mesma faixa são avaliados pelo mesmo critério."]
      ]
    },
    more: {
      title: "Mais — Todas as ferramentas",
      steps: [
        ["Compartilhar aplicativo (ou o botão de compartilhar no topo): envia o link pelo WhatsApp.",
         "É assim que novos alunos instalam o app."],
        ["Ranking e Relatórios: pontuação do ano, presença do mês e exportação em planilha (CSV).",
         "Números ajudam a ver quem está evoluindo e quem está sumindo."],
        ["Sistema de Pontuação: lance campeonatos, resultados e ajustes manuais.",
         "A pontuação fica justa e transparente — o aluno vê o próprio extrato."],
        ["Regras de sequência: crie bônus para quem treina vários dias seguidos.",
         "Recompensa a constância, que é o que mais faz o aluno evoluir."],
        ["Cronômetro: rounds e descanso com presets.",
         "Não precisa de outro app durante o treino."],
        ["Backup e sincronização: exporte os dados de tempos em tempos.",
         "Se o celular quebrar ou for roubado, você não perde nada."]
      ]
    },
    "more:timer": {
      title: "Cronômetro",
      steps: [
        ["Escolha um preset ou ajuste tempo de luta, descanso e número de rounds.",
         "Treino com tempo marcado é mais parecido com competição."],
        ["Deixe o celular à vista de todos durante os rounds.",
         "Todo mundo troca de parceiro no mesmo momento."]
      ]
    },
    "more:events": {
      title: "Sistema de Pontuação e campeonatos",
      steps: [
        ["Toque em \"+ Campeonato\" e cadastre o evento.",
         "Os pontos de competição entram no ranking com o peso certo."],
        ["Depois do evento, use \"Lançar resultados\".",
         "Cada colocação gera pontos automaticamente."],
        ["\"+ Ajuste manual\" corrige ou premia algo fora da regra — sempre com justificativa.",
         "Fica registrado no extrato do aluno, sem mistério."]
      ]
    },
    "more:sequences": {
      title: "Regras de sequência (bônus)",
      steps: [
        ["Toque em \"+ Nova regra\" e defina quantos treinos seguidos dão bônus.",
         "Incentiva o aluno a não faltar."],
        ["O bônus é lançado uma vez por regra atingida.",
         "Ninguém ganha o mesmo prêmio duas vezes."]
      ]
    },
    "more:backup": {
      title: "Backup",
      steps: [
        ["Os dados ficam no servidor da academia e aparecem em qualquer celular em que você entrar. O backup é uma cópia extra.",
         "Exporte de vez em quando e guarde no Google Drive ou no e-mail, para ter uma foto dos dados de um dia."],
        ["\"Mesclar dados\" traz do arquivo só o que falta ou o que está mais novo nele.",
         "Pontos, graduações e pagamentos lançados depois do backup continuam como estão."],
        ["\"Substituir dados locais\" volta tudo ao que está no arquivo, para todos os aparelhos.",
         "Use só se algo deu muito errado e você quer o dia do backup de volta."],
        ["O backup não leva senhas nem tokens do servidor.",
         "Mesmo que o arquivo vaze, ninguém entra na sua conta com ele."]
      ]
    },
    "more:ranking": {
      title: "Ranking",
      steps: [
        ["\"Pontuação geral\" mostra o acumulado do ano; \"Presença mensal\", quem mais treinou no mês.",
         "Dois jeitos de reconhecer: resultado e dedicação."]
      ]
    }
  };

  const ALUNO = {
    home: {
      title: "Início — Sua evolução",
      steps: [
        ["Aqui aparecem sua faixa, seus graus e quantos treinos faltam para a meta.",
         "Você acompanha a própria evolução sem precisar perguntar ao professor."],
        ["Apareceu \"Nenhum aluno vinculado\"? Peça ao professor para ligar sua conta à sua ficha.",
         "A conta de login e a ficha de aluno são coisas separadas — o professor faz essa ligação uma vez."]
      ]
    },
    checkin: {
      title: "Check-in — Marcar presença",
      steps: [
        ["Quando o professor abrir a aula, toque em \"📷 Ler QR\" e aponte para o QR da tela dele.",
         "É o jeito mais rápido: um toque e pronto."],
        ["Ou digite o código de 6 dígitos em \"Código da aula\" e toque em \"Confirmar\".",
         "Serve quando a câmera não ajuda."],
        ["Sem internet? Faça o check-in assim mesmo.",
         "Ele é enviado sozinho quando a conexão voltar, até 6 horas depois da aula."],
        ["Check-in recusado? Confira o código ou fale com o professor.",
         "Os motivos mais comuns são código errado ou mensalidade pendente."]
      ]
    },
    students: {
      title: "Minha ficha",
      steps: [
        ["Confira seus dados e mantenha o telefone atualizado.",
         "É por ele que você recebe avisos de aula, prova e pagamento."]
      ]
    },
    graduation: {
      title: "Minha graduação",
      steps: [
        ["\"Meu histórico\" mostra todas as suas faixas e graus, com data.",
         "É o seu currículo no Jiu-Jitsu."],
        ["Quando o professor liberar, aparece o \"Material da próxima graduação\": conteúdo prático, teórico e o PDF.",
         "Você sabe exatamente o que vai ser cobrado na prova."],
        ["Toque em \"📄 Abrir material PDF offline\" para estudar mesmo sem internet.",
         "Dá pra revisar no ônibus ou antes do treino."],
        ["Se tiver prova marcada, aparece em \"📅 Avaliação agendada\".",
         "Data, horário e local ficam sempre à mão."]
      ]
    },
    more: {
      title: "Mais",
      steps: [
        ["Compartilhar aplicativo (ou o botão de compartilhar no topo): envia o link pelo WhatsApp.",
         "Chame um amigo para treinar: ele instala direto pelo link."],
        ["Ranking: veja sua posição e o extrato de pontos em \"Minha pontuação\".",
         "Você entende de onde veio cada ponto."],
        ["Regras da Academia e Etiqueta no Dojô.",
         "Respeito e segurança no tatame são parte do treino."],
        ["Biblioteca Técnica: vídeos recomendados para a sua faixa.",
         "Revisar a técnica em casa acelera o aprendizado."],
        ["Avisos: graduação, pagamento e mensagens da academia.",
         "Nada importante passa despercebido."]
      ]
    }
  };

  const ADMIN_NOTE =
    "Como Administrador/Dono você acompanha tudo, mas presença, pontuação e graduação são decisões do Professor. " +
    "Isso separa quem administra o sistema de quem dá aula e deixa a auditoria clara.";

  const ADMIN = {
    home: {
      title: "Início — Modo de manutenção",
      steps: [
        ["Você vê o painel completo da academia, em modo de leitura para a parte técnica.",
         ADMIN_NOTE],
        ["Seu trabalho principal fica em Mais: usuários, acesso da academia, identidade visual e auditoria.",
         "São as tarefas que só o Dono pode fazer."]
      ]
    },
    "more:users": {
      title: "Usuários e permissões",
      steps: [
        ["Toque em \"+ Novo usuário\": nome, usuário, senha e perfil.",
         "Cada pessoa com a própria conta — assim dá pra saber quem fez o quê."],
        ["Para criar um PROFESSOR, é só escolher o perfil Professor e salvar.",
         "O professor passa a abrir aulas, aprovar alunos e graduar."],
        ["Para criar um ALUNO, primeiro o professor cadastra a ficha em Alunos. Depois você escolhe essa ficha em \"Aluno vinculado\".",
         "A conta é só o login. A ficha guarda faixa, treinos e pagamento — por isso uma precisa apontar para a outra."],
        ["\"Trocar senha\" redefine a senha de alguém que esqueceu.",
         "Você resolve na hora, sem perder histórico."],
        ["\"Desativar\" bloqueia o login sem apagar nada.",
         "Se a pessoa voltar, é só reativar — o histórico continua lá."],
        ["A sua própria conta e a do Dono não têm \"Desativar\" e continuam como Administrador.",
         "Assim a academia nunca fica sem ninguém para cuidar das contas."],
        ["\"+ Novo usuário\" cria a conta na nuvem (Firebase) com e-mail e senha. A pessoa já pode entrar em qualquer celular.",
         "Para trocar de pessoa no mesmo celular, toque no 👤 no alto da tela → Trocar de conta."],
        ["\"Contas no servidor — avançado\" e \"+ Conta avançada\" são só para reparo.",
         "No dia a dia, o \"+ Novo usuário\" já resolve tudo."]
      ]
    },
    "more:systemaccess": {
      title: "Acesso da academia",
      steps: [
        ["Suspenda ou reative o acesso de Professores e Alunos de uma vez.",
         "Útil em inadimplência ou manutenção — os dados não são apagados."]
      ]
    },
    "more:academy": {
      title: "Configurar academia",
      steps: [
        ["Troque logo, nome, cor principal e a história institucional.",
         "É o que todos os alunos veem ao abrir o app."]
      ]
    },
    "more:newacademy": {
      title: "Nova academia — cuidado",
      steps: [
        ["Cria uma estrutura em branco com outra identidade.",
         "Use só para montar uma unidade nova. Faça backup antes."]
      ]
    },
    "more:audit": {
      title: "Auditoria",
      steps: [
        ["Lista as ações importantes: quem fez, o quê e quando.",
         "Se algo mudar sem explicação, é aqui que você descobre."]
      ]
    },
    more: {
      title: "Mais — Ferramentas do Dono",
      steps: [
        ["Apresentar aplicativo: mostra as visões de Dono, Professor e Aluno com dados de demonstração.",
         "Ideal para vender o app a outra academia ou gravar tutorial, sem mexer em nenhum dado real."],
        ["Compartilhar aplicativo: envia o link pelo WhatsApp ou e-mail.",
         "Quem recebe instala direto pelo navegador."],
        ["Usuários e permissões: crie professores e alunos, troque senhas, desative contas.",
         "Controle total de quem entra no app."],
        ["Acesso da academia: suspenda ou libere a academia inteira.",
         "Sem apagar nenhum dado."],
        ["Configurar academia: logo, nome, cor e história.",
         "A cara da sua equipe no app."],
        ["Auditoria: histórico de ações.",
         "Transparência e segurança."],
        ["Backup: exporte os dados com frequência.",
         "Proteção contra perda do aparelho."]
      ]
    }
  };

  const ROLE_LABEL = { admin: "Administrador/Dono", professor: "Professor", aluno: "Aluno" };
  const SENHA = {
    title: "Senha — regra e o que fazer se esquecer",
    steps: [
      ["A senha precisa ter 9 caracteres ou mais, 1 letra MAIÚSCULA, 1 minúscula, 1 número e 1 símbolo (. ! @ # * -).",
       "Ao criar, a tela vai marcando ✓ em cada exigência conforme você digita. Exemplo de senha boa: Tatame@2026"],
      ["O 👁 ao lado do campo mostra o que você digitou.",
       "Serve para conferir antes de salvar, e para ler a senha em voz alta para quem está do lado."],
      ["Esqueceu? Na tela de entrada, toque em \"Esqueci a senha\" — uma vez só — e abra o e-mail mais recente na hora.",
       "O link vale cerca de 1 hora e funciona uma vez. Se pedir de novo, o e-mail anterior deixa de valer. Olhe também o spam."],
      ["Ninguém consegue ver a senha de ninguém: nem o Professor, nem o Dono.",
       "O servidor guarda só um cálculo que não tem volta. É isso que protege cada um."]
    ]
  };
  const INSTALAR = {
    title: "Instalar o aplicativo no celular",
    steps: [
      ["Mais → \"📲 Instalar o aplicativo\", e siga os passos da tela.",
       "Instalado, ele ganha ícone próprio, abre em tela cheia e carrega mais rápido."],
      ["No iPhone: botão Compartilhar (o quadradinho com a seta para cima, na barra de baixo do Safari) → Adicionar à Tela de Início.",
       "No iPhone só o Safari instala direito. Pelo navegador de dentro do WhatsApp não dá."],
      ["No Android: toque em Instalar, ou nos três pontinhos do navegador → Instalar aplicativo.",
       "Em alguns aparelhos o próprio app oferece a instalação com um toque."],
      ["No iPhone, o app instalado é uma cópia separada do Safari: na primeira vez pelo ícone novo, ele pede e-mail e senha outra vez.",
       "É só uma vez. Seus dados ficam no servidor da academia, não no aparelho."]
    ]
  };
  PROF.senha = SENHA; PROF.instalar = INSTALAR;
  ALUNO.senha = SENHA; ALUNO.instalar = INSTALAR;
  ADMIN.senha = SENHA; ADMIN.instalar = INSTALAR;

  const ORDER = ["home", "checkin", "students", "graduation", "more", "senha", "instalar"];

  function table(role) { return role === "aluno" ? ALUNO : role === "professor" ? PROF : ADMIN; }

  function pick(role, key) {
    if (!role) return LOGIN;
    const own = table(role)[key];
    if (own) return own;
    if (role === "admin") {
      const p = PROF[key] || PROF[key.split(":")[0]];
      if (p) return { title: p.title, steps: [["Modo de manutenção", ADMIN_NOTE]].concat(p.steps) };
    }
    return table(role)[key.split(":")[0]] || LOGIN;
  }

  function currentKey() {
    let page = "home", mode = "menu";
    try { page = currentMainPage; } catch (e) {}
    try { mode = currentMoreMode; } catch (e) {}
    return page === "more" && mode && mode !== "menu" ? "more:" + mode : page;
  }

  async function currentRole() {
    try {
      if (document.body.classList.contains("auth-locked")) return null;
      const u = await TonicaoAuth.currentUser();
      return u && u.role ? u.role : null;
    } catch (e) { return null; }
  }

  /* ------------------------------------------------------------ interface */
  const css = `
  .hlp-btn{position:fixed;right:14px;bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:60;
    width:48px;height:48px;border-radius:50%;border:0;background:#2563EB;color:#fff;font-size:24px;font-weight:800;
    box-shadow:0 6px 20px rgba(37,99,235,.45);cursor:pointer;display:flex;align-items:center;justify-content:center}
  .hlp-btn:active{transform:scale(.94)}
  body.auth-locked .hlp-btn{z-index:1050;bottom:calc(20px + env(safe-area-inset-bottom,0px))}
  body.hlp-hidden .hlp-btn{display:none}
  .hlp-back{position:fixed;inset:0;z-index:1200;background:rgba(0,0,0,.55);display:none;align-items:flex-end;justify-content:center;padding:14px}
  .hlp-back.show{display:flex}
  .hlp-sheet{background:#fff;color:#111;border-radius:22px 22px 12px 12px;width:min(640px,100%);max-height:86vh;overflow:auto;
    padding:18px 18px calc(18px + env(safe-area-inset-bottom,0px));font-size:15px;line-height:1.45}
  .hlp-role{display:inline-block;font-size:12px;font-weight:700;color:#2563EB;background:#EFF6FF;border-radius:999px;padding:3px 10px}
  .hlp-sheet h3{margin:10px 0 14px;font-size:20px}
  .hlp-step{display:flex;gap:12px;margin-bottom:14px}
  .hlp-n{flex:none;width:28px;height:28px;border-radius:50%;background:#2563EB;color:#fff;font-weight:800;font-size:14px;
    display:flex;align-items:center;justify-content:center}
  .hlp-what{font-weight:600}
  .hlp-why{color:#555;font-size:14px;margin-top:3px}
  .hlp-why b{color:#16A34A}
  .hlp-actions{display:flex;gap:10px;margin-top:8px;position:sticky;bottom:0;background:#fff;padding-top:8px}
  .hlp-actions button{flex:1;height:46px;border-radius:12px;border:0;font-weight:700;font-size:15px;cursor:pointer}
  .hlp-primary{background:#2563EB;color:#fff}
  .hlp-secondary{background:#F1F5F9;color:#111}
  .hlp-sec{border:1px solid #E5E7EB;border-radius:14px;margin-bottom:10px;overflow:hidden}
  .hlp-sec summary{padding:12px 14px;font-weight:700;cursor:pointer;list-style:none}
  .hlp-sec summary::after{content:"＋";float:right;color:#2563EB}
  .hlp-sec[open] summary::after{content:"－"}
  .hlp-sec .hlp-body{padding:4px 14px 6px}
  .hlp-tip{font-size:13px;color:#555;background:#F8FAFC;border-radius:12px;padding:10px 12px;margin-bottom:14px}`;

  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const btn = document.createElement("button");
  btn.className = "hlp-btn";
  btn.type = "button";
  btn.setAttribute("aria-label", "Ajuda desta tela");
  btn.textContent = "?";
  document.body.appendChild(btn);

  const back = document.createElement("div");
  back.className = "hlp-back";
  back.innerHTML = '<div class="hlp-sheet" role="dialog" aria-modal="true"></div>';
  document.body.appendChild(back);
  const sheet = back.firstChild;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  function stepsHtml(steps) {
    return steps.map((s, i) =>
      '<div class="hlp-step"><div class="hlp-n">' + (i + 1) + '</div><div>' +
      '<div class="hlp-what">' + esc(s[0]) + '</div>' +
      '<div class="hlp-why"><b>Por quê:</b> ' + esc(s[1]) + '</div></div></div>'
    ).join("");
  }

  function close() { back.classList.remove("show"); }
  back.addEventListener("click", e => { if (e.target === back) close(); });

  async function openPage() {
    const role = await currentRole();
    const h = pick(role, currentKey());
    sheet.innerHTML =
      '<span class="hlp-role">' + esc(role ? ROLE_LABEL[role] || role : "Antes de entrar") + '</span>' +
      '<h3>' + esc(h.title) + '</h3>' + stepsHtml(h.steps) +
      '<div class="hlp-actions">' +
      (role ? '<button class="hlp-secondary" data-h="manual">Manual completo</button>' : "") +
      '<button class="hlp-primary" data-h="close">Entendi</button></div>';
    back.classList.add("show");
    sheet.scrollTop = 0;
  }

  async function openManual() {
    const role = await currentRole();
    if (!role) return openPage();
    const t = table(role);
    const keys = ORDER.filter(k => t[k] || role === "admin")
      .concat(Object.keys(t).filter(k => k.includes(":")));
    const seen = new Set();
    const secs = keys.filter(k => !seen.has(k) && seen.add(k)).map(k => {
      const h = pick(role, k);
      return '<details class="hlp-sec"><summary>' + esc(h.title) + '</summary><div class="hlp-body">' +
        stepsHtml(h.steps) + '</div></details>';
    }).join("");
    sheet.innerHTML =
      '<span class="hlp-role">' + esc(ROLE_LABEL[role] || role) + '</span>' +
      '<h3>Manual completo</h3>' +
      '<div class="hlp-tip">Toque em cada tema para abrir. Em qualquer tela, o botão <b>?</b> mostra só a ajuda daquela tela.</div>' +
      secs +
      '<div class="hlp-actions"><button class="hlp-secondary" data-h="page">Voltar</button>' +
      '<button class="hlp-primary" data-h="close">Fechar</button></div>';
    sheet.scrollTop = 0;
  }

  sheet.addEventListener("click", e => {
    const a = e.target.closest("[data-h]");
    if (!a) return;
    if (a.dataset.h === "close") close();
    else if (a.dataset.h === "manual") openManual();
    else if (a.dataset.h === "page") openPage();
  });
  btn.addEventListener("click", openPage);

  /* Primeira vez em cada perfil, neste aparelho: abre o passo a passo sozinho. */
  let lastRole = undefined;
  setInterval(async () => {
    const role = await currentRole();
    if (role === lastRole) return;
    lastRole = role;
    if (!role) return;
    let seen = "1";
    try { seen = localStorage.getItem("tonicao-help-seen-" + role); } catch (e) {}
    if (!seen) {
      /* v0.69: não abre por cima do guia de instalar ou da tela de entrar —
         espera a pessoa fechar e tenta de novo no próximo ciclo. */
      const ocupado = document.body.classList.contains("install-locked") || document.body.classList.contains("auth-locked");
      if (ocupado) { lastRole = undefined; return; }
      try { localStorage.setItem("tonicao-help-seen-" + role, "1"); } catch (e) {}
      setTimeout(openPage, 600);
    }
  }, 1500);

  window.TonicaoHelp = { open: openPage, manual: openManual };
})();
