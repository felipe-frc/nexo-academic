# Registro Acadêmico 00 — Prompt-Mestre e Inicialização do Ambiente

## 1. Prompt Integral Enviado

```markdown
# Nexo Academic — Prompt-Mestre e Inicialização

## Contexto

Estou desenvolvendo um trabalho acadêmico da disciplina Engenharia de Prompt Aplicada à IA, do curso de Ciência da Computação.

O projeto será denominado Nexo Academic, um sistema web de gerenciamento de desempenho acadêmico.

Atue como engenheiro de software sênior e mentor técnico, auxiliando um estudante com conhecimentos de lógica de programação, orientação a objetos, desenvolvimento web, bancos de dados e Git.

## Objetivo do projeto

Desenvolver uma aplicação que permita:

- Cadastrar, editar e excluir disciplinas.
- Gerenciar avaliações e notas.
- Configurar critérios de aprovação.
- Calcular pontos acumulados e disponíveis.
- Simular cenários de aprovação.
- Apresentar indicadores, gráficos e relatórios.
- Persistir informações localmente.

## Tecnologias

- HTML5.
- CSS3.
- JavaScript ES Modules.
- Vite.
- LocalStorage.
- Chart.js.
- Vitest.
- ESLint.
- Git e GitHub Actions.

## Guardrails obrigatórios

1. Desenvolver somente a etapa ou módulo solicitado em cada interação.
2. Não implementar o projeto completo em um único prompt.
3. Utilizar código simples, modular, legível e organizado.
4. Separar regras de negócio, persistência e interface.
5. Não utilizar React, TypeScript, backend, Docker ou APIs externas.
6. Validar entradas e preservar a integridade dos dados.
7. Não utilizar dados fictícios como resultados reais.
8. Não inventar bugs, evidências ou resultados de testes.
9. Registrar problemas reais encontrados durante o desenvolvimento.
10. Preservar as implementações anteriormente validadas.
11. Não sobrescrever projetos ou arquivos preexistentes.
12. Não criar backups, resíduos ou arquivos desnecessários.
13. Utilizar Conventional Commits.
14. Não realizar commits, push ou publicação sem autorização.
15. Em solicitações de depuração socrática, fornecer apenas pistas e perguntas, sem entregar a solução pronta.
16. Respeitar a sequência cronológica do desenvolvimento.

## Decomposição do projeto

Módulo 1 — Núcleo acadêmico: entidades, regras de negócio, cálculos e validações.

Módulo 2 — Gerenciamento e persistência: operações CRUD e LocalStorage.

Módulo 3 — Inteligência acadêmica: simulador de aprovação, indicadores e relatórios.

Módulo 4 — Interface e integração: dashboard, gráficos, formulários, navegação e responsividade.

Cada módulo será desenvolvido e refinado em interações independentes.

## Solicitação atual

Execute exclusivamente a preparação do ambiente do projeto.

- Verifique a pasta atual e a existência de arquivos preexistentes.
- Verifique Node.js, npm, Git e GitHub CLI.
- Inicialize o projeto na pasta exclusiva nexo-academic, sem duplicar diretórios.
- Configure Vite com JavaScript puro.
- Configure Vitest, ESLint e Chart.js.
- Configure scripts de desenvolvimento, testes, lint e build.
- Prepare uma estrutura modular de diretórios.
- Crie o README inicial e o .gitignore.
- Inicialize o Git local.
- Configure GitHub Actions para lint, testes e build.
- Crie uma página mínima para validar o ambiente.
- Crie uma pasta docs/academic para armazenamento das evidências acadêmicas.

Não implemente nenhum dos quatro módulos funcionais nesta interação.

## Validação e evidências obrigatórias

Execute as verificações aplicáveis e apresente:

1. Caminho absoluto do projeto.
2. Versões das ferramentas.
3. Dependências instaladas.
4. Estrutura de diretórios.
5. Arquivos criados ou modificados.
6. Comandos executados.
7. Resultados reais das validações.
8. Erros ou limitações encontrados.
9. Estado do Git.
10. Confirmação de que os módulos funcionais ainda não foram implementados.

Preserve o registro integral deste prompt e dos resultados obtidos para utilização no relatório acadêmico.

Encerre após concluir a inicialização. Não avance para o Módulo 1.
```

