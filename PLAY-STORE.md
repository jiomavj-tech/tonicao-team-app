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
3. **Aprovar a mudança no GitHub** (o botão "Merge" da versão separada), para o link
   da política de privacidade passar a funcionar.

## Depois que a conta existir

### 4. Gerar o arquivo do app e a chave de envio (é sua parte, no computador)
O jeito mais fácil, sem instalar nada:
1. No computador, abra **pwabuilder.com** e cole o endereço do app:
   `https://jiomavj-tech.github.io/tonicao-team-app/`
2. Toque em **Package for stores** → **Android** → **Generate package**.
3. Em **Options**, no campo **Package ID**, coloque exatamente:
   `io.github.jiomavjtech.tonicaoteam` (esse nome não pode mudar depois).
4. Baixe o arquivo **.zip**. Dentro dele vêm:
   - o arquivo do app (**.aab**), que vai para a Play Store;
   - a **chave de envio** (arquivo `.keystore`) e um texto com a **senha** dela.

### 5. Guardar a chave com segurança
- Guarde o .zip inteiro em **dois lugares só seus**: um pen drive e uma pasta
  privada do seu Google Drive (sem compartilhar com ninguém).
- Não coloque a chave nem a senha no GitHub, no WhatsApp nem em e-mail.
- Se um dia perder a chave, não perde o app: o Google troca a chave de envio pelo
  suporte, porque a chave que vale de verdade fica com o Google (próximo passo).

### 6. Assinatura de apps do Google Play
- No Play Console → Criar app → Testes → **Teste fechado** → **Criar versão**.
- Na primeira versão, deixe marcado **"Usar a assinatura de apps do Google Play"**
  (vem marcado por padrão). Envie o arquivo **.aab** do zip.

### 7. Página da loja
Preencha com os textos e imagens da pasta `loja/`.
As capturas de tela já estão prontas em `loja/imagens/capturas/` (6 telas, alunos fictícios do modo demonstração).

> A automação do GitHub (`android-play.yml`) continua aqui como opção para depois:
> ela monta o app sozinha se a chave for colocada no cofre (Secrets) do repositório.

## Antes do teste: cada aluno com conta no app
Desde a v0.70, o aluno se cadastra sozinho e, quando você aprova, a conta dele já
fica liberada. Para os testadores:
1. No app, em **Alunos**, toque em **📩 Aluno preenche** e mande o link no grupo.
2. Cada um preenche nome, telefone, e-mail e cria a senha.
3. Você toca em **Confirmar cadastro**: aparece "Cadastro confirmado e acesso liberado".
Use o mesmo e-mail do Gmail que o aluno usa na Play Store, assim a lista de
testadores fica igual à de alunos.

## Teste fechado (obrigatório para conta pessoal nova)
- Pelo menos **12 alunos** com Android, inscritos **14 dias seguidos**.
  Quem sai e volta começa a contagem do zero. Chame uns 15 para ter folga.
- No Play Console, em Testadores, cole os e-mails do Gmail que cada aluno usa na Play Store.
- Mande para os alunos o link de participação que o Console mostra. Eles tocam em
  "Tornar-se testador" e instalam pela Play Store.
- Peça para abrirem o app algumas vezes por semana. O Google olha se o teste foi usado de verdade.
- Depois dos 14 dias: Painel → **Solicitar acesso à produção** → responder as perguntas.
  O Google costuma responder em até 7 dias.

### Mensagens prontas para o grupo (copiar e colar)
Primeira, para juntar os e-mails:

```
Pessoal, o app da academia vai entrar na Play Store e o Google pede 12 alunos testando por 14 dias seguidos antes de liberar. Quem tem Android e topa ajudar, me manda aqui o e-mail do Gmail que usa na Play Store. Leva 2 minutos e não custa nada.
```

Segunda, depois de cadastrar os e-mails no Play Console (troque LINK pelo link de participação que o Console mostra):

```
Obrigado por ajudar! Abre este link no celular com o mesmo Gmail que me passou, toca em "Tornar-se testador" e depois instala pela Play Store: LINK
Importante: não desinstala nem sai do teste por 14 dias, senão a contagem do Google volta do zero. E abre o app umas vezes por semana, faz check-in no treino normalmente.
```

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
