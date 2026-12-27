# Heroes Legacy: arquitetura

RPG 3D mobile em WebGL 2 (Three.js r187), sem etapa de build. Paisagem, pensado para iPhone (gira sozinho quando o aparelho está em pé). Heróis e construções em `js/m`, gerados no Meshy.

| Arquivo | Responsabilidade |
|---|---|
| `js/heroes.js` | **Dados**: classes, elementos, 26 heróis, 25 inimigos. Os textos de habilidade são gerados a partir dos números. |
| `js/campaign.js` | **Dados**: 5 mundos, 50 capítulos, 250 fases, dificuldade, recompensas e 27 cenas. |
| `js/sim.js` | **Batalha**: lógica pura, sem gráficos. Cada herói tem ataque, técnica (`tec`, automática) e especial (com mira). Emite eventos. |
| `js/progress.js` | **Progressão, economia, inventário, invocação, modos e salvamento**. |
| `js/models.js` | **Personagens 3D**: malha com esqueleto montada pelo campo `look`, e animações. |
| `js/world.js` | **Cenários 3D**: hub, 5 mundos, altar e pedestal. |
| `js/fx.js` | **Efeitos**: partículas e magias. |
| `js/views.js` | **Cenas**: hub, herói, invocação e batalha (reproduz os eventos da simulação). |
| `js/engine.js` | Renderizador, retratos 3D, qualidade adaptativa. |
| `js/hud.js`, `js/main.js`, `js/icons.js`, `game.css` | **Interface**. |
| `js/audio.js` | Trilha e efeitos sintetizados. |

## Expandir
- **Novo herói**: um item em `HEROES`. Modelo, retrato, texto e invocação saem dos dados.
- **Nova habilidade**: combine efeitos em `fxs` (`a` alvo, `k` dano, `heal`, `sh` escudo, `st` estado, `en` energia).
- **Dificuldade**: `foeMul` e `enemyLv` em `campaign.js`.
- **Online**: `Sim` é independente de tela e recebe uma semente, então pode ser validada em servidor para PvP real.

- `js/moves.js`: 39 golpes e a sequência de cada herói (`HM`): 3 ataques, técnica, especial, cor, projétil e corrida.
- `js/maps.js`: trilha 3D da campanha (`MapView`) e prévia da fase com inimigos em pedestais (`LineupView`).