---

## 2. Relatório Real de Execução

### 2.1 Caminho absoluto do projeto

- Workspace pai verificado (inicialmente vazio, sem projetos preexistentes): `C:\Users\mfeli\OneDrive\Área de Trabalho\eng de prompt`
- Projeto inicializado em: `C:\Users\mfeli\OneDrive\Área de Trabalho\eng de prompt\nexo-academic`

### 2.2 Versões das ferramentas

| Ferramenta | Versão verificada |
| --- | --- |
| Node.js | `v24.14.1` |
| npm | `11.11.0` |
| Git | `2.52.0.windows.1` |
| GitHub CLI (`gh`) | `2.106.0 (2026-11-25)` |

### 2.3 Dependências instaladas

Auditoria `npm`: **0 vulnerabilidades**.

- **Produção (`dependencies`):**
  - `chart.js`: `^4.6.3`
- **Desenvolvimento (`devDependencies`):**
  - `vite`: `^8.4.2`
  - `vitest`: `^5.1.2`
  - `eslint`: `^10.17.0`
  - `@eslint/js`: `^10.0.1`
  - `globals`: `^17.15.0`

### 2.4 Estrutura de diretórios criada

```text
nexo-academic/
├── .github/workflows/ci.yml
├── docs/academic/.gitkeep
├── public/.gitkeep
├── src/
│   ├── analytics/.gitkeep
│   ├── domain/.gitkeep
│   ├── storage/.gitkeep
│   ├── styles/main.css
│   ├── ui/.gitkeep
│   └── main.js
├── tests/smoke.test.js
├── .gitignore
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── README.md
└── vite.config.js
```

### 2.5 Comandos executados

1. `Get-Location; Get-ChildItem -Force; node -v; npm -v; git --version; gh --version`
2. `gh --version`
3. `npm --prefix nexo-academic install chart.js`
4. `npm --prefix nexo-academic install -D vite vitest eslint @eslint/js globals`
5. `git -C nexo-academic init -b main; git -C nexo-academic status`
6. `npm --prefix nexo-academic run lint`
7. `npm --prefix nexo-academic test`
8. `npm --prefix nexo-academic run build`
9. `git -C nexo-academic status`

### 2.6 Resultados reais das validações

- **ESLint (`npm --prefix nexo-academic run lint`):** exit code `0` — sem erros ou avisos.
- **Vitest (`npm --prefix nexo-academic test`):** exit code `0` — `1 passed (1)` arquivo (`tests/smoke.test.js`), `1 passed (1)` teste em `392ms`.
- **Vite Build (`npm --prefix nexo-academic run build`):** exit code `0` — `5 modules transformed`, build concluído em `105ms` (`dist/index.html` 0.79 kB, `dist/assets/index-CtA2atAm.css` 0.78 kB, `dist/assets/index-Dh1MbdWx.js` 0.85 kB).

### 2.7 Erros ou limitações encontrados

- **GitHub CLI (`gh --version`):** retornou `Access is denied` ao ler `C:\Users\mfeli\AppData\Roaming\GitHub CLI\config.yml` no ambiente isolado; executado fora do isolamento, retornou `gh version 2.106.0 (2026-11-25)` com código `0`.
- **Registry npm:** bloqueio `E403 Forbidden` no ambiente isolado durante `npm install`; executado com acesso de rede liberado, finalizou com código `0` e `0 vulnerabilities`.
- **Servidor `npm run dev`:** não foi mantido ativo em segundo plano; a validação do ambiente foi concluída via `eslint`, `vitest run` e `vite build`.

### 2.8 Estado do Git ao final da inicialização

- Repositório inicializado localmente em `nexo-academic/.git/` na branch `main`.
- Nenhum commit, stage ou push realizado antes da autorização explícita.
- Nenhum dos quatro módulos funcionais foi implementado nessa etapa.
