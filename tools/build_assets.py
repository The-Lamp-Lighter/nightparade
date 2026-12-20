#!/usr/bin/env python3
"""Recorta e empacota a arte do Ninja Adventure (pixel-boy, CC0) para o Night Parade.
Saída: build/assets.json  {nome: {"u": dataURL, "fw":..,"fh":..}}"""
import os, base64, io, json, os, sys
from PIL import Image

PK = os.environ.get('NINJA_PACK','ninja-adventure')
OUT = os.path.join(os.path.dirname(__file__), '..', 'build')
os.makedirs(OUT, exist_ok=True)
A = {}

def img(p):
    return Image.open(os.path.join(PK, p)).convert('RGBA')

def trim(im):
    b = im.getbbox()
    return im.crop(b) if b else im

def put(name, im, fw=None, fh=None):
    buf = io.BytesIO(); im.save(buf, 'PNG')
    d = {'u': 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()}
    if fw: d['fw'] = fw; d['fh'] = fh or im.height
    A[name] = d
    return im

# ---------- personagens (heróis e inimigos humanoides): folha 4 colunas (baixo,cima,esq,dir) x 7 linhas ----------
CHARS = ['NinjaRed', 'Monk', 'NinjaBlue', 'SorcererBlack', 'NinjaMageOrange', 'FighterRed', 'NinjaThunder',
         'NinjaWater', 'Princess', 'Master', 'Inspector', 'OldWoman', 'Hunter', 'NinjaBomb', 'NinjaEskimo',
         'NinjaLeaf', 'Skeleton', 'NinjaMasked', 'GoldStatue', 'MaskFrog', 'KnightGold', 'SamuraiBlue',
         # inimigos humanoides
         'Tengu', 'Tengu2', 'DemonRed', 'DemonGreen', 'NinjaDark', 'Vampire', 'SkeletonDemon']
for c in CHARS:
    put('c_' + c, img(f'Actor/Character/{c}/SpriteSheet.png'), 16, 16)
    put('f_' + c, img(f'Actor/Character/{c}/Faceset.png'))

# ---------- monstros: 4x4 ----------
MONS = ['Spirit', 'Spirit2', 'KappaGreen', 'KappaRed', 'LanternRed', 'LanternGreen', 'Mushroom', 'Racoon',
        'BlueBat', 'SpiderRed', 'SpiderYellow', 'Flam2', 'Flam', 'Beast2', 'Mouse', 'Octopus', 'Larva2',
        'Slime', 'Slime3', 'Bamboo', 'Axolot', 'Eye', 'Snake', 'Mollusc', 'Owl', 'FishRed', 'Fish', 'SkullBlue',
        'Reptile', 'Cyclope', 'GoldRacoon', 'Butterfly', 'Mole2', 'Panda', 'Skull', 'Eye2', 'Beast']
for m in MONS:
    d = f'Actor/Monster/{m}/'
    f = 'SpriteSheet.png' if os.path.exists(os.path.join(PK, d, 'SpriteSheet.png')) else [x for x in os.listdir(os.path.join(PK, d)) if 'Face' not in x and x.endswith('.png')][0]
    put('m_' + m, img(d + f), 16, 16)
    if os.path.exists(os.path.join(PK, d, 'Faceset.png')):
        put('f_' + m, img(d + 'Faceset.png'))

# ---------- chefes: tiras horizontais ----------
BOSS = {'GiantBamboo': ('Idle.png', 62), 'TenguRed': ('Idle.png', 82), 'TenguBlue': ('Idle.png', 68),
        'GiantFrog': ('Idle40x40.png', 40), 'GiantFrog2': ('Idle.png', 40), 'GiantRacoon': ('Idle.png', 60),
        'GiantRacoonGold': ('Idle.png', 60), 'GiantBlueSamurai': ('Idle.png', 96), 'GiantRedSamurai': ('Idle.png', 96),
        'DemonCyclop': ('Idle.png', 50), 'DemonCyclop2': ('Idle.png', 50), 'GiantSlime': ('Idle.png', 62),
        'GiantSlime2': ('Idle.png', 62), 'SquidGreen': ('Idle.png', 76), 'SquidRed': ('Idle.png', 76),
        'GiantFlam': ('Idle.png', 50), 'GiantSpirit': ('Idle.png', 50), 'GiantBamboo2': ('Idle.png', 62)}
