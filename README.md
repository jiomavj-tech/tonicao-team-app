# Tonicão Team Sul da Ilha

App da equipe de Jiu-Jitsu para professor, dono e alunos: check-in por QR ou código,
presença, graduação (faixa e graus), pontuação e ranking, eventos, família e
dependentes, carteirinha com foto. Funciona sem internet e sincroniza quando volta.

- **No ar:** https://jiomavj-tech.github.io/tonicao-team-app/
- **Banco e login:** Firebase (projeto `tonicao-sul-ilha`), regras em `regras-firestore.txt`
- **Versão:** a que aparece no topo do app (ex.: `Aluno • v0.92`)

## Como atualizar
Veja `COMO-ATUALIZAR.md`. Em resumo: edite os arquivos em `src/`, rode `node build.js`
(monta o `index.html` e atualiza o cache do `sw.js`) e publique na `main`.
O GitHub Pages publica o site em cerca de 1 minuto.

## Antes de publicar: testes
A pasta `testes/` roda o app contra o simulador do Firebase, sem tocar nos dados reais
(veja `testes/LEIA-ME.md`). As regras do banco só são publicadas se os testes delas passarem,
e a cada envio para a `main` o GitHub roda os testes de tela (`Testar o app`).

## Outros documentos
- `BACKUP.md` — cópia de segurança do banco
- `DESIGN-SYSTEM.md` — cores e componentes
- `regras-firestore.txt` — quem pode ler e gravar cada coisa
- Histórico das versões: mensagens dos commits (`v0.xx — ...`)
