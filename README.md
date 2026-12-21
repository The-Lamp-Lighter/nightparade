# Night Parade

Jogo para celular, offline, em pixel art, com dois modos.
Ninjas, monges e magos enfrentam o desfile dos cem demônios do folclore japonês.

**Enxame**: sobrevivência contra hordas, com melhorias a cada nível.

**Aventura** (desde a 1.2.0, em 3D desde a 1.3.0): masmorras geradas a cada partida, no estilo dungeon crawler, em 2.5D: os personagens, árvores e objetos são "cartões" com a arte do pacote num palco 3D com luz de tochas, sombras e pós-efeitos (brilho, desfoque nas bordas, vinheta, cor por bioma), feito com three.js.

**Idiomas** (desde a 1.6.0): português, inglês e espanhol. Na primeira abertura o jogo pergunta o idioma (já marcando o do celular), e dá para trocar em Opções. O texto do jogo continua escrito em português no código; o `src/i18n.js` traduz o que aparece na tela usando as tabelas `tools/i18n_*.txt` (cada linha: número ou texto em português | inglês | espanhol). Para traduzir um texto novo, rode `npm i acorn acorn-walk` uma vez e depois `python3 tools/extract_text.py` (lista os textos que ainda não estão nas tabelas) e acrescente a linha em `tools/i18n_x.txt`.
- 8 missões de história + 2 missões secretas (achadas por pedaços de mapa)
- enigmas: braseiros, placas de pressão, esferas na ordem do mural, chave e porta trancada
- salas secretas atrás de paredes rachadas ou alavancas, baús comuns, grandes e dourados
- emboscadas, lanternas que geram inimigos, aldeões para libertar e um guardião em cada missão
- armas corpo a corpo, arcos, armaduras e artefatos em 3 raridades (Comum, Raro, Único)
- encantamentos com pontos de nível, mercador, mapa da masmorra e 10 níveis de Ameaça por missão

- partidas de 10 minutos: chefes aos 4 e aos 8 minutos, e a noite acaba no amanhecer
- Modo Infinito separado, com escolha de mundo, dificuldade e herói
Enxame:
- 22 heróis (4 iniciais, 18 para liberar por progresso, conquistas ou moedas)
- 16 armas, cada uma com 5 níveis e uma evolução
- 8 mundos, 18 chefes, 35 tipos de inimigos, com colisão nos objetos do mapa
- perfis (até 3 no aparelho) com nível de conta, títulos, molduras e 27 conquistas
- dificuldades por fases da lua sem limite e desafio do dia

Arte, música e efeitos sonoros: **Ninja Adventure**, de Pixel-boy e AAA, licença CC0
(https://pixel-boy.itch.io/ninja-adventure-asset-pack).

## Pastas

| Pasta | O que é |
| --- | --- |
| `game/` | O jogo pronto. É daqui que o app baixa as atualizações. |
| `src/game.html` | O código do jogo (edite aqui). |
| `src/splash.js`, `src/splash_art.js` | Abertura da F4RS1DE // 0: a logo vetorizada (gerada por `tools/make_splash_art.py` a partir do PNG da logo) é carimbada sobre o mapa topográfico e a noite cai com o sino. Toque ou voltar pula; não aparece em testes automáticos, salvo com `?splash=1`. |
| `src/i18n.js`, `tools/i18n_*.txt` | Troca de idioma e as traduções (inglês e espanhol). |
| `src/adv_*.js`, `src/adv3d.js` | O modo Aventura (dados, gerador de masmorras, jogo, sons, mundo 3D e telas). Entram no jogo pelo `tools/build.py`. |
| `build/three.iife.js` | three.js 0.187 reduzido (gerado de `tools/three-entry.js` com esbuild). |
| `build/` | Arte, sons, músicas e fonte já recortados do pacote. |
| `tools/` | Scripts que montam o jogo e o ícone. |
| `app/` | O aplicativo Android (Capacitor) que roda o jogo e busca atualizações. |
| `icon/` | O ícone em 512 px. |
| `version.json` | Número da versão do jogo e do APK. |

## Como as atualizações funcionam

1. O APK já traz uma cópia do jogo, então funciona sem internet desde a primeira vez.
2. Sempre que abre com internet, o app lê `game/version.json` deste repositório.
3. Se a versão for mais nova, baixa só os arquivos que mudaram e mostra
   "Atualização pronta" no menu. Um toque reinicia já na versão nova.

### Publicar uma atualização do jogo

1. Edite `src/game.html`.
2. Em `version.json`, aumente `"version"` (por exemplo `1.0.0` → `1.0.1`) e escreva o que mudou em `"notes"`.
3. Rode `python3 tools/build.py` (gera a pasta `game/`).
4. Envie para o GitHub (commit + push na branch `main`). Pronto: os celulares recebem na próxima vez que abrirem o jogo com internet.

O app procura as atualizações em
`https://raw.githubusercontent.com/The-Lamp-Lighter/nightparade/main/game/`
(definido em `app/www-src/index.html`, no `CONFIG.remote`). Se o repositório mudar de nome,
troque ali e gere um APK novo. O GitHub pode levar uns 5 minutos para entregar arquivos recém-enviados.

### Quando precisa de um APK novo

Só quando mudar algo na pasta `app/` (ícone, nome, permissões, o carregador).
Nesse caso aumente também `"apk"` em `version.json` (por exemplo 2 → 3). O GitHub gera o APK
sozinho (aba **Actions**) e publica em **Releases**; o jogo avisa no menu que há um app novo.

## Primeira vez

1. Crie no GitHub o repositório **nightparade** na sua conta (`The-Lamp-Lighter`), público.
   Se usar outro nome, troque o endereço em `app/www-src/index.html` (linha `remote:`) e `apkUrl` em `version.json`.
2. Envie todos estes arquivos para a branch `main`.
3. Abra a aba **Actions**, escolha **Gerar APK** e clique em **Run workflow**.
4. Em alguns minutos o `NightParade.apk` aparece em **Releases**. Baixe no celular e instale
   (o Android pede para permitir instalar apps de fora da Play Store).

O APK é assinado com uma chave de teste fixa (`app/android/app/np-debug.keystore`), para que cada
APK novo instale por cima do anterior sem perder o progresso. Serve bem para jogar e distribuir
entre amigos. Para publicar na Play Store, crie uma chave própria e use `assembleRelease`
com as variáveis `NP_KEYSTORE`, `NP_STORE_PASSWORD`, `NP_KEY_ALIAS` e `NP_KEY_PASSWORD`.

## Remontar a arte (opcional)

Só é preciso se quiser trocar sprites, sons ou músicas. Baixe o pacote Ninja Adventure, descompacte
como `ninja-adventure/` na raiz e rode:

```
pip install pillow numpy scipy fonttools
python3 tools/build_assets.py
python3 tools/build_audio.py      # precisa do ffmpeg
python3 tools/fix_font.py
python3 tools/make_icon.py
python3 tools/build.py
```