for b, (f, fw) in BOSS.items():
    im = img(f'Actor/Boss/{b}/{f}')
    put('b_' + b, im, fw, im.height)
    put('f_' + b, img(f'Actor/Boss/{b}/Faceset.png'))

# ---------- efeitos ----------
FX = {'slash': ('FX/Slash/SpriteSheetSlash02.png', 66), 'slashBig': ('FX/Slash/SpriteSheetCircular.png', 54),
      'arc': ('FX/Slash/SpriteSheetArc.png', 38), 'cut': ('FX/Attack/SlashCurved/SpriteSheet.png', 32),
      'explosion': ('FX/Elemental/Explosion/SpriteSheet.png', 40), 'thunder': ('FX/Elemental/Thunder/SpriteSheet.png', 20),
      'ice': ('FX/Elemental/Ice/SpriteSheet.png', 32), 'plant': ('FX/Elemental/Plant/SpriteSheet.png', 30),
      'rockspike': ('FX/Elemental/RockSpike/SpriteSheet.png', 54), 'water': ('FX/Elemental/Water/SpriteSheet.png', 40),
      'flam': ('FX/Elemental/Flam/SpriteSheet.png', 25), 'smoke': ('FX/Smoke/Smoke/SpriteSheet.png', 32),
      'smokeC': ('FX/Smoke/SmokeCircular/SpriteSheet.png', 20), 'spirit': ('FX/Magic/Spirit/SpriteSheet.png', 32),
      'spiritB': ('FX/Magic/Spirit/SpriteSheetBlue.png', 32), 'circleW': ('FX/Magic/Circle/SpriteSheetWhite.png', 32),
      'circleO': ('FX/Magic/Circle/SpriteSheetOrange.png', 32), 'spark': ('FX/Magic/Spark/SpriteSheet.png', 30),
      'aura': ('FX/Magic/Aura/SpriteSheet.png', 25), 'shieldY': ('FX/Magic/Shield/SpriteSheetYellow.png', 24),
      'boost': ('FX/Magic/Boost/SpriteSheet.png', 53),
      'fireball': ('FX/Projectile/Fireball.png', 16), 'energy': ('FX/Projectile/EnergyBall.png', 16),
      'bigenergy': ('FX/Projectile/BigEnergyBall.png', 24), 'shuriken': ('FX/Projectile/Shuriken.png', 16),
      'bigshuriken': ('FX/Projectile/BigShuriken.png', 23), 'canon': ('FX/Projectile/CanonBall.png', 16),
      'icespike': ('FX/Projectile/IceSpike.png', 16), 'plantspike': ('FX/Projectile/PlantSpike.png', 24),
      'rock': ('FX/Projectile/SpriteSheetRock.png', 16), 'shurikenM': ('FX/Projectile/ShurikenMagic.png', 16)}
for k, (p, fw) in FX.items():
    im = img(p)
    if im.width % fw:
        print('aviso: largura', k, im.size, fw, file=sys.stderr)
    put('x_' + k, im, fw, im.height)
put('x_kunai', img('FX/Projectile/Kunai.png'))
put('x_arrow', img('FX/Projectile/Arrow.png'))
put('x_bigkunai', img('FX/Projectile/BigKunai.png'))
# partículas
for k, fw in [('Leaf', 9), ('LeafPink', 9), ('Snow', 8), ('Spark', 7), ('Fire', 12), ('Rock', 16), ('Vase', 14), ('Grass', 12)]:
    im = img(f'FX/Particle/{k}.png'); put('p_' + k, im, fw if im.width % fw == 0 else im.height, im.height)

