# Backup diário automático

> **Situação em 27/12/2026: ainda não está ligado.** Este documento dizia que o robô já
> rodava, mas o arquivo dele nunca tinha entrado no repositório. Agora o robô está pronto
> (`.github/workflows/backup-diario.yml`) e testado no simulador, mas só liga depois dos
> 3 passos abaixo, que são do dono da conta do GitHub.

Enquanto isso, os dados estão no Firebase (que já guarda tudo no servidor do Google) e o
Professor pode baixar uma cópia na hora em **Mais → Backup → Exportar backup**.

## Como ligar (3 passos, uma vez só)

1. **Criar o repositório privado.** No GitHub: **New repository** → nome
   `tonicao-backup` → marcar **Private** → criar (pode ser vazio).
2. **Criar a chave de acesso do robô.** GitHub → foto → **Settings → Developer settings →
   Personal access tokens → Fine-grained tokens → Generate new token**:
   - Repository access: **Only select repositories** → `tonicao-backup`
   - Permissions → Repository permissions → **Contents: Read and write**
   - Validade: 1 ano (anote para trocar antes de vencer)
3. **Guardar a chave no app.** No repositório `tonicao-team-app`: **Settings → Secrets and
   variables → Actions → New repository secret** → nome `BACKUP_REPO_TOKEN` → colar a chave.

Depois, em **Actions → Backup diário → Run workflow**, rode uma vez na mão. Se der certo,
peça para o Claude ligar o horário automático (tirar o `#` das linhas do `schedule`).

## Por que num repositório privado

O arquivo tem nome, telefone e data de nascimento de aluno. **Ele nunca pode ficar no
repositório do app, que é público**, nem como anexo das execuções do robô (que também
ficam públicos). Por isso o destino é outro repositório, fechado, só seu. O robô não grava
nada no repositório do app.

## O que o backup guarda

Tudo que está no Firebase da academia: fichas de alunos, presenças, graduações, pontos,
mensalidades, turmas, convites, diários de aula, contas e as configurações da academia.

Senhas **não** entram: elas ficam no login do Google (Firebase Authentication), que
ninguém consegue ler, nem esse robô.

## Como ficam os arquivos

No repositório de backup:

- `backup-atual.json` — a cópia de hoje
- `backup-anterior.json` — a de ontem

Todo dia o atual vira anterior e entra um novo. **Não fica histórico** das cópias mais
antigas, de propósito: quando um aluno pede para excluir a conta, os dados dele precisam
sumir de todas as cópias (a Play Store e a LGPD pedem isso). Sem histórico, em até 2 dias
ele não está em nenhum backup. Se quiser guardar uma cópia de um dia especial, baixe o
arquivo e guarde no seu Drive, sabendo que ela também vai precisar ser apagada se alguém
pedir exclusão.

O arquivo sai no mesmo formato do **Exportar backup** do app (`tonicao-sync`), com uma
parte extra (`servidor`) para contas, convites e configurações.

## Como restaurar

1. Abra o repositório de backup e baixe o `backup-atual.json` (ou o `backup-anterior.json`, de ontem).
2. No app, como Professor: **Mais → Backup**, escolha o arquivo.
3. Toque em **Mesclar dados**: traz o que falta e não desfaz o que mudou depois do backup.
   **Substituir dados locais** volta tudo ao dia do arquivo para todos os aparelhos; use só
   se algo deu muito errado.

Contas, convites e configurações (parte `servidor`) não voltam pelo app; se um dia precisar,
o Claude restaura direto no Firebase a partir do arquivo.

## Se der erro

O GitHub manda e-mail quando o robô falha. Os motivos possíveis:

| Erro no log | O que é |
|---|---|
| "Segredo BACKUP_REPO_TOKEN não encontrado" | Falta o passo 3 |
| "Segredo FIREBASE_SERVICE_ACCOUNT não encontrado" | Falta a chave do Firebase (a mesma que publica as regras) |
| "Could not load the default credentials" ou "403" | A chave do Firebase não tem permissão de **leitura** no banco. No Google Cloud, dê à conta de robô o papel "Cloud Datastore Viewer" |
| "Backup vazio" | Não achou dados. **Nada é gravado**, para não apagar um backup bom por cima |
| "Repository not found" / "403" no push | A chave do passo 2 venceu ou não tem acesso ao `tonicao-backup` |

## Custo

Zero. Repositório público tem minutos de robô ilimitados no GitHub, e o repositório
privado de backup não roda nada, só guarda arquivo.

## Os arquivos

- Robô: `.github/workflows/backup-diario.yml` (o horário fica na linha do `cron`;
  `0 6 * * *` é 6h em Londres, **3h da manhã em Brasília**).
- Leitura do banco: `ferramentas/backup-firestore.mjs` (também roda no simulador:
  `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node ferramentas/backup-firestore.mjs saida.json`).
