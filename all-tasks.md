# TaskFlow — Todas as tarefas

**Página:** `all-tasks.html`  
**Estilos:** `css/all-tasks.css`  
**JavaScript:** `js/all-tasks.js`

## Finalidade

Esta página permite consultar as tarefas num espaço central, sem depender da apresentação por semana ou mês.

## Funcionalidades

A página disponibiliza a consulta e gestão global das tarefas, incluindo funcionalidades de filtragem e operações sobre tarefas de acordo com o código implementado.

## Organização do código

- `all-tasks.html`: estrutura da interface.
- `css/all-tasks.css`: estilos específicos.
- `js/all-tasks.js`: lógica da página, interações e acesso aos dados.

## Segurança e dados

A filtragem visual e as consultas do frontend não substituem a proteção da base de dados. O isolamento entre utilizadores deve ser garantido e testado através das políticas de Row Level Security (RLS) do Supabase.