# ---------- itens ----------
ITEMS = {'onigiri': 'Items/Food/Onigiri.png', 'sushi': 'Items/Food/Sushi.png', 'tea': 'Items/Food/TeaLeaf.png',
         'lifepot': 'Items/Potion/LifePot.png', 'heart': 'Items/Potion/Heart.png', 'bomb': 'Items/Projectile/Bomb.png',
         'hourglass': 'Items/Object/Hourglass.png', 'charm': 'Items/Gear/Charm.png', 'coin': 'Items/Treasure/GoldCoin.png',
         'silver': 'Items/Treasure/SilverCoin.png', 'chest': 'Items/Treasure/LittleTreasureChest.png',
         'bigchest': 'Items/Treasure/BigTreasureChest.png', 'coins': 'Items/Treasure/Coin2.png',
         'moneybag': 'Items/Object/MoneyBag.png', 'dice': 'Items/Object/Dice 6.png', 'lotus': 'Items/Gear/Lotus.png',
         'gemG': 'Items/Resource/GemGreen.png', 'gemR': 'Items/Resource/GemRed.png', 'gemP': 'Items/Resource/GemPurple.png',
         'gemY': 'Items/Resource/GemYellow.png', 'scroll': 'Items/Scroll/Scroll.png', 'star': 'Items/Object/StarQube.png',
         'goldmochi': 'Items/Food/GoldMochi.png', 'yakitori': 'Items/Food/Yakitori.png', 'meat': 'Items/Food/Meat.png',
         'gourd': 'Items/Object/Gourd.png', 'iheart': 'Ui/Receptacle/IconHeart.png'}
for k, p in ITEMS.items():
    im = img(p)
    if k == 'chest': put('i_' + k, im, 16, 16)
    elif k == 'coins': put('i_' + k, im, 10, 10)
    else: put('i_' + k, im)

# ---------- ícones 24x24 ----------
SK = 'Ui/Skill Icon/'
ICONS = {'katana': 'Spell/Cut', 'ofuda': 'Items & Weapon/Scroll', 'sino': 'Job & Action/Sing',
         'shuriken': 'Items & Weapon/Shuriken', 'kasa': 'Spell/Counter', 'chochin': 'Spell/OrbFire',
         'daruma': 'Spell/RockSpike', 'raijin': 'Spell/BookThunder', 'koi': 'Spell/OrbWater', 'cha': 'Job & Action/Potion',
         'kitsune': 'Spell/Fireball', 'maneki': 'Items & Weapon/Money', 'kunai': 'Items & Weapon/Kunai',
         'bomba': 'Spell/Explosion', 'gelo': 'Spell/BookIce', 'folha': 'Spell/BookPlant',
         'vigor': 'Spell/DefenseUpgrade', 'forca': 'Spell/AttackUpgrade', 'sandalia': 'Items & Weapon/Boot',
         'ima': 'Items & Weapon/Hook', 'armadura': 'Items & Weapon/Armor', 'foco': 'Spell/Upgrade',
         'alcance': 'Spell/MagicWeapon', 'multi': 'Spell/Permutation', 'regen': 'Spell/Heal', 'sorte': 'Spell/LuckUpgrade',
         'gold': 'Items & Weapon/Ring', 'moon': 'Meteo/Moon', 'sun': 'Meteo/Sun', 'dice': 'Spell/Alchemy',
         'fenix': 'Spell/Necromancy', 'death': 'Spell/Death', 'vision': 'Spell/Vision', 'orbL': 'Spell/OrbLight',
         'orbD': 'Spell/OrbDarkness', 'amulet': 'Items & Weapon/Amulet', 'helmet': 'Items & Weapon/Helmet',
         'guard': 'Items & Weapon/Guard', 'mist': 'Spell/Mist', 'wind': 'Spell/BookWind', 'light': 'Spell/BookLight',
         'dark': 'Spell/BookDarkness', 'rockb': 'Spell/BookRock', 'fireb': 'Spell/BookFire', 'snow': 'Meteo/Snow',
         'rain': 'Meteo/Rain', 'cook': 'Job & Action/Dish', 'tea': 'Job & Action/Cook'}
for k, p in ICONS.items():
    put('ic_' + k, img(SK + p + '.png'))

