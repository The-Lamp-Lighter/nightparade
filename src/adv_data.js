/* ===================================================================
   MODO AVENTURA — dados: missões, equipamentos, encantamentos
   =================================================================== */
const RAR=[{n:'Comum',c:'#e8e0d0',g:'white'},{n:'Raro',c:'#5ac8ff',g:'cyan'},{n:'Único',c:'#ffb83a',g:'gold'}];
/* armas corpo a corpo: dmg por golpe, cd entre golpes, alcance, abertura do arco, golpes no combo */
const MELEE={
 katana:{n:'Katana',ic:'wp_Katana',dmg:9,cd:.3,rg:24,arc:1.9,combo:3,d:'Rápida e equilibrada. O 3º golpe empurra.'},
 espada:{n:'Espada',ic:'wp_Sword2',dmg:11,cd:.38,rg:24,arc:2,combo:3,d:'Golpes firmes em arco largo.'},
 ninjaku:{n:'Ninjatō Duplo',ic:'wp_Ninjaku',dmg:6,cd:.2,rg:20,arc:1.7,combo:4,d:'Ataques muito rápidos.'},
 sai:{n:'Sai',ic:'wp_Sai',dmg:5,cd:.16,rg:18,arc:1.4,combo:4,crit:.12,d:'Velocíssimo, com chance de crítico.'},
 lanca:{n:'Lança',ic:'wp_Lance',dmg:10,cd:.44,rg:38,arc:.75,combo:2,d:'Longo alcance em linha reta.'},
 machado:{n:'Machado',ic:'wp_Axe',dmg:16,cd:.62,rg:26,arc:2.6,combo:2,knock:1.6,d:'Lento, pesado e largo.'},
 martelo:{n:'Martelo',ic:'wp_Hammer',dmg:22,cd:.85,rg:28,arc:6.3,combo:1,knock:2,stun:.6,d:'Golpe em volta de si que atordoa.'},
 montante:{n:'Espada Grande',ic:'wp_BigSword',dmg:18,cd:.66,rg:31,arc:2.4,combo:2,d:'Corte amplo e poderoso.'},
 murasame:{n:'Murasame',ic:'wp_Katana',base:'katana',uniq:1,ench:['fogo'],d:'Katana amaldiçoada que queima.'},
 presa:{n:'Presa Noturna',ic:'wp_NightFang',base:'sai',uniq:1,ench:['vampiro'],d:'Rouba a vida a cada abate.'},
 celeste:{n:'Lança Celeste',ic:'wp_Lance2',base:'lanca',uniq:1,ench:['rajada'],d:'Raios saltam do golpe.'},
 raijin:{n:'Martelo de Raijin',ic:'wp_Hammer',base:'martelo',uniq:1,ench:['rajada','empurrao'],d:'Trovão a cada pancada.'},
 lua:{n:'Rapieira da Lua',ic:'wp_Rapier',base:'ninjaku',uniq:1,ench:['critico'],d:'Golpes certeiros sob a lua.'},
 cetro:{n:'Cetro Espiritual',ic:'wp_MagicWand',base:'espada',uniq:1,ench:['gelo'],d:'Congela o que toca.'}
};
const RANGED={
 arco:{n:'Arco',ic:'wp_Bow',dmg:10,cd:.55,sp:230,proj:'arrow',d:'Flechas certeiras.'},
 arcolongo:{n:'Arco Longo',ic:'wp_Bow2',dmg:18,cd:.95,sp:280,proj:'arrow',pierce:1,d:'Lento, forte e atravessa.'},
 kunai:{n:'Kunais',ic:'wp_Ninjaku',dmg:7,cd:.32,sp:250,proj:'kunai',d:'Arremesso rápido.'},
 shuriken:{n:'Shuriken',ic:'ic_shuriken',dmg:6,cd:.42,sp:200,proj:'shuri',bounce:2,d:'Ricocheteia entre inimigos.'},
 corvo:{n:'Arco do Corvo',ic:'wp_Bow2',base:'arcolongo',uniq:1,ench:['multi'],d:'Três flechas de uma vez.'},
 fantasma:{n:'Kunai Fantasma',ic:'wp_Ninjaku',base:'kunai',uniq:1,ench:['perfura'],d:'Atravessa tudo.'}
};
/* armaduras mudam a aparência: spr null = o herói escolhido */
const ARMOR={
 traje:{n:'Traje de Viagem',spr:null,hp:0,def:0,spd:.05,d:'Leve. +5% de velocidade.'},
 samurai:{n:'Armadura Samurai',spr:'Samurai',hp:30,def:.15,d:'Resistente. 15% menos dano.'},
 monge:{n:'Manto do Monge',spr:'Monk2',hp:15,def:.05,pot:.3,d:'A poção recarrega 30% mais rápido.'},
 sombra:{n:'Veste das Sombras',spr:'NinjaGray',hp:5,def:0,spd:.12,roll:.3,d:'+12% de velocidade e rolamento rápido.'},
 xama:{n:'Túnica do Xamã',spr:'Shaman',hp:10,def:.05,art:.2,d:'Artefatos recarregam 20% mais rápido.'},
 cavaleiro:{n:'Armadura de Cavaleiro',spr:'Knight',hp:45,def:.22,spd:-.05,d:'Muito resistente, um pouco lenta.'},
 dourada:{n:'Armadura Dourada',spr:'KnightGold',base:'cavaleiro',uniq:1,ench:['sorte'],d:'Brilha e atrai moedas.'},
 fogo:{n:'Manto de Fogo',spr:'NinjaFire',base:'sombra',uniq:1,ench:['brasa'],d:'Queima quem chega perto.'}
};
/* artefatos (3 espaços, recarga em segundos) */
const ARTS={
 cura:{n:'Lanterna de Cura',ic:'heal2',cd:18,d:'Cura você aos poucos numa área.'},
 fogo:{n:'Bomba de Fogo',ic:'bomba',cd:10,d:'Explosão de fogo em volta de você.'},
 trovao:{n:'Tambor do Trovão',ic:'raijin',cd:12,d:'Cinco raios caem nos inimigos.'},
 sino:{n:'Sino do Templo',ic:'sino',cd:10,d:'Empurra e atordoa tudo em volta.'},
 gelo:{n:'Cristal de Gelo',ic:'gelo',cd:14,d:'Congela os inimigos próximos.'},
 vento:{n:'Sandálias do Vento',ic:'boot',cd:12,d:'Velocidade +80% por 4 segundos.'},
 raposa:{n:'Espírito Raposa',ic:'kitsune',cd:20,d:'Três chamas giram em volta de você.'},
 fuma:{n:'Fūma Gigante',ic:'kasa',cd:8,d:'Uma shuriken enorme vai e volta.'},
 escudo:{n:'Amuleto de Ferro',ic:'shieldI',cd:16,d:'Recebe 60% menos dano por 5 segundos.'},
 moedas:{n:'Chuva de Moedas',ic:'maneki',cd:12,d:'Uma moeda gigante cai e explode.'},
 aliados:{n:'Clã das Sombras',ic:'orbD',cd:30,d:'Dois ninjas lutam ao seu lado.'}
};
/* encantamentos: valores por nível 1..3 */
const ENCH={
 afiado:{n:'Afiado',s:'melee',v:[.12,.24,.36],d:v=>`+${Math.round(v*100)}% de dano`},
 rajada:{n:'Rajada',s:'melee',v:[.12,.2,.28],d:v=>`${Math.round(v*100)}% de chance de raio em cadeia`},
 vampiro:{n:'Vampiro',s:'melee',v:[3,6,9],d:v=>`Cura ${v} de vida a cada abate`},
 fogo:{n:'Fogo',s:'melee',v:[.25,.4,.55],d:v=>`Queima o alvo (${Math.round(v*100)}% do dano por segundo)`},
 gelo:{n:'Gelo',s:'melee',v:[1,1.6,2.2],d:v=>`Deixa lento por ${v}s`},
 empurrao:{n:'Empurrão',s:'melee',v:[.5,1,1.5],d:v=>`Empurra ${Math.round(v*100)}% mais`},
 critico:{n:'Crítico',s:'melee',v:[.1,.16,.22],d:v=>`${Math.round(v*100)}% de chance de dano triplo`},
 multi:{n:'Disparo Triplo',s:'ranged',v:[.3,.55,.8],d:v=>`${Math.round(v*100)}% de chance de 3 projéteis`},
 perfura:{n:'Perfuração',s:'ranged',v:[1,2,3],d:v=>`Atravessa ${v} inimigo${v>1?'s':''}`},
 explosivo:{n:'Explosivo',s:'ranged',v:[.25,.4,.55],d:v=>`Explode ao acertar (${Math.round(v*100)}% do dano)`},
 rapido:{n:'Recarga Rápida',s:'ranged',v:[.15,.25,.35],d:v=>`Atira ${Math.round(v*100)}% mais rápido`},
 vida:{n:'Vitalidade',s:'armor',v:[15,30,45],d:v=>`+${v} de vida`},
 veloz:{n:'Veloz',s:'armor',v:[.06,.12,.18],d:v=>`+${Math.round(v*100)}% de velocidade`},
 recarga:{n:'Recarga',s:'armor',v:[.12,.22,.3],d:v=>`Artefatos ${Math.round(v*100)}% mais rápidos`},
 sorte:{n:'Sorte',s:'armor',v:[.25,.5,.75],d:v=>`+${Math.round(v*100)}% de moedas`},
 pocao:{n:'Alquimia',s:'armor',v:[.2,.35,.5],d:v=>`Poção ${Math.round(v*100)}% mais rápida`},
 espinhos:{n:'Espinhos',s:'armor',v:[.3,.5,.7],d:v=>`Devolve ${Math.round(v*100)}% do dano recebido`},
 brasa:{n:'Brasa',s:'armor',v:[4,7,10],d:v=>`Queima inimigos colados (${v}/s)`}
};
/* missões da jornada (story mode) */
const MISSIONS=[
 {n:'Bosque de Bambu',st:0,floor:'g_dgrass',out:1,dark:0,wall:'#25402b',rim:'#3f6a43',tint:null,mus:'a0',amb:'amb_wind',lvl:1,rooms:8,sides:3,
  steps:['braziers','ambush','boss'],boss:'takeoni',tab:['slime','hitodama','takenoko','kappa','kinoko'],
  intro:'O Desfile dos Cem Demônios despertou e partiu a Lanterna Eterna em oito pedaços. O primeiro fragmento caiu no Bosque de Bambu. Acenda os braseiros antigos para abrir o caminho até o santuário.',
  ally:'Master',deco:['bamboo','pines','tree','bush','fern'],bg:'#1b2e1f'},
 {n:'Vila dos Kappas',st:1,floor:'g_grass',out:1,dark:.55,wall:'#203823',rim:'#3a6440',tint:null,mus:'a1',amb:'amb_river',lvl:3,rooms:9,sides:4,
  steps:['rescue','spawners','boss'],boss:'gamaoyabun',tab:['kappa','axolot','hebi','hitodama','kappa2','chochin'],
  intro:'Os kappas cercaram a vila do arrozal e prenderam os aldeões em jaulas. Liberte os moradores e destrua as lanternas malditas que chamam mais monstros.',
  ally:'OldMan',deco:['reeds','tree2','bush2','clover','daisy'],bg:'#162a1a'},
 {n:'Templo das Folhas',st:2,floor:'fl_temple',out:0,dark:.5,wall:'#2a2018',rim:'#6a4a2a',tint:null,face:'w_face_b',mus:'a2',amb:null,lvl:5,rooms:9,sides:4,
  steps:['key','orbs','boss'],boss:'aosamurai',tab:['chochin','komori','tengu','gaikotsu','hitotsume','kinoko'],
  intro:'Um samurai gigante tomou o Templo das Folhas. Os portões internos estão trancados: ache a chave dourada e resolva o enigma das esferas.',
  deco:['jizo','pot2','stump2'],bg:'#20170f'},
 {n:'Picos Nevados',st:3,floor:'g_snow',out:1,dark:0,wall:'#cfd8e4',rim:'#ffffff',wallTop:'#9eb0c8',tint:null,mus:'a3',amb:'amb_wind',lvl:7,rooms:10,sides:4,
  steps:['plates','spawners','boss'],boss:'kotengu',tab:['slime3','yukihi','komori','fukuro','kamaitachi','tengu2'],
  intro:'Na nevasca, os tengus guardam uma passagem selada por placas de pressão. Pise em todas para abrir o caminho até o ninho do Grande Tengu.',
  deco:['snowpine','snowpine2','snowboulder','icerock'],bg:'#8a98b0'},
 {n:'Gruta do Umibōzu',st:4,floor:'fl_sand',out:0,dark:.6,wall:'#1c2436',rim:'#3a5a7a',tint:'#9ab8d8',face:'w_face_g',mus:'a4',amb:'amb_wave',lvl:9,rooms:10,sides:5,
  steps:['braziers','rescue','boss'],boss:'umibozu',tab:['sakana','funayurei','kappa','katatsumuri','axolot','kamaitachi'],
  intro:'Pescadores desapareceram na gruta à beira-mar. Acenda os braseiros para clarear o caminho e traga os sobreviventes de volta.',
  deco:['boulder','pebbles','greyrock'],bg:'#101a28'},
 {n:'Forja do Vulcão',st:5,floor:'fl_cobble',out:0,dark:.45,wall:'#2a1210',rim:'#8a3a1a',tint:'#ff9a7a',face:'w_face_b',mus:'a5',amb:null,lvl:11,rooms:10,sides:5,
  steps:['orbs','spawners','key','boss'],boss:'akasamurai',tab:['onibi','tokage','hitotsume','kagenin','tengu','oni'],
  intro:'O Samurai Carmesim forja armas para o Desfile dentro do vulcão. Desligue as lanternas malditas e entre na forja.',
  deco:['brownrock','deadtree','brownpile'],bg:'#1e0c08'},
 {n:'Cripta das Lanternas',st:6,floor:'fl_cobble',out:0,dark:.75,wall:'#15121c',rim:'#4a3e5c',tint:null,face:'w_face_g',mus:'a6',amb:null,lvl:13,rooms:11,sides:5,
  steps:['key','braziers','plates','boss'],boss:'obake',tab:['gaikotsu','dokuro','hitodama','gaki','chochin2','kyuketsuki'],
  intro:'Embaixo do cemitério, o Espírito Ancião guarda o sétimo fragmento. A cripta é escura: use as chamas a seu favor.',
  deco:['tomb','tomb2','tomb3','jizo'],bg:'#0c0a12'},
 {n:'Portões de Yomi',st:7,floor:'g_pink',out:0,dark:.6,wall:'#2a0c14',rim:'#8a2a3a',tint:'#c86a7a',face:'w_face_g',mus:'a7',amb:'amb_storm',lvl:15,rooms:12,sides:5,
  steps:['orbs','rescue','spawners','boss'],boss:'akaumibozu',tab:['gaki','medama','onibi','dokuro','kagenin','kyuketsuki','oni2'],
  intro:'O último fragmento está nos Portões de Yomi, guardado pelo Kraken dos Mortos. Restaure a Lanterna Eterna e sele o Desfile de vez.',
  deco:['deadtree','greyrock','tomb','bigrockg'],bg:'#1a0810'},
 /* missões secretas: liberadas por mapas rasgados achados em salas secretas */
 {n:'Covil do Tanuki Dourado',st:1,floor:'fl_tile',out:0,dark:.3,wall:'#3a2a10',rim:'#c8a03a',tint:'#ffe0a0',face:'w_face_b',mus:'a8',amb:null,lvl:8,rooms:9,sides:6,secret:1,
  steps:['key','ambush','boss'],boss:'kinou',tab:['tanuki','kintanuki','kinoko','komori','hebi'],
  intro:'Um mapa rasgado leva ao covil do Rei Tanuki, cheio de ouro. Cuidado: tudo ali é armadilha.',deco:['pot2','berry4'],bg:'#2a1e08'},
 {n:'Jardim das Sakuras Eternas',st:0,floor:'g_grass',out:1,dark:0,wall:'#3a2236',rim:'#c87ab0',wallTop:'#5a3050',tint:null,mus:'a9',amb:'amb_wind',lvl:12,rooms:10,sides:5,secret:1,
  steps:['plates','rescue','boss'],boss:'takeoni2',tab:['kinoko','tengu2','hitodama','kappa2','komori','oni'],
  intro:'Um jardim escondido onde as sakuras nunca caem. Um bambu dourado ancestral protege o lugar.',deco:['sakura','pinktree','bigpink','flowerR'],bg:'#2a1626'}
];
const STORY_END='A Lanterna Eterna brilha de novo. O Desfile dos Cem Demônios recua para as sombras… por enquanto. Os ecos da noite continuam nas Ameaças mais altas.';
const LORE=['Pergaminho: "Quando a lanterna se apagou, cem demônios marcharam em silêncio."','Pergaminho: "Os braseiros antigos respondem a quem carrega coragem."','Pergaminho: "Paredes rachadas guardam segredos. Bata nelas."','Pergaminho: "Nem toda parede é parede. Procure alavancas."','Pergaminho: "O Rei Tanuki esconde seu covil atrás de um mapa rasgado."','Pergaminho: "As esferas obedecem à ordem pintada no mural."','Pergaminho: "Quem cai três vezes volta ao acampamento, mas leva o que achou."'];
/* heróis na Aventura: cada um com sua história, fala e jeito de lutar */
const HERO_LORE={
 akane:{h:'A última guardiã da Lanterna',s:'Akane cresceu no templo onde a Lanterna Eterna ficava acesa. Na noite em que ela se partiu, foi a única que não fugiu. Carrega a culpa de ter cochilado no turno de vigia.',q:'Eu estava de guarda naquela noite. Vou trazer cada pedaço de volta.',w:'Mais um pedaço. A luz está voltando.'},
 daigo:{h:'O monge que nunca levanta a voz',s:'Daigo passou vinte anos em silêncio num mosteiro da montanha. Quebrou o voto só uma vez: para avisar a vila de que os demônios estavam descendo.',q:'Respire. Os demônios temem quem não tem pressa.',w:'Que esta paz dure mais que a anterior.'},
 hotaru:{h:'Rápida como um vaga-lume',s:'Hotaru era mensageira do clã Azul: entregava cartas antes de o remetente terminar de escrevê-las. Agora corre na frente do Desfile para salvar quem ficou para trás.',q:'Chego lá antes deles. Sempre chego.',w:'Viu? Nem suei.'},
 tsukiko:{h:'A onmyōji da lua',s:'Tsukiko lê o céu e escreve talismãs com tinta de luar. Foi ela quem previu a quebra da Lanterna, mas ninguém acreditou numa menina de catorze anos.',q:'As estrelas me disseram o caminho. Os talismãs fazem o resto.',w:'Escrevi isso na noite passada. Exatamente assim.'},
 raiden:{h:'Filho da tempestade',s:'Raiden nasceu durante um trovão e nunca mais ficou parado. Ninguém sabe se a eletricidade vem dele ou das nuvens que o seguem.',q:'Sentiu o cheiro de chuva? Sou eu chegando.',w:'Tempestade passou. Por aqui, pelo menos.'},
 kohaku:{h:'A maga que conversa com o fogo',s:'Kohaku guarda uma brasa da forja do vulcão num potinho. Diz que a chama tem opinião própria e que, às vezes, discute com ela.',q:'Calma, chaminha. Agora você pode queimar à vontade.',w:'A brasa gostou. Eu também.'},
 nami:{h:'A ninja das marés',s:'Nami foi criada por pescadores e aprendeu a nadar antes de andar. Desde que o Umibōzu levou o barco do pai, ela escuta o mar procurando pistas.',q:'O mar devolve tudo o que leva. Às vezes, eu ajudo.',w:'Uma maré a menos de escuridão.'},
 genta:{h:'O lutador da vila do arroz',s:'Genta carregava sacos de arroz de três em três. Quando os kappas invadiram, ele carregou os vizinhos. Fala pouco e come muito.',q:'Hm. Depois disso, bolinho de arroz.',w:'Bolinho de arroz. Agora.'},
 rin:{h:'A princesa que fugiu do castelo',s:'Rin pulou a muralha do palácio na primeira noite do Desfile. Diz que uma princesa que se esconde não merece o título. Leva o tesouro da família para pagar quem a ajuda.',q:'Minha família guardou ouro por séculos. Hoje ele serve para alguma coisa.',w:'Papai vai ficar furioso. Que bom.'},
 ichiro:{h:'O velho mestre do chá',s:'Ichirō treinou metade dos heróis do vale entre uma xícara e outra. Já enfrentou o Desfile uma vez, há cinquenta anos, e jurou não deixar ninguém enfrentá-lo sozinho.',q:'Chá quente, espírito calmo. Vamos.',w:'Muito bem. Agora, o chá.'},
 kuro:{h:'O detetive das sombras',s:'Kuro investigava sumiços na capital quando descobriu que os culpados não eram gente. Anota tudo num caderno que nunca mostra a ninguém.',q:'Pegadas de yokai, rastro de lanterna… já sei onde ele está.',w:'Caso encerrado. Próximo.'},
 obaba:{h:'A sacerdotisa mais velha do vale',s:'Ninguém sabe a idade de Obaba. Ela conhece cada yokai pelo nome e trata a maioria como netos malcriados.',q:'Venham, crianças. A vovó vai botar ordem nisso.',w:'Bem-comportados agora, não é?'},
 hayate:{h:'O caçador da floresta',s:'Hayate vivia sozinho nos bosques e nunca errava uma flecha. Sai da floresta só quando ela está em perigo. Desta vez, saiu correndo.',q:'Fiquem quietos. Eu cuido do resto daqui de longe.',w:'Nenhuma flecha perdida.'},
 bakuha:{h:'A bombista explosiva',s:'Bakuha foi expulsa de três escolas ninja por "excesso de entusiasmo". O Desfile foi a primeira vez que alguém pediu para ela explodir alguma coisa.',q:'Finalmente uma desculpa boa!',w:'BUM! Ops. Foi sem querer. Mentira, foi de propósito.'},
 yuki:{h:'A ninja das neves eternas',s:'Yuki vem dos picos onde a neve nunca derrete. Fala devagar, anda devagar e luta como uma avalanche.',q:'Frio é só uma sensação. Medo também.',w:'Silêncio de neve. Bonito.'},
 midori:{h:'A guardiã das folhas',s:'Midori protege os bosques sagrados e conversa com as árvores. Elas contaram que o Desfile pisou nas raízes mais antigas, e ela não perdoa isso.',q:'As árvores estão olhando. Vamos dar um bom espetáculo.',w:'As folhas estão cantando de novo.'},
 kitsune:{h:'A máscara de raposa',s:'Ninguém viu o rosto de Kitsune. Uns dizem que é uma raposa de verdade, outros que é uma princesa disfarçada. Ela só sorri por trás da máscara.',q:'Hehe. Vamos brincar um pouquinho com eles.',w:'Que divertido. De novo?'},
 hone:{h:'O esqueleto teimoso',s:'Hone morreu numa batalha contra o Desfile há cem anos e simplesmente se recusou a ficar deitado. Ainda acha que está atrasado para o turno de guarda.',q:'Morrer de novo? Já fiz isso. Não gostei.',w:'Meus ossos estalaram de alegria.'},
 kaeru:{h:'O sapo mascarado',s:'Kaeru é um sapo-guerreiro do pântano que usa uma máscara para parecer mais assustador. Não funciona, mas ninguém tem coragem de contar.',q:'Croac! Quero dizer… preparem-se!',w:'Croac de vitória!'},
 musashi:{h:'O samurai errante',s:'Musashi vaga pelo país desafiando os melhores espadachins. Entrou na luta contra o Desfile porque ouviu que o Samurai Carmesim era invencível.',q:'Invencível? Vamos ver.',w:'Nenhum oponente é invencível.'},
 kin:{h:'A estátua dourada',s:'Kin era a estátua da sorte na entrada do templo. Quando a Lanterna se partiu, ela acordou. Anda devagar, brilha muito e atrai moedas como ímã.',q:'Clink. Clink. Hora de trabalhar.',w:'Brilhando como nunca.'},
 arthur:{h:'O cavaleiro de terras distantes',s:'Arthur chegou num navio de além-mar procurando uma lenda sobre uma lanterna que nunca se apaga. Encontrou a lanterna quebrada e decidiu ficar até consertá-la.',q:'Por honra, e pela luz!',w:'A lenda vive mais um dia.'}};
const HERO_ADV={regen:'Recupera vida aos poucos',coin:'Ganha mais moedas',magnet:'Atrai moedas e itens de longe',area:'Golpes corpo a corpo maiores',revive:'Começa com uma vida extra',cd:'Artefatos recarregam mais rápido',xp:'Ganha mais experiência',amt:'Atira uma flecha a mais'};
