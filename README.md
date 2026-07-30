# DevOps Security Lab

Projeto acadêmico de **Pedro Gradowski Martins**, estudante de Análise e
Desenvolvimento de Sistemas.

O DevOps Security Lab é uma calculadora educativa de risco cibernético. Ela
combina probabilidade, impacto e efetividade dos controles para estimar o risco
residual e sugerir uma prioridade de tratamento.

## Objetivo acadêmico

O repositório foi criado para demonstrar, de forma incremental:

- uso de branches, commits e pull requests;
- integração e entrega contínuas com GitHub Actions;
- execução em contêiner Docker;
- alertas automáticos;
- testes unitários executados em cada atualização de uma PR.

## Requisitos

- Node.js 24 ou superior
- npm 11 ou superior

O projeto usa somente módulos nativos do Node.js em produção.

## Execução local

1. Execute `npm install`.
2. Execute `npm start`.
3. Acesse `http://127.0.0.1:3000`.
4. Para verificar a saúde do serviço, acesse
   `http://127.0.0.1:3000/health`.

## Verificações

- Sintaxe: `npm run check`
- Artefato publicável: `npm run build`
- Testes unitários: `npm test`

Os testes cobrem cálculo, efeito dos controles, validação de entradas,
classificação por faixas e recomendações. O workflow de CI executa a suíte em
cada novo commit enviado a uma pull request.

## CI/CD

O workflow `CI` verifica sintaxe e vulnerabilidades em todo push e em cada
atualização de pull request. O workflow `CD` cria um artefato estático
auditável e, após merge na `main`, publica a versão no GitHub Pages.

- Aplicação publicada: <https://pontope.github.io/devops-security-lab/>
- Repositório público: <https://github.com/PontoPe/devops-security-lab>

## Docker

1. Crie a imagem com `docker build -t devops-security-lab:local .`.
2. Inicie o contêiner com
   `docker run --rm -d --name devops-security-lab -p 3000:3000 devops-security-lab:local`.
3. Confirme a execução com `docker ps`.
4. Acesse `http://localhost:3000`.
5. Encerre com `docker stop devops-security-lab`.

A imagem utiliza uma versão específica do Node.js Alpine, instala apenas
dependências de produção e executa a aplicação com o usuário sem privilégios
`node`.

## Alertas

O workflow `Discord Alert` envia uma mensagem após cada push na branch `main`.
O endereço do webhook deve ser armazenado no secret
`DISCORD_WEBHOOK_URL`; ele nunca é incluído no código ou nos logs.

O script valida protocolo, domínio e formato do webhook antes do envio, bloqueia
menções e utiliza somente metadados públicos do commit.

O webhook está armazenado como secret do GitHub e publica no canal privado
`#devops-alerts`, dentro do servidor `PUC DevOps Alerts`.

## Estrutura

```text
public/
  app.js          Interação segura com a página
  index.html      Interface da calculadora
  risk.js         Regras puras de cálculo e classificação
  styles.css      Identidade visual responsiva
src/
  server.js       Servidor HTTP com cabeçalhos de segurança
```

## Segurança

- O servidor possui uma lista explícita de arquivos publicáveis.
- Métodos HTTP não utilizados são bloqueados.
- Cabeçalhos CSP, anti-enquadramento e `nosniff` são enviados por padrão.
- Valores externos de host, porta e formulário passam por validação.
- A interface usa `textContent` ao apresentar resultados.
- Erros enviados ao cliente não expõem caminhos ou detalhes internos.

## Autor

Pedro Gradowski Martins — Análise e Desenvolvimento de Sistemas.
