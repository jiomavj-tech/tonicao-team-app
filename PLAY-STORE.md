# Como colocar o app na Play Store

O app Android é só uma "janela" em tela cheia para o site que já existe.
Quando o site atualiza, o app atualiza junto, sem mandar nada de novo para a loja.

## O que já está pronto (pasta deste repositório)
- `android/` — o projeto do app Android (não precisa mexer)
- `.github/workflows/android-play.yml` — monta o arquivo `.aab` sozinho no GitHub
- `privacidade.html` — política de privacidade (a loja exige o link)
- `loja/textos-da-loja.md` — nome, descrições e respostas dos formulários
- `loja/imagens/` — ícone 512x512 e gráfico de destaque 1024x500
- `loja/assetlinks-modelo.json` — o arquivo que tira a barra de endereço do app

## O que é seu (o Claude não pode fazer)
1. **Criar a conta de desenvolvedor**: play.google.com/console, tipo **Pessoal**,
   com a conta Google que você quer que apareça. Taxa única de **US$ 25** no cartão de crédito
   (pré-pago não serve). O Google pede documento com foto e cartão no seu nome.
2. **Verificar um celular Android** pelo app Play Console (o Google exige para conta pessoal).
3. **Aprovar a mudança no GitHub** (o botão "Merge" da versão separada).

## Depois que a conta existir
4. **Chave de envio**: o Claude cria a chave e guarda nos "Secrets" do GitHub
   (cofre do GitHub, fora do código). Você não precisa guardar nada: se a chave se perder,
   o Google troca ela pelo suporte, porque a chave que vale de verdade fica com o Google
   (Assinatura de apps do Google Play, que vem ligada por padrão).
5. **Baixar o `.aab`**: GitHub → Actions → "Montar app Android" → no fim da página, o arquivo.
6. **Play Console** → Criar app → Testes → **Teste fechado** → enviar o `.aab`.
7. **Preencher a página da loja** com os textos e imagens da pasta `loja/`.
   Tire 2 a 4 capturas de tela do app no seu celular.

## Teste fechado (obrigatório para conta pessoal nova)
- Pelo menos **12 alunos** com Android, inscritos **14 dias seguidos**.
  Quem sai e volta começa a contagem do zero. Chame uns 15 para ter folga.
- No Play Console, em Testadores, cole os e-mails do Gmail que cada aluno usa na Play Store.
- Mande para os alunos o link de participação que o Console mostra. Eles tocam em
  "Tornar-se testador" e instalam pela Play Store.
- Peça para abrirem o app algumas vezes por semana. O Google olha se o teste foi usado de verdade.
- Depois dos 14 dias: Painel → **Solicitar acesso à produção** → responder as perguntas.
  O Google costuma responder em até 7 dias.

## Tirar a barra de endereço do topo
Sem isto o app funciona, mas mostra uma barra com o endereço do site no topo.
1. No GitHub, crie um repositório **público** chamado exatamente `jiomavj-tech.github.io`.
2. Depois do primeiro envio, copie no Play Console → Integridade do app → Assinatura do app
   a "impressão digital SHA-256" da chave de assinatura do app.
3. O Claude coloca o arquivo `.well-known/assetlinks.json` nesse repositório com essa impressão digital.

## Fontes
- Teste fechado com 12 testadores por 14 dias (contas pessoais criadas depois de 13/11/2023):
  https://support.google.com/googleplay/android-developer/answer/14151465
- Taxa de US$ 25, documento e verificação de celular:
  https://support.google.com/googleplay/android-developer/answer/6112435
