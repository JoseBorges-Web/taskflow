# TaskFlow

Aplicação web de gestão e organização pessoal de tarefas, desenvolvida no âmbito do caso prático de desenvolvimento de uma To-Do List interativa e expandida para um planeador semanal e mensal.

## Documentação

- [Planeador semanal](weekly.md)
- [Planeador mensal](monthly.md)
- [Todas as tarefas](all-tasks.md)
- [Experiência de desenvolvimento](experience.md)

## Páginas

| Página | Ficheiro | Descrição |
|---|---|---|
| Esta semana | `index.html` | Planeamento semanal, criação, edição, conclusão, categorias, horários e notas. |
| Este mês | `this-month.html` | Visão mensal das tarefas e navegação no calendário. |
| Todas as tarefas | `all-tasks.html` | Consulta e gestão global das tarefas, com filtros. |

## Tecnologias e recursos

- HTML5 e estrutura semântica
- CSS3
- JavaScript
- Bootstrap 5.3.3 (CDN)
- Font Awesome 6.5.2 (CDN)
- Supabase (autenticação e persistência de dados)

## Estrutura

```text
.
├── index.html
├── this-month.html
├── all-tasks.html
├── css/
│   ├── style.css
│   ├── monthly.css
│   └── all-tasks.css
├── js/
│   ├── script.js
│   ├── monthly.js
│   └── all-tasks.js
└── assets/
    └── imagens/
```

## Nota

A aplicação utiliza o Supabase para autenticação e armazenamento de dados. Para executar o projeto noutro ambiente, é necessário configurar as credenciais e os serviços do Supabase. As instruções de configuração e segurança devem ser consultadas na documentação oficial do Supabase.