# ---------- chão ----------
FL = img('Backgrounds/Tilesets/TilesetFloor.png')
def tile(tx, ty, w=1, h=1): return FL.crop((tx * 16, ty * 16, (tx + w) * 16, (ty + h) * 16))
BIOMES = {'sand': (0, 0), 'pink': (11, 0), 'grass': (0, 7), 'dgrass': (11, 7), 'snow': (0, 14), 'dirt': (11, 14)}
for k, (bx, by) in BIOMES.items():
    put(f'g_{k}_base', tile(bx, by + 5))
    det = Image.new('RGBA', (16 * 4, 16))
    for i, (tx, ty) in enumerate([(bx + 1, by + 5), (bx + 2, by + 5), (bx + 3, by + 5), (bx + 4, by + 5)]):
        det.paste(tile(tx, ty), (i * 16, 0))
    put(f'g_{k}_det', det, 16, 16)
    put(f'g_{k}_blob', tile(bx, by, 3, 3))
    put(f'g_{k}_plant', tile(bx, by + 6, 4, 1), 32, 16)

# ---------- decoração ----------
NA = img('Backgrounds/Tilesets/TilesetNature.png')
EL = img('Backgrounds/Tilesets/TilesetElement.png')
HO = img('Backgrounds/Tilesets/TilesetHouse.png')
def cr(src, x, y, w, h): return trim(src.crop((x, y, x + w, y + h)))
DEC = {
 'tree': (NA, 0, 0, 32, 32), 'pine': (NA, 32, 0, 32, 32), 'deadtree': (NA, 64, 0, 32, 32), 'roottree': (NA, 96, 0, 32, 32),
 'snowpine': (NA, 128, 0, 32, 32), 'snowpine2': (NA, 160, 0, 32, 32), 'snowtree': (NA, 192, 0, 32, 32),
 'pinktree': (NA, 224, 0, 32, 32), 'tree2': (NA, 256, 0, 32, 32), 'tree3': (NA, 288, 0, 32, 32),
 'pines': (NA, 0, 32, 64, 48), 'bigtree': (NA, 64, 32, 64, 48), 'bigsnow': (NA, 128, 32, 64, 48), 'bigpink': (NA, 192, 32, 64, 48),
 'deadbig': (NA, 0, 80, 64, 48), 'snowpines': (NA, 64, 80, 64, 48),
 'sakura': (NA, 0, 288, 48, 48), 'oak': (NA, 48, 288, 48, 48), 'whitetree': (NA, 96, 288, 48, 48), 'autumn': (NA, 144, 288, 48, 48),
 'brownpile': (NA, 193, 83, 62, 45), 'greypile': (NA, 257, 83, 62, 45), 'brownrock': (NA, 210, 132, 30, 28),
 'greyrock': (NA, 258, 132, 30, 28), 'stump': (NA, 1, 134, 31, 24), 'stump2': (NA, 33, 134, 31, 24),
 'bamboo': (NA, 176, 128, 16, 46), 'bush': (NA, 0, 160, 16, 16), 'bush2': (NA, 16, 160, 16, 16), 'bush3': (NA, 32, 160, 16, 16),
 'grassA': (NA, 48, 160, 16, 16), 'flowerY': (NA, 0, 176, 16, 16), 'flowerY2': (NA, 16, 176, 16, 16),
 'clover': (NA, 32, 176, 16, 16), 'flowerR': (NA, 48, 176, 16, 16), 'fern': (NA, 64, 176, 16, 16),
 'fern2': (NA, 80, 176, 16, 16), 'daisy': (NA, 96, 176, 16, 16), 'reeds': (NA, 112, 176, 16, 16),
 'boulder': (NA, 0, 194, 32, 30), 'snowboulder': (NA, 32, 194, 32, 30), 'smallsnow': (NA, 64, 194, 16, 16),
 'icerock': (NA, 96, 194, 16, 16), 'leafO': (NA, 0, 226, 16, 14), 'leafB': (NA, 16, 226, 16, 14),
 'berry': (NA, 114, 227, 29, 26), 'berry2': (NA, 146, 227, 29, 26), 'berry3': (NA, 114, 259, 29, 26), 'berry4': (NA, 146, 259, 29, 26),
 'bigrock': (NA, 240, 160, 30, 32), 'bigrockg': (NA, 240, 224, 30, 32), 'cliff': (NA, 272, 160, 64, 32), 'cliffg': (NA, 272, 224, 64, 32), 'pebbles': (NA, 240, 288, 64, 16),
 'pot': (EL, 1, 1, 15, 16), 'pot2': (EL, 17, 0, 15, 16), 'tomb': (EL, 51, 33, 12, 15), 'tomb2': (EL, 66, 32, 13, 16),
 'jizo': (EL, 33, 33, 16, 16), 'tomb3': (EL, 81, 33, 15, 15),
}
for k, (src, x, y, w, h) in DEC.items():
    put('d_' + k, cr(src, x, y, w, h))


