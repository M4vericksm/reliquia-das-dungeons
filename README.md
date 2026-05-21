# ⚔️ Relíquia das Dungeons

<div align="center">

![Processing](https://img.shields.io/badge/Processing-4.x-006699?style=for-the-badge&logo=processingfoundation&logoColor=white)
![Java](https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20Mac%20%7C%20Linux-lightgrey?style=for-the-badge)
![License](https://img.shields.io/badge/License-Acadêmico-blueviolet?style=for-the-badge)

**Jogo de ação top-down feito em Processing/Java.**  
Explore três salas sombrias, derrote monstros, colete a chave e recupere a relíquia perdida!

</div>

---

## 🌐 Jogar Online

A versão web do jogo está preparada para GitHub Pages:

🎮 **[Jogar Relíquia das Dungeons no navegador](https://m4vericksm.github.io/reliquia-das-dungeons/)**

Essa versão foi portada para **p5.js**, mantendo a progressão em três salas, inimigos diferentes, boss com projéteis, pistola infinita, corte melee, música e efeitos sonoros sintéticos.

---

## 🎮 Sobre o Jogo

**Relíquia das Dungeons** é um jogo casual de ação com visão top-down, onde o jogador avança por três salas de uma dungeon medieval. Cada sala traz inimigos mais difíceis, obstáculos estratégicos e um clima diferente — até chegar à sala do Guardião e recuperar a relíquia lendária.

O jogo foi desenvolvido inteiramente em **Processing 4** com **Java**, incluindo motor de áudio sintético gerado por código, sem nenhuma biblioteca externa.

---

## 🗺️ Salas

| # | Nome | Inimigos | Destaque |
|---|------|----------|----------|
| 1 | 🟢 Biblioteca Perdida | Perseguidores + Investidor | Sala de introdução |
| 2 | 🟣 Cripta Rubra | Perseguidor, Investidor, Atiradores | Inimigos à distância |
| 3 | 🔵 Sala do Guardião | Boss + Investidor + Atirador | Boss com ataque circular |

---

## 👾 Inimigos

| Tipo | Cor | Comportamento |
|------|-----|---------------|
| **Perseguidor** | Vermelho | Corre direto em direção ao jogador |
| **Investidor** | Laranja | Faz investidas rápidas com recarga |
| **Atirador** | Ciano | Mantém distância e dispara projéteis |
| **Chefe (Boss)** | Accent da sala | Orbita, dispara leque e anel de projéteis |

---

## 🕹️ Controles

| Tecla | Ação |
|-------|------|
| `W` `A` `S` `D` ou `↑ ↓ ← →` | Mover o personagem |
| `Espaço` | Disparar pistola (balas infinitas) |
| `F` | Ataque melee com corte de energia |
| `R` | Reiniciar a partida |

---

## ✨ Mecânicas Implementadas

- 🏠 **3 salas** com progressão de dificuldade e paletas visuais distintas
- 🤖 **4 tipos de inimigos**: perseguidor, investidor, atirador e chefe
- 💀 **Boss** com disparos direcionais e ataque circular em anel
- ⚡ **Ataque melee** com hitbox direcional e efeito visual de corte de energia
- 🔫 **Pistola** com balas infinitas causando o dobro do dano do melee
- ❤️ **Sistema de vida** com 6 corações e regeneração ao avançar de sala
- 🔑 **Chave e portal**: derrote todos os inimigos → pegue a chave → entre no portal
- 🔊 **Áudio sintético** gerado por código (música de fundo + SFX procedural)
- 💥 **Partículas, screen shake** e barras de vida em tempo real
- 🎨 **Tochas animadas**, sombras suaves e efeitos de brilho no portal

---

## 🚀 Como Executar

### Pré-requisitos

- [Processing 4](https://processing.org/download) instalado

### Passo a passo

```bash
# 1. Clone o repositório
git clone https://github.com/M4vericksm/reliquia-das-dungeons.git

# 2. Abra a pasta no Processing
#    File > Open > selecione ReliquiaDasDungeons/ReliquiaDasDungeons.pde

# 3. Clique em Run (▶)
```

> **Nota:** O Processing 4 já vem com Java embutido — não é necessário instalar o JDK separadamente.

---

## 📁 Estrutura do Projeto

```
reliquia-das-dungeons/
├── ReliquiaDasDungeons/
│   └── ReliquiaDasDungeons.pde   # Código-fonte completo do jogo
├── docs/
│   ├── relatorio-reliquia-das-dungeons.pdf
│   ├── manual-reliquia-das-dungeons-impressao.pdf
│   └── manual-reliquia-das-dungeons-impressao.docx
└── README.md
```

---

## 👥 Equipe

| Nome | Matrícula |
|------|-----------|
| Gabriel Jerônimo | 01713573 |
| Hian Vinicius | 01704018 |
| Jonathas Gabriel | 01710785 |
| Maverick Martins | 01705485 |

---

## 🛠️ Tecnologias

- **Processing 4** — motor de renderização e loop de jogo
- **Java** (via Processing) — lógica, física e colisões
- **javax.sound.sampled** — motor de áudio sintético via PCM
- **GitHub** — versionamento e entrega

---

## 📄 Documentação

Os arquivos de documentação estão na pasta `docs/`:

- 📋 [`relatorio-reliquia-das-dungeons.pdf`](docs/relatorio-reliquia-das-dungeons.pdf) — Relatório técnico do projeto
- 📖 [`manual-reliquia-das-dungeons-impressao.pdf`](docs/manual-reliquia-das-dungeons-impressao.pdf) — Manual do jogador

---

<div align="center">

Feito com ❤️ para a disciplina de Programação — 2025

</div>
