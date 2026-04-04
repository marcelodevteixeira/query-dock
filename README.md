<div align="center">
  <img src="https://raw.githubusercontent.com/marcelodevteixeira/imagenswhale/main/imagens/logotransp.png" alt="Query Dock Logo" width="300"/>
  
  # Query Dock
  **O simulador de banco de dados relacional que roda 100% no seu navegador.**
  
  [![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)](https://vitejs.dev/)

  [🔗 Acessar Live Demo](#) <!-- Substitua pelo link da Vercel/Netlify depois -->
</div>

---

## 📖 Case de Estudo

### 🚨 O Problema
O ensino de banco de dados (SQL) em escolas, faculdades e bootcamps frequentemente esbarra em uma barreira técnica frustrante: **a configuração do ambiente**. Professores perdem horas de aula ensinando alunos a instalar servidores locais (MySQL, SQL Server, PostgreSQL), lidar com portas de rede bloqueadas e configurar senhas de root. O foco, que deveria ser a lógica de extração de dados, acaba se perdendo na infraestrutura.

### 💡 A Solução
Desenvolvi o **Query Dock**, um simulador de SGBD (Sistema de Gerenciamento de Banco de Dados) voltado para a educação. Ele roda inteiramente no lado do cliente (Client-side), o que significa que o aluno só precisa abrir um link no navegador para começar a escrever queries complexas. Zero instalações, zero servidores, zero latência de rede.

---

## 🛠️ Tecnologias Escolhidas

* **React & TypeScript:** Escolhidos para criar uma interface altamente reativa e garantir a tipagem estática rigorosa, essencial para construir o motor de processamento SQL sem erros de runtime.
* **Monaco Editor:** O mesmo motor de texto que alimenta o VS Code. Foi integrado para oferecer uma experiência de desenvolvimento profissional, com *syntax highlighting* (realce de sintaxe) nativo para SQL.
* **Tailwind CSS:** Utilizado para componentização rápida e estilização fluida, permitindo a implementação de um sistema robusto de Dark/Light mode.
* **Lucide React:** Biblioteca de ícones moderna e leve para compor a interface.

---

## 🧠 O Maior Desafio Técnico: O Motor SQL em Memória

Como o Query Dock não possui um backend real, o maior desafio de engenharia foi construir o `SqlEngine` — um parser e executor SQL customizado escrito do zero em TypeScript.

Em vez de enviar a query para um servidor, o motor intercepta o texto digitado pelo usuário e realiza o processamento em memória. O motor é capaz de:
1. **Fazer o Parse de Cláusulas Complexas:** Utilizando Expressões Regulares (Regex) avançadas para separar `SELECT`, `FROM`, `WHERE`, `GROUP BY` e `ORDER BY`.
2. **Avaliação Lógica Dinâmica:** Interpretar operadores lógicos (`AND`, `OR`, `IN`, `IS NULL`) e matemáticos.
3. **Simular Relacionamentos (JOINs):** Executar produtos cartesianos e filtragens em memória para simular `INNER JOIN` e `LEFT JOIN` entre arrays de objetos JavaScript.
4. **Funções de Agregação:** Processar agrupamentos de dados e calcular `COUNT`, `SUM`, `AVG`, `MIN` e `MAX` dinamicamente.

> *Construir esse motor exigiu um entendimento profundo de estruturas de dados, manipulação de arrays (map, filter, reduce) e algoritmos de ordenação.*

---

## ✨ Funcionalidades de Destaque

- **Execução Instantânea:** Resultados de queries renderizados em milissegundos.
- **Ambiente Isolado:** Os alunos podem criar tabelas (`CREATE TABLE`), inserir dados (`INSERT INTO`), atualizar (`UPDATE`) e deletar (`DELETE`) sem o risco de quebrar um banco de dados real.
- **Tarefas Compartilháveis:** Professores podem criar exercícios e gerar um link único. Quando o aluno abre o link, o banco de dados é automaticamente populado com o cenário do exercício.
- **Validador de Resultados:** O sistema compara o output da query do aluno com o gabarito esperado pelo professor, validando o exercício automaticamente.
- **Histórico de Execução:** Log completo de sucesso/erro e tempo de execução de cada instrução.

---

## 📸 Demonstração

![Demonstração do Query Dock](link-gif.gif) 
*(link da imagem fazendo um SELECT com JOIN)*

---

## 🚀 Como executar o projeto localmente

Se você deseja rodar o Query Dock na sua máquina, siga os passos abaixo:

```bash
# Clone este repositório
$ git clone https://github.com/marcelodevteixeira/query-dock.git

# Acesse a pasta do projeto
$ cd query-dock

# Instale as dependências
$ npm install

# Execute a aplicação em modo de desenvolvimento
$ npm run dev