# ================= Modo Aventura =================
CHARS2=['Villager','Villager2','Villager3','Woman','OldMan','Child','Samurai','NinjaGreen','NinjaGray','NinjaYellow','Knight','NinjaFire','Shaman']
for c in CHARS2:
    put('c_' + c, img(f'Actor/Character/{c}/SpriteSheet.png'), 16, 16)
    put('f_' + c, img(f'Actor/Character/{c}/Faceset.png'))
RL=img('Backgrounds/Tilesets/TilesetRelief.png')
put('w_face_g', RL.crop((64,0,112,48)))      # paredão de pedra (cinza-esverdeado)
put('w_face_b', RL.crop((64,80,112,128)))    # paredão de terra (marrom)
IF=img('Backgrounds/Tilesets/Interior/TilesetInteriorFloor.png')
put('fl_cobble', IF.crop((192,208,224,240)))
put('fl_temple', IF.crop((176,96,240,160)))
put('fl_sand', IF.crop((0,192,64,256)))
put('fl_tile', IF.crop((176,0,240,64)))
DG=img('Backgrounds/Tilesets/TilesetDungeon.png')
def dt(name,tx,ty): put(name, DG.crop((tx*16,ty*16,tx*16+16,ty*16+16)))
dt('o_lock',0,0);dt('o_plate',0,1);dt('o_plate2',1,1);dt('o_crate',2,1);dt('o_crate2',3,1);dt('o_spikes',4,1);dt('o_grate',5,1)
dt('o_brazOn',2,2);dt('o_brazOff',2,3);dt('o_block',8,3)
for i,(tx,ty) in enumerate([(3,2),(4,2),(5,2),(6,2),(7,2)]): dt(f'o_orb{i}',tx,ty)
put('i_goldkey', img('Items/Treasure/GoldKey.png'));put('i_silverkey', img('Items/Treasure/SilverKey.png'))
put('i_bigchest2', img('Items/Treasure/BigTreasureChest.png'), 16, 14)
put('i_goldcup', img('Items/Treasure/GoldCup.png'))
put('x_arrowp', img('FX/Projectile/Arrow.png'))
for wname in os.listdir(os.path.join(PK,'Items/Weapons')):
    f=os.path.join(PK,'Items/Weapons',wname,'Sprite.png')
    if os.path.exists(f): put('wp_'+wname.replace(' ',''), Image.open(f).convert('RGBA'))
put('x_campfire', img('Backgrounds/Animated/Campfire/SpriteSheet16x16.png').crop((0,0,384,64)), 32, 64)
CA=img('Backgrounds/Tilesets/tileset_camp.png')
put('d_tent', trim(CA.crop((64,0,112,48))));put('d_tent2', trim(CA.crop((112,0,160,48))))
put('d_barrel', trim(CA.crop((48,0,64,32))));put('d_sign', trim(CA.crop((96,80,112,112))));put('d_logs', trim(CA.crop((0,0,48,16))))
put('d_mapscroll', trim(CA.crop((128,80,160,112))))
for k,p2 in [('wind','Spell/BookWind'),('heal2','Spell/Heal'),('shieldI','Items & Weapon/Guard'),('arrow','Items & Weapon/Arrow'),('interact','Job & Action/Interact'),('talk','Job & Action/Talk'),('punch','Job & Action/Punch'),('camo','Spell/Camouflage'),('water2','Spell/WaterCanon'),('orbP','Spell/OrbPlant'),('book','Spell/BookDeath'),('down','Spell/Downgrade'),('boot','Items & Weapon/Boot')]:
    fp=os.path.join(PK,'Ui/Skill Icon',p2+'.png')
    if os.path.exists(fp): put('ic_'+k, Image.open(fp).convert('RGBA'))
    else: print('sem ícone',p2,file=sys.stderr)

# ---------- interface ----------
put('ui_dialog', img('Ui/Dialog/DialogueBoxSimple.png'))
put('ui_choice', img('Ui/Dialog/ChoiceBox.png'))
put('ui_face', img('Ui/Dialog/FacesetBox.png'))


# ---------- vila e cabana: construções e móveis ----------
T='Backgrounds/Tilesets/'
H=T+'TilesetHouse.png';E=T+'TilesetElement.png';B=T+'tileset_bed.png'
VILA={'casa1':(H,0,0,48,48),'casa2':(H,64,0,112,48),'casa3':(H,128,0,176,48),'casa4':(H,192,0,240,48),'loja':(H,256,0,304,48),'casa5':(H,304,0,352,48),
 'oficina':(H,368,0,416,48),'templo':(H,416,0,464,48),'torii':(H,0,80,48,112),'cabana':(H,0,128,48,160),'palhoca':(H,48,128,96,160),
 'iglu':(H,0,176,48,224),'estatua':(H,16,240,48,288),'sapo':(H,48,272,80,304),'pagode':(H,400,128,464,224),'arco':(H,464,320,512,368),
 'barraca':(H,256,256,336,288),'jizo':(H,48,240,80,272),'band1':(H,352,320,368,352),'band2':(H,368,320,384,352),'band3':(H,400,320,416,352),'band4':(H,432,320,448,352)}
for k,(f,x0,y0,x1,y1) in VILA.items():put('vb_'+k,trim(img(f).crop((x0,y0,x1,y1))))
MOV={'cama_v':(B,32,48,80,84),'cama_a':(B,144,48,192,84),'cama_g':(B,112,0,144,48),'futon':(B,0,96,32,144),
 'planta':(E,0,112,16,144),'gaveta':(E,16,112,32,144),'armario':(E,32,112,48,144),'estante':(E,48,112,64,144),'banco':(E,80,112,96,128),
 'comoda':(E,96,112,128,144),'livros':(E,128,112,160,144),'mesa':(E,32,160,80,176),'cadeira':(E,0,144,16,160),'jarro':(E,32,144,48,160),
 'tapete':(E,208,64,256,112),'esteira':(E,192,64,208,96),'poltrona':(E,64,64,96,80),'abajur':(E,96,64,112,80),'banco2':(E,208,16,256,32),
 'vaso':(E,0,80,16,112),'relogio':(E,16,80,32,112),'bau':(E,64,16,80,32),'lareira':(E,96,48,112,64),'globo':(E,0,160,16,176),'bandeira':(E,112,144,128,160)}
for k,(f,x0,y0,x1,y1) in MOV.items():put('hf_'+k,trim(img(f).crop((x0,y0,x1,y1))))

json.dump(A, open(os.path.join(OUT, 'assets.json'), 'w'), separators=(',', ':'))
print(len(A), 'assets', sum(len(v['u']) for v in A.values()) // 1024, 'KB')

if '--preview' in sys.argv:
    from PIL import ImageDraw
    keys = [k for k in A if k.startswith(sys.argv[sys.argv.index('--preview') + 1])]
    ims = []
    for k in keys:
        b = base64.b64decode(A[k]['u'].split(',')[1]); im = Image.open(io.BytesIO(b)).convert('RGBA')
        if A[k].get('fw'): im = im.crop((0, 0, A[k]['fw'], A[k]['fh']))
        ims.append((k, im))
    S = 3; cw = max(i.width for _, i in ims) * S + 6; ch = max(i.height for _, i in ims) * S + 14
    cols = max(1, 1100 // cw); rows = (len(ims) + cols - 1) // cols
    cs = Image.new('RGBA', (cols * cw, rows * ch), (70, 70, 80, 255)); d = ImageDraw.Draw(cs)
    for n, (k, im) in enumerate(ims):
        x, y = (n % cols) * cw, (n // cols) * ch
        cs.alpha_composite(im.resize((im.width * S, im.height * S), 0), (x + 3, y + 12)); d.text((x + 2, y), k[:16], fill='white')
    cs.save('/tmp/preview.png'); print('preview', len(ims))
