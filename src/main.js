import OBR, { buildImage, buildLine } from "@owlbear-rodeo/sdk";
import "./style.css";

const EXTENSION_ID = "com.animadversio.owlbear";
const APP_VERSION = "0.5.17";
const META_KEY = `${EXTENSION_ID}/character`;
const COMBAT_KEY = `${EXTENSION_ID}/combat`;
const LABEL_KEY = `${EXTENSION_ID}/label`;
const CONDITION_ICON_KEY = `${EXTENSION_ID}/condition-icon`;
const COMBAT_LINK_KEY = `${EXTENSION_ID}/combat-link`;
const SETTINGS_KEY = `${EXTENSION_ID}/settings`;
const PLAYER_PROFILE_KEY = `${EXTENSION_ID}/player-profile`;
const BROADCAST_CHANNEL = `${EXTENSION_ID}/rolls`;
const LOCAL_KEY = `${EXTENSION_ID}/local-sheet`;
const UI_PREF_KEY = `${EXTENSION_ID}/ui-preferences`;
const LOCAL_VIEW_PREF_KEY = `${EXTENSION_ID}/local-view-preferences`;
const HOVER_TOOL_ID = `${EXTENSION_ID}/inspect-token`;
const HOVER_MODE_ID = `${HOVER_TOOL_ID}/hover`;
const COMBAT_LINK_TOOL_ID = `${EXTENSION_ID}/combat-links`;
const COMBAT_LINK_MODE_ID = `${COMBAT_LINK_TOOL_ID}/draw`;
const HISTORY_DEFAULT_LIMIT = 100;
const RECENT_ROLL_LIMIT = 20;
const COMBAT_LOG_LIMIT = 20;
const PLAYER_ROLL_COOLDOWN_MS = 1500;
const MAX_PORTRAIT_BYTES = 8 * 1024 * 1024;
const MAX_PORTRAIT_DIMENSION = 8192;
const MAX_TOASTS_PER_WINDOW = 20;
const TOAST_RATE_WINDOW_MS = 5000;
const DAILY_HISTORY_TIME_ZONE = "America/Sao_Paulo";
const CARD_DEFAULT_COLLAPSED = ["psychology", "inventoryOlder", "background", "description", "spells", "abilities", "weapons"];
const LOCAL_SECTION_LABELS = {
  "sheet-data": "Dados da ficha",
  "sheet-inventory": "Inventário da ficha",
  highlights: "Destaques",
  identity: "Identificação",
  combat: "Dados de combate",
  attributes: "Atributos",
  psychology: "Traços psicológicos",
  resources: "Recursos",
  conditions: "Condições",
  inventory: "Inventário",
  background: "Antecedentes",
  description: "Descrição",
  spells: "Feitiços",
  abilities: "Habilidades",
  weapons: "Armamentos",
  rewards: "Recompensas",
  "enemy-attacks": "Ataques do inimigo",
};

function localSectionLabel(section) {
  return section === "spells" ? spellLabelPlural() : LOCAL_SECTION_LABELS[section] || section;
}

const ATTRIBUTES = [
  ["COG", "Cognição"],
  ["DES", "Destreza"],
  ["IND", "Índole"],
  ["INT", "Interação"],
  ["VIG", "Vigor"],
  ["SOR", "Sorte"],
];

const SPELL_CATEGORIES = ["Básico", "Forte", "Épico"];

const RESOURCES = [
  ["VIT", "Vitalidade (VIT)"],
  ["SAN", "Sanidade (SAN)"],
  ["EXE", "Execução (EXE)"],
  ["ENE", "Energia (ENE/MANA)"],
  ["MOB", "Mobilidade (MOB)"],
  ["FOR", "Fortúnio (FOR)"],
  ["MAL", "Maldição (MAL)"],
  ["HAB", "Habilidade (HAB)"],
  ["PDM", "Pontos de Melhoria (PDM)"],
];
const DEFAULT_RESOURCE_LABELS = Object.fromEntries(RESOURCES);
const DEFAULT_ACTION_LABELS = Object.fromEntries([
  ["attack", "Ataque"], ["autodefense", "Autodefesa"], ["help", "Ajuda"],
  ["perception", "Percepção"], ["conversation", "Conversação"], ["luck", "Sorte"],
  ["keenSense", "Sentido Apurado"], ["manipulation", "Manipulação"],
]);

const CONDITIONS = [
  "Assustado(a)",
  "Insano(a)",
  "Exausto(a)",
  "Ferido(a)",
  "Doente",
  "Drogado(a)",
  "Viciado(a)",
  "Inconsciente",
  "Morto(a)",
];

const CONDITION_ICON_FILES = {
  "Assustado(a)": "Assustado(a).svg",
  "Insano(a)": "Insano(a).svg",
  "Exausto(a)": "Exausto(a).svg",
  "Ferido(a)": "Ferido(a).svg",
  Doente: "Doente.svg",
  "Drogado(a)": "Drogado(a).svg",
  "Viciado(a)": "Viciado(a).svg",
  Inconsciente: "Inconsciente.svg",
  "Morto(a)": "Morto(a).svg",
};

const CONDITION_EXPLANATIONS = {
  "Assustado(a)": "Condições são penalidades que podem reduzir Pontos e Atributos até tratamento e cura. Efeito: reduz SAN em 3 até ser tratado.",
  "Insano(a)": "Condições são penalidades que podem reduzir Pontos e Atributos até tratamento e cura. Efeito: obtém um novo trauma. A ficha não especifica o tratamento; consulte o Mestre.",
  "Exausto(a)": "Condições são penalidades que podem reduzir Pontos e Atributos até tratamento e cura. Efeito: reduz EXE, MOB, HAB e ENE em 3 até ser tratado.",
  "Ferido(a)": "Condições são penalidades que podem reduzir Pontos e Atributos até tratamento e cura. Efeito: reduz EXE, VIT e MOB em 3 até ser tratado.",
  Doente: "Reduz em 3 cada recurso de ação e sobrevivência (VIT, SAN, EXE, ENE, MOB, FOR, MAL e HAB) até ser tratado.",
  "Drogado(a)": "Reduz em 6 cada recurso de ação e sobrevivência (VIT, SAN, EXE, ENE, MOB, FOR, MAL e HAB) até ser tratado.",
  "Viciado(a)": "Reduz em 9 cada recurso de ação e sobrevivência (VIT, SAN, EXE, ENE, MOB, FOR, MAL e HAB) até ser tratado.",
  Inconsciente: "Condições são penalidades que podem reduzir Pontos e Atributos até tratamento e cura. Efeito: fica incapacitado até ser tratado.",
  "Morto(a)": "Condições são penalidades que podem reduzir Pontos e Atributos até tratamento e cura. Efeito: obtém 3 tentativas de Sobrevida. Em cada tentativa, role 1D6; resultado 3 ou maior tem sucesso. A ficha não especifica tratamento; consulte o Mestre.",
};

const ATTRIBUTE_EXPLANATIONS = {
  COG: "Cognição: capacidade mental, conhecimento, percepção e raciocínio.",
  DES: "Destreza: agilidade, coordenação, equilíbrio e precisão.",
  IND: "Índole: personalidade, autocontrole e estabilidade emocional.",
  INT: "Interação: comunicação, persuasão, influência e relações com outras pessoas.",
  VIG: "Vigor: força física, energia, resistência e capacidade de suportar danos.",
  SOR: "Sorte: fortuna e influência do acaso sobre os acontecimentos.",
};

const RESOURCE_EXPLANATIONS = {
  VIT: "Vitalidade: usada como Vida. Definida por VIG: 0–2 = 9; 3–4 = 15; 5–6 = 21. O valor atual não pode ultrapassar esse máximo.",
  SAN: "Sanidade: usada para Feitiços e questões de Narrativa. Definida por IND: 0–2 = 9; 3–4 = 15; 5–6 = 21. O valor atual não pode ultrapassar esse máximo.",
  MOB: "Mobilidade: usada para ações de movimento. Baseada em DES: 0–2 = 6; 3–4 = 9; 5–6 = 12.",
  EXE: "Execução: usada para ações de combate comuns. Baseada em COG ou INT: 0–2 = 6; 3–4 = 9; 5–6 = 12.",
  HAB: "Habilidade: usada para ações situacionais. Baseada em COG ou DES: 0–2 = 6; 3–4 = 9; 5–6 = 12.",
  FOR: "Fortúnio: usado para ações de narrativa. Baseado em SOR: 1–2 = 6; 3–4 = 9; 5–6 = 12.",
  MAL: "Maldição: usada para feitiços. Cada Tomo de Maldição equivale a 3 MAL.",
  ENE: "Energia (Mana): usada para magias e feitiços. Cada Artefato de Energia equivale a 3 ENE; a Raça também define um valor.",
  TDP: "Taxa de Proteção: indica quanto dano o personagem consegue absorver. É definida pela Raça, Arquétipo, armaduras, vestimentas, habilidades e feitiços.",
  PDM: "Pontos de Melhoria: experiência obtida durante a aventura e usada para evoluir o personagem de nível.",
};

const COMBAT_EXPLANATIONS = {
  HDC: "Habilidade de Combate: representa a aptidão para o combate e melhora as condições de luta, incluindo a chance de evitar ataques e agir primeiro. É definida pela Raça, Arquétipo, armaduras, vestimentas, habilidades e feitiços.",
  ND: "Nível de Dificuldade: escala a dificuldade de uma tarefa ou o perigo de um inimigo. A HDC do inimigo equivale a ND × 3; quando não há MS cadastrada, a MS é 1D6 + HDC.",
  MS: "Margem de Sucesso: número que um teste precisa alcançar. O resultado final igual ou maior que a MS é sucesso. Em inimigos, uma MS preenchida é fixa; se ficar vazia, o sistema calcula 1D6 + HDC.",
};

const FIELD_HELP_EXAMPLES = {
  COG: "Exemplo: em Percepção, 2D6 (7) + COG 3 + MOD 1 resulta em 11; compare 11 com a MS definida pelo Mestre.",
  DES: "Exemplo: em Autodefesa, 2D6 (8) + DES 4 resulta em 12; esse resultado alcança o Grau 1.",
  IND: "Exemplo: Ajuda usa 2D6 + IND + MOD; IND 3 e dados 8 resultam em 11 antes do modificador.",
  INT: "Exemplo: Conversação usa 2D6 + INT + MOD para tentar alcançar a MS definida pelo Mestre.",
  VIG: "Exemplo: Ataque usa 2D6 + VIG + MOD antes de comparar o resultado com a MS do alvo.",
  SOR: "Exemplo: Sorte, Sentido Apurado e Manipulação usam SOR junto aos 2D6 e ao MOD configurado.",
  VIT: "Exemplo: VIG 3 define VIT máxima 15. Se a ficha estiver em 10 e sofrer 4 de dano, fica com 6 VIT.",
  SAN: "Exemplo: IND 4 define SAN máxima 15. Perdas de SAN diminuem o valor atual sem ultrapassar esse máximo.",
  MOB: "Exemplo: DES 3 define MOB máxima 9; ações coletivas também consomem MOB de cada participante.",
  EXE: "Exemplo: COG 4 define EXE máxima 9 para pagar ações de combate comuns.",
  HAB: "Exemplo: DES 5 define HAB máxima 12 para pagar uma habilidade situacional.",
  FOR: "Exemplo: SOR 3 define FOR máxima 9 para ações de Narrativa.",
  MAL: "Exemplo: dois Tomos de Maldição equivalem a 6 MAL, usados para Feitiços.",
  ENE: "Exemplo: dois Artefatos de Energia acrescentam 6 ENE; a Raça também pode definir um valor inicial.",
  TDP: "Exemplo: com TDP 2, um dano absorvível de 7 é reduzido em 2 e aplica 5 antes de outras regras.",
  PDM: "Exemplo: ao acumular PDM durante a aventura, use os pontos para evoluir o personagem de nível.",
  HDC: "Exemplo: HDC 4 soma aos dados de iniciativa e representa a aptidão do personagem para o combate.",
  ND: "Exemplo: ND 3 gera HDC 9. Se não houver MS fixa, a MS do inimigo será 1D6 + 9.",
  MS: "Exemplo: com MS 12, total 12 ou maior é sucesso; total 11 ou menor é fracasso.",
};

const ACTION_EXPLANATIONS = {
  attack: "Ataque: 2D6 + VIG + MOD contra a MS do inimigo. Uma tentativa de ataque por turno. Escolha na ficha o bônus de cada Grau (12, 15 e 18); por padrão, 12 incapacita o alvo, 15 triplica o dano e 18 concede Ponto Vital e SDL extras. Só o maior Grau alcançado se aplica.",
  autodefense: "Autodefesa: 2D6 + DES + MOD contra a MS do inimigo; escolha Esquiva, Defesa ou Fuga. Configure na ficha um bônus para cada Grau: Grau 1 ≥12, Grau 2 ≥15 e Grau 3 ≥18. Só o maior Grau alcançado se aplica.",
  help: "Ajuda: 2D6 + IND + MOD contra uma MS aleatória. Escolha proteção, cura (1D6, Kit e AC) ou apoio (−1 ND). Configure na ficha um bônus para cada Grau (12, 15 e 18); por padrão, concede cura adicional, +2D6 no próximo ataque ou redução de 1D6 do próximo dano do aliado. Só o maior Grau alcançado se aplica.",
  perception: "Percepção: 2D6 + COG + MOD contra MS específica. Interpreta visão, audição, olfato, tato e paladar.",
  conversation: "Conversação: 2D6 + INT + MOD contra MS específica. Usa diálogo, charme, persuasão, intimidação ou malandragem.",
  luck: "Sorte: 2D6 + SOR + MOD. Use quando o Mestre pedir um teste de Sorte.",
  keenSense: "Sentido Apurado: 2D6 + SOR + MOD contra o grau bonificador. Custa SAN e pode causar mania, fobia ou trauma. MAN 12: fato visual oculto; FOB 15: fato audível oculto; TRA 18: todos os fatos sensoriais ocultos.",
  manipulation: "Manipulação: 2D6 + SOR + MOD contra o grau bonificador. Custa SAN e pode causar mania, fobia ou trauma. MAN 18: informação sobre o passado; FOB 12: dica específica; TRA 15: informação secreta.",
  union: "União (ação coletiva): 2D6 + INT + MOD contra MS aleatória. Aliados atacam juntos. 2 jogadores reduzem ND do inimigo em 1; 3 reduzem em 2; 4 ou mais reduzem em 3.",
  critical: "Ataque Crítico (ação coletiva): 2D6 + INT contra MS aleatória. Com 2 jogadores, dano ×2; com 3, ×3; com 4 ou mais, ×4.",
};

const ACTION_HELP_EXAMPLES = {
  attack: "Exemplo: 2D6 8 + VIG 3 + MOD 1 = 12. Se a MS do alvo for 11, o ataque acerta; o Grau alcançado também pode aplicar o bônus escolhido na ficha.",
  autodefense: "Exemplo: 2D6 9 + DES 3 = 12. Se esse resultado alcançar a MS inimiga, a Autodefesa tem sucesso e ativa o bônus configurado para o Grau 1.",
  help: "Exemplo: 2D6 7 + IND 4 = 11. Compare com a MS aleatória; se tiver sucesso, aplique cura, proteção ou apoio e o bônus do maior Grau alcançado.",
  perception: "Exemplo: 2D6 8 + COG 3 = 11 contra MS 10; o personagem percebe a pista descrita pelo Mestre.",
  conversation: "Exemplo: 2D6 7 + INT 4 = 11 contra MS 9; o diálogo alcança o objetivo narrativo estabelecido.",
  luck: "Exemplo: o Mestre pede um teste de Sorte com MS 12; some 2D6, SOR e o MOD configurado.",
  keenSense: "Exemplo: o Mestre pede para localizar um som escondido; some 2D6 + SOR + MOD e compare com o grau indicado.",
  manipulation: "Exemplo: some 2D6 + SOR + MOD para obter uma dica ou segredo, conforme o grau bonificador pedido pelo Mestre.",
};

const VISIBLE_FIELDS = [
  ["name", "Nome do Personagem"],
  ["playerName", "Jogador responsável"],
  ["portrait", "Imagem do personagem"],
  ["archetype", "Arquétipo"],
  ["race", "Raça"],
  ["essence", "Essência"],
  ["level", "Nível"],
  ["HDC", "Habilidade de Combate (HDC)"],
  ["ND", "Nível de Dificuldade (ND)"],
  ["MS", "Margem de Sucesso (MS)"],
  ["PDM", "Pontos de Melhoria (PDM)"],
  ["attributes", "Atributos"],
  ["VIT", "Vitalidade (VIT)"],
  ["SAN", "Sanidade (SAN)"],
  ["EXE", "Execução (EXE)"],
  ["ENE", "Energia (ENE/MANA)"],
  ["MOB", "Mobilidade (MOB)"],
  ["FOR", "Fortúnio (FOR)"],
  ["MAL", "Maldição (MAL)"],
  ["HAB", "Habilidade (HAB)"],
  ["TDP", "Taxa de Proteção (TDP)"],
  ["conditions", "Condições"],
  ["mania", "Nome da mania"],
  ["phobia", "Nome da fobia"],
  ["trauma", "Nome do trauma"],
  ["weapons", "Armas/ataques e explicações"],
  ["rewards", "Recompensas"],
  ["inventory", "Inventário"],
  ["background", "Antecedentes"],
  ["description", "Descrição"],
  ["spells", "Feitiços"],
  ["abilities", "Habilidades"],
];

const ACTIONS = [
  { key: "attack", name: "Ataque", attribute: "VIG", note: "2D6 + VIG + Modificador (MOD)" },
  { key: "autodefense", name: "Autodefesa", attribute: "DES", note: "2D6 + DES + Modificador (MOD)" },
  { key: "help", name: "Ajuda", attribute: "IND", note: "2D6 + IND + Modificador (MOD)" },
  { key: "perception", name: "Percepção", attribute: "COG", note: "2D6 + COG + Modificador (MOD)" },
  { key: "conversation", name: "Conversação", attribute: "INT", note: "2D6 + INT + Modificador (MOD)" },
  { key: "luck", name: "Sorte", attribute: "SOR", note: "2D6 + SOR + Modificador (MOD)" },
  { key: "keenSense", name: "Sentido Apurado", attribute: "SOR", note: "2D6 + Sorte + Modificador (MOD)" },
  { key: "manipulation", name: "Manipulação", attribute: "SOR", note: "2D6 + Sorte + Modificador (MOD)" },
];

const COMBAT_ACTION_COSTS = [
  { key: "attack", name: "Ataque" },
  { key: "autodefense", name: "Autodefesa" },
  { key: "help", name: "Ajuda" },
];
const COST_RESOURCES = RESOURCES.filter(([key]) => !["TDP", "PDM"].includes(key));

const EDIT_GROUPS = [
  ["identity", "Identificação"],
  ["attributes", "Atributos"],
  ["resources", "Recursos (VIT, SAN, EXE etc.)"],
  ["combat", "Perfil de combate"],
  ["equipment", "Armas e ataques"],
  ["rewards", "Recompensas"],
  ["inventory", "Inventário"],
  ["background", "Antecedentes"],
  ["description", "Descrição"],
  ["spells", "Feitiços"],
  ["abilities", "Habilidades"],
  ["conditions", "Condições"],
  ["rollModifiers", "Modificador (MOD) de cada rolagem"],
];

const SCENARIOS = [
  {
    id: "pernopola",
    name: "Pernopóla",
    logo: "./scenarios/universes/pernopola.svg",
    status: "playable",
    raceLabel: "Raça",
    races: ["Cerrenos (Humanos)", "Pozuns (Antropozoomórficos)", "Rafin's (Elfos solares)", "Mavin's (Elfos lunares)", "Yázarus (Vampiros)", "Diminus (Halfling)"],
    archetypes: ["Combatente", "Alquimista", "Elementarista", "Guardiã(o)", "Tríade", "Artífice"],
  },
  {
    id: "cyberkan",
    name: "CyberKan",
    logo: "./scenarios/universes/cyberkan.svg",
    status: "development",
    raceLabel: "Essência (Tipo raça)",
    races: ["Cyber (Cibernético)", "Mortífero (Kisigan)", "Anacrônico (Kronishi)", "Navegante (Koshiban)", "Operador (Nagowä)", "Karmista (Kamatshuran)"],
    archetypes: ["Fragratä (Flagelador)", "Okawonä (Condutor)", "Sazate (Encouraçado)", "Bawatö (Titeriteiro)", "Wagaje (Corvista)", "Mottogan (Sabotador)", "Kuishinotö (Tradicionalista)", "Suronnä (Renegado)", "Brutaban (Berserk)", "Shifakin (Laminador)", "Ynugan (Inumano)", "Silgnon (Aprimorado)"],
  },
  {
    id: "neras",
    name: "Neras",
    logo: "./scenarios/universes/neras.svg",
    status: "development",
    raceLabel: "Raça",
    races: ["Humanos"],
    archetypes: ["Combatente", "Socorrista", "Explorador", "Estrategista", "Agente", "Bastião"],
  },
  {
    id: "nokma",
    name: "Cenário Personalizado",
    logo: "",
    status: "playable",
    raceLabel: "Raça",
    extraIdentityLabel: "Essência",
    races: ["Humanos"],
    archetypes: ["Combatente", "Socorrista", "Explorador", "Estrategista", "Agente", "Bastião"],
  },
];

const DEFAULT_SETTINGS = { activeScenarioId: "", activeAdventureId: "", lastAdventureByScenario: {}, adventures: [], customScenarios: [], scenarioTemplates: {}, playerEditableFields: [] };

const blankSheet = (name = "") => ({
  schemaVersion: 6,
  name,
  portrait: "",
  playerName: "",
  archetype: "",
  race: "",
  essence: "",
  level: "1",
  actorType: "",
  attributes: Object.fromEntries(ATTRIBUTES.map(([key]) => [key, ""])),
  resources: { ...Object.fromEntries(RESOURCES.map(([key]) => [key, ""])), TDP: "" },
  combat: { hdc: "", nd: "", ms: "", exeMax: "", defenseBonuses: { grade1: "ddc", grade2: "tdp", grade3: "extraAttack" }, attackBonuses: { grade1: "skip", grade2: "tripleDamage", grade3: "extraVital" }, helpBonuses: { grade1: "quickHeal", grade2: "damageBonus", grade3: "protectionBonus" }, pendingSkip: 0, pendingND: 0, pendingTDP: 0, bonusTDP: 0, pendingReduction: 0, pendingAttack: 0, pendingAttackRound: 0, pendingDamage: 0, pendingDdc: 0, pendingCriticalMultiplier: 0, pendingEvasion: 0, rewardsClaimed: false },
  actionCosts: Object.fromEntries(COMBAT_ACTION_COSTS.map(({ key }) => [key, { resource: "EXE", amount: key === "attack" ? "2" : key === "help" ? "1" : "0" }])),
  modifiers: Object.fromEntries(ACTIONS.map((action) => [action.key, "0"])),
  weapons: [],
  enemyAttacks: [],
  inventory: [],
  background: "",
  description: "",
  spells: [],
  abilities: [],
  psychology: { mania: "", phobia: "", trauma: "" },
  conditions: [],
  survival: { attempts: 0, failures: 0, finished: false },
  conditionPenalties: {},
  resourceCaps: {},
  rewards: Array.from({ length: 6 }, () => ({ name: "", description: "" })),
  visible: ["name", "playerName", "portrait", "race", "essence", "archetype", "attributes", "VIT", "SAN", "conditions", "HDC", "ND", "MS", "TDP", "PDM", "level", "rewards"],
});

let runtime = {
  inOwlbear: false,
  role: "PLAYER",
  playerId: "",
  playerName: "Jogador",
  players: [],
  items: [],
  record: null,
  selectedItemId: "",
  sheet: blankSheet(),
  target: "",
  targetDice: "1",
  targetModifier: "0",
  settings: structuredClone(DEFAULT_SETTINGS),
  scenarioPickerOpen: false,
  navigationPage: "scenarios",
  templateEditorArchetype: "",
  templateEditorOpen: false,
  draftScenarioLogo: "",
  draftAdventureLogo: "",
  popoverId: "",
  menuPopovers: {},
  fontScale: 1,
  windowWidth: 520,
  windowHeight: 720,
  localView: { hidden: [], collapsed: {} },
  cardMode: false,
  backgroundMode: false,
  tokenInfoMode: false,
  rollToastMode: false,
  rollToastPayload: null,
  hoverTimer: 0,
  hoverCloseTimer: 0,
  hoverTargetId: "",
  hoverPopoverId: "",
  hoverPosition: null,
  dirty: false,
  localMode: true,
  dirtyTimer: 0,
  rolls: [],
  combatState: { round: 0, currentIndex: 0, order: [], log: [], history: [], historyArchives: [], historyDay: "", historyTimeZone: "", keepDailyHistory: false, collectiveActionUsed: false, msValues: [], msCount: 1, customRollConfig: null },
  historyRollIds: new Set(),
  combatBusy: false,
  combatActorId: "",
  combatTargetId: "",
  combatParticipantIds: [],
  combatActionType: "attack",
  rollCooldownUntil: 0,
  toastReceivedAt: [],
  seenToastIds: new Set(),
  openTab: "sheet",
  sheetSection: "data",
  notice: "",
  msDraftSources: {},
  rollToastIndex: 0,
  activeRollContext: null,
  startupStep: "preparando a extensão",
  conditionIconSyncBusy: false,
  conditionIconSyncRequested: false,
  conditionIconSyncTimer: 0,
  conditionIconPendingItems: null,
  combatLinkSyncBusy: false,
  combatLinkSyncRequested: false,
  combatLinkSyncTimer: 0,
  combatLinkPendingItems: null,
  combatLinkSourceId: "",
  combatLinkKind: "attack",
  sceneGridDpi: 70,
};

function normalizeInventoryItems(inventory) {
  const entries = Array.isArray(inventory)
    ? inventory
    : typeof inventory === "string"
      ? inventory.split(/\r?\n/).map((name) => name.trim()).filter(Boolean).map((name) => ({ name }))
      : [];
  return entries.map((entry) => {
    const item = typeof entry === "string" ? { name: entry } : entry || {};
    return {
      name: String(item.name ?? ""),
      quantity: String(item.quantity ?? "1"),
      weight: String(item.weight ?? item.mobCost ?? "0"),
      description: String(item.description ?? ""),
    };
  });
}

function normalizeSpells(spells) {
  const normalized = [];
  const usedCategories = new Set();
  for (const rawSpell of Array.isArray(spells) ? spells : []) {
    if (normalized.length >= SPELL_CATEGORIES.length) break;
    const spell = {
      name: "", category: "", level: "1", mal: "0", ene: "0", san: "0",
      attribute: "COG", targetDice: "1", description: "", range: "", object: "", damage: "",
      effectType: "none", effectAmount: "",
      ...(rawSpell && typeof rawSpell === "object" ? rawSpell : {}),
    };
    const category = SPELL_CATEGORIES.includes(spell.category)
      ? spell.category
      : SPELL_CATEGORIES.find((candidate) => !usedCategories.has(candidate));
    if (!category || usedCategories.has(category)) continue;
    spell.category = category;
    usedCategories.add(category);
    normalized.push(spell);
  }
  return normalized;
}

function normalizeSheet(sheet = {}) {
  const base = blankSheet();
  const legacyModifier = String(sheet.modifier ?? "0");
  const storedVisibility = Array.isArray(sheet.visible)
    ? sheet.visible.filter((key) => key !== "PDA" && key !== "PDS")
    : base.visible;
  const migratedVisibility = Number(sheet.schemaVersion) >= 2
    ? storedVisibility
    : [...new Set([...storedVisibility, "HDC", "ND", "MS", "TDP", "PDM", "level", "rewards"])];
  const visible = [...new Set([...migratedVisibility, ...(sheet.actorType === "enemy" ? ["rewards", "MS"] : [])])];
  const normalized = {
    ...base,
    ...sheet,
    schemaVersion: 6,
    actorType: Object.prototype.hasOwnProperty.call(sheet, "actorType") ? sheet.actorType : "player",
    attributes: { ...base.attributes, ...(sheet.attributes || {}) },
    resources: { ...base.resources, ...(sheet.resources || {}) },
    combat: { ...base.combat, ...(sheet.combat || {}) },
    survival: {
      attempts: Math.max(0, Math.min(3, Math.floor(Number(sheet.survival?.attempts) || 0))),
      failures: Math.max(0, Math.min(3, Math.floor(Number(sheet.survival?.failures) || 0))),
      finished: Boolean(sheet.survival?.finished),
    },
    actionCosts: {
      ...Object.fromEntries(COMBAT_ACTION_COSTS.map(({ key }) => [key, {
        ...base.actionCosts[key],
        ...(sheet.actionCosts?.[key] || {}),
      }])),
    },
    modifiers: { ...Object.fromEntries(ACTIONS.map((action) => [action.key, legacyModifier])), ...(sheet.modifiers || {}) },
    psychology: { ...base.psychology, ...(sheet.psychology || {}) },
    conditions: Array.isArray(sheet.conditions) ? sheet.conditions : [],
    conditionPenalties: sheet.conditionPenalties && typeof sheet.conditionPenalties === "object" ? structuredClone(sheet.conditionPenalties) : {},
    resourceCaps: sheet.resourceCaps && typeof sheet.resourceCaps === "object" ? { ...sheet.resourceCaps } : {},
    rewards: normalizeRewards(sheet.rewards),
    visible,
    weapons: Array.isArray(sheet.weapons) ? sheet.weapons.slice(0, 2).map((weapon) => ({ name: "", damage: "1D6", rarity: "", description: "", ...(weapon && typeof weapon === "object" ? weapon : {}) })) : [],
    enemyAttacks: normalizeEnemyAttacks(sheet.enemyAttacks),
    inventory: normalizeInventoryItems(sheet.inventory),
    background: typeof sheet.background === "string" ? sheet.background : "",
    description: typeof sheet.description === "string" ? sheet.description : "",
    spells: normalizeSpells(sheet.spells),
    abilities: Array.isArray(sheet.abilities) ? sheet.abilities.map((ability) => {
      const normalizedAbility = {
        name: "", type: "Ativa", hab: "", test: "", attribute: "VIG", targetDice: "1", resource: "EXE", resourceCost: "0", race: "", costsHab: true,
        effectType: "none", effectAmount: "", description: "", effect: "", owned: true,
        ...(ability && typeof ability === "object" ? ability : {}),
      };
      if (!ability?.attribute) normalizedAbility.attribute = String(ability?.test || "").match(/\b(COG|DES|IND|INT|VIG|SOR)\b/i)?.[1]?.toUpperCase() || "VIG";
      if (!COST_RESOURCES.some(([key]) => key === normalizedAbility.resource)) normalizedAbility.resource = "EXE";
      return normalizedAbility;
    }) : [],
  };
  const gradeBonusOptions = {
    defenseBonuses: new Set(["ddc", "tdp", "extraAttack", "none"]),
    attackBonuses: new Set(["skip", "tripleDamage", "extraVital", "none"]),
    helpBonuses: new Set(["quickHeal", "damageBonus", "protectionBonus", "none"]),
  };
  for (const [field, options] of Object.entries(gradeBonusOptions)) {
    normalized.combat[field] = Object.fromEntries([1, 2, 3].map((grade) => {
      const key = `grade${grade}`;
      const configured = normalized.combat[field]?.[key];
      return [key, options.has(configured) ? configured : base.combat[field][key]];
    }));
  }
  if (!sheet.combat?.defenseBonuses && Number(normalized.combat.pendingDdc) > 0) normalized.combat.pendingDdc = 1;
  for (const actionCost of Object.values(normalized.actionCosts)) {
    if (!COST_RESOURCES.some(([key]) => key === actionCost.resource)) actionCost.resource = "EXE";
  }
  if (normalized.archetype === "Guardiã(o)") normalized.archetype = "";
  const derivedKeys = ["VIT", "SAN", "MOB", "EXE", "HAB", "FOR"];
  const legacyResourcesAreUninitialized = Number(sheet.schemaVersion || 0) < 6
    && derivedKeys.every((key) => Number(normalized.resources[key]) === 0);
  for (const key of derivedKeys) {
    const cap = derivedResourceCap(key, normalized.attributes);
    if (cap !== null && Number(normalized.resources[key]) === 0 && (legacyResourcesAreUninitialized || !(key in (sheet.resourceCaps || {})))) {
      normalized.resources[key] = String(cap);
    }
  }
  if (normalized.actorType === "enemy") {
    const nd = Number(normalized.combat.nd);
    normalized.combat.hdc = normalized.combat.nd === "" || !Number.isFinite(nd) ? "" : String(Math.max(0, nd) * 3);
  }
  if (normalized.combat.exeMax === "" && normalized.resources.EXE !== "") normalized.combat.exeMax = normalized.resources.EXE;
  syncDerivedResources(normalized);
  if (Number(sheet.schemaVersion || 0) < 4) {
    for (const condition of normalized.conditions) applyConditionPenalty(normalized, condition);
  }
  return normalized;
}

const CONDITION_PENALTIES = {
  "Assustado(a)": { SAN: 3 },
  "Exausto(a)": { EXE: 3, MOB: 3, HAB: 3, ENE: 3 },
  "Ferido(a)": { EXE: 3, VIT: 3, MOB: 3 },
  Doente: { allActionSurvivalResources: 3 },
  "Drogado(a)": { allActionSurvivalResources: 6 },
  "Viciado(a)": { allActionSurvivalResources: 9 },
};

const ACTION_SURVIVAL_RESOURCES = RESOURCES.map(([key]) => key).filter((key) => key !== "PDM");

function derivedResourceCap(key, attributes = {}) {
  const scoreBand = (score, lowBand = 0) => {
    if (score === "" || score === null || score === undefined) return null;
    const value = Number(score);
    if (!Number.isFinite(value)) return null;
    if (value >= lowBand && value <= 2) return 0;
    if (value >= 3 && value <= 4) return 1;
    if (value >= 5 && value <= 6) return 2;
    return null;
  };
  if (key === "VIT") { const band = scoreBand(attributes.VIG); return band === null ? null : [9, 15, 21][band]; }
  if (key === "SAN") { const band = scoreBand(attributes.IND); return band === null ? null : [9, 15, 21][band]; }
  if (key === "MOB") { const band = scoreBand(attributes.DES); return band === null ? null : [6, 9, 12][band]; }
  if (key === "EXE") {
    const scores = [attributes.COG, attributes.INT].map((value) => scoreBand(value)).filter((value) => value !== null);
    return scores.length ? [6, 9, 12][Math.max(...scores)] : null;
  }
  if (key === "HAB") {
    const scores = [attributes.COG, attributes.DES].map((value) => scoreBand(value)).filter((value) => value !== null);
    return scores.length ? [6, 9, 12][Math.max(...scores)] : null;
  }
  if (key === "HDC") return null;
  if (key === "FOR") { const band = scoreBand(attributes.SOR, 1); return band === null ? null : [6, 9, 12][band]; }
  return null;
}

function syncDerivedResources(sheet) {
  sheet.resourceCaps ||= {};
  for (const key of ["VIT", "SAN", "MOB", "EXE", "HAB", "FOR"]) {
    const cap = derivedResourceCap(key, sheet.attributes);
    if (cap === null) continue;
    const currentValue = sheet.resources[key];
    const previousCap = Number(sheet.resourceCaps[key]);
    if (currentValue === "" || currentValue === null || currentValue === undefined) {
      sheet.resources[key] = String(cap);
    } else if (Number.isFinite(previousCap) && Number(currentValue) >= previousCap) {
      sheet.resources[key] = String(cap);
    } else if (Number(currentValue) > cap) {
      sheet.resources[key] = String(cap);
    }
    sheet.resourceCaps[key] = String(cap);
  }
}

function normalizeEnemyAttacks(attacks) {
  const entries = Array.isArray(attacks)
    ? attacks
    : typeof attacks === "string"
      ? parseEnemyAttacks(attacks)
      : [];
  return entries.map((entry) => ({
    name: String(entry?.name || ""),
    damage: String(entry?.damage || "1D6"),
    sanLoss: String(Number(entry?.sanLoss) || 0),
    description: String(entry?.description || ""),
  }));
}

function setResourceValue(sheet, key, value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return;
  const cap = derivedResourceCap(key, sheet.attributes);
  sheet.resources[key] = String(Math.max(0, Math.min(cap ?? Number.MAX_SAFE_INTEGER, numeric)));
}

function applyConditionPenalty(sheet, condition) {
  if (!CONDITION_PENALTIES[condition]) return;
  sheet.conditionPenalties ||= {};
  const applied = sheet.conditionPenalties[condition] ||= {};
  const penalties = CONDITION_PENALTIES[condition];
  const expandedPenalties = penalties.allActionSurvivalResources
    ? Object.fromEntries(ACTION_SURVIVAL_RESOURCES.map((key) => [key, penalties.allActionSurvivalResources]))
    : penalties;
  for (const [key, amount] of Object.entries(expandedPenalties)) {
    if (Object.hasOwn(applied, key)) continue;
    const current = Number(sheet.resources?.[key]);
    if (!Number.isFinite(current) || sheet.resources[key] === "") continue;
    const reduction = Math.min(Math.max(0, current), amount);
    sheet.resources[key] = String(current - reduction);
    applied[key] = reduction;
  }
}

function applyActiveConditionPenalties(sheet) {
  for (const condition of sheet.conditions || []) applyConditionPenalty(sheet, condition);
}

function removeConditionPenalty(sheet, condition) {
  const applied = sheet.conditionPenalties?.[condition];
  if (!applied) return;
  for (const [key, amount] of Object.entries(applied)) {
    const current = Number(sheet.resources?.[key]);
    if (!Number.isFinite(current) || sheet.resources[key] === "") continue;
    const cap = derivedResourceCap(key, sheet.attributes);
    sheet.resources[key] = String(Math.min(cap ?? Infinity, current + Number(amount || 0)));
  }
  delete sheet.conditionPenalties[condition];
}

function startSurvivalIfAtZero(sheet) {
  if (sheet.actorType === "enemy" || sheet.resources?.VIT === "" || Number(sheet.resources?.VIT) !== 0 || sheet.conditions?.includes("Morto(a)")) return false;
  sheet.conditions = [...new Set([...(sheet.conditions || []), "Morto(a)"])];
  sheet.survival = { attempts: 0, failures: 0, finished: false };
  return true;
}

function normalizeRewards(rewards) {
  return Array.from({ length: 6 }, (_, index) => {
    const reward = Array.isArray(rewards) ? rewards[index] : null;
    return { name: String(reward?.name ?? ""), description: String(reward?.description ?? "") };
  });
}

const app = document.querySelector("#app");
let fieldIdSequence = 0;
const htmlEscape = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));

function readLocalRecord() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "null");
  } catch {
    return null;
  }
}

function readUiPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(UI_PREF_KEY) || "{}");
    runtime.fontScale = Math.max(0.8, Math.min(1.5, Number(saved.fontScale) || 1));
    runtime.windowWidth = Math.max(420, Math.min(1100, Number(saved.width) || 520));
    runtime.windowHeight = Math.max(480, Math.min(1000, Number(saved.height) || 720));
  } catch {
    runtime.fontScale = 1;
  }
  applyFontScale();
}

function readLocalViewPreferences(viewerId = runtime.playerId || "local") {
  try {
    const saved = JSON.parse(localStorage.getItem(LOCAL_VIEW_PREF_KEY) || "{}");
    const preferences = saved[viewerId] || {};
    runtime.localView = {
      hidden: Array.isArray(preferences.hidden) ? [...new Set(preferences.hidden)] : [],
      collapsed: preferences.collapsed && typeof preferences.collapsed === "object" ? preferences.collapsed : {},
    };
  } catch {
    runtime.localView = { hidden: [], collapsed: {} };
  }
}

function saveLocalViewPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(LOCAL_VIEW_PREF_KEY) || "{}");
    saved[runtime.playerId || "local"] = runtime.localView;
    localStorage.setItem(LOCAL_VIEW_PREF_KEY, JSON.stringify(saved));
  } catch { /* as preferências locais não afetam a ficha compartilhada */ }
}

function isLocallyHidden(section) {
  return runtime.localView.hidden.includes(section);
}

function localSectionAttributes(section) {
  return `data-local-section="${htmlEscape(section)}" ${isLocallyHidden(section) ? "hidden" : ""}`;
}

function localHideButton(section) {
  if (isLocallyHidden(section)) return "";
  return `<button type="button" class="local-hide-button eye-toggle" data-local-hide="${htmlEscape(section)}" title="Ocultar ${htmlEscape(localSectionLabel(section))} somente para você" aria-label="Ocultar ${htmlEscape(localSectionLabel(section))} somente para você"><img src="./Oculto.svg" alt="" /></button>`;
}

function restoreEyeIcon() {
  return `<img src="./Visivel.svg" alt="" />`;
}

function tooltipAttributes(text) {
  const escaped = htmlEscape(text);
  return `class="help-tooltip" data-tooltip="${escaped}" tabindex="0"`;
}

function helpIconButton(title, explanation, example = "", className = "help-icon") {
  if (!explanation) return "";
  return `<button type="button" class="${className}" data-help-open data-help-title="${htmlEscape(title)}" data-help-text="${htmlEscape(explanation)}" data-help-example="${htmlEscape(example)}" aria-label="Ajuda sobre ${htmlEscape(title)}" title="Abrir explicação e exemplo">?</button>`;
}

function fieldTitleMarkup(title, explanation = "", example = "", id = "") {
  return `<div class="field-title-row"><label class="field-title${explanation ? " help-tooltip" : ""}" ${id ? `for="${id}"` : ""} ${explanation ? `data-tooltip="${htmlEscape(explanation)}" tabindex="0"` : ""}>${htmlEscape(title)}</label>${explanation ? helpIconButton(title, explanation, example || helpExampleForTitle(title)) : ""}</div>`;
}

function helpExampleForTitle(title) {
  const key = String(title).match(/\(([A-Z]{2,3})\)/)?.[1];
  return FIELD_HELP_EXAMPLES[key] || "Exemplo: use esta informação junto da regra indicada pelo Mestre e compare o resultado com a Margem de Sucesso (MS).";
}

function openHelpDialog(button) {
  let dialog = document.querySelector("#rule-help-dialog");
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = "rule-help-dialog";
    dialog.className = "rule-help-dialog";
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    document.body.append(dialog);
  }
  const title = button.dataset.helpTitle || "Ajuda";
  const explanation = button.dataset.helpText || "Consulte o Mestre para obter mais detalhes.";
  const example = button.dataset.helpExample || "";
  dialog.innerHTML = `<form method="dialog" class="help-dialog-close-row"><button class="help-dialog-close" aria-label="Fechar explicação">×</button></form><p class="section-kicker">GUIA RÁPIDO</p><h2>${htmlEscape(title)}</h2><p>${htmlEscape(explanation)}</p>${example ? `<section class="help-dialog-example"><strong>Exemplo</strong><p>${htmlEscape(example)}</p></section>` : ""}`;
  if (!dialog.open) dialog.showModal();
}

function showInlineNotice(message) {
  runtime.notice = message;
  const existing = document.querySelector(".notice");
  if (existing) {
    existing.textContent = message;
    return;
  }
  const notice = document.createElement("p");
  notice.className = "notice";
  notice.textContent = message;
  const search = document.querySelector(".quick-search");
  if (search) search.insertAdjacentElement("afterend", notice);
  else app.prepend(notice);
}

function renderMsPanel() {
  const values = (runtime.combatState.msValues || []).filter((entry) => Number.isFinite(Number(entry?.value)));
  const isGM = !runtime.inOwlbear || runtime.role === "GM";
  if (isGM) {
    const count = Math.max(1, Math.min(3, Number(runtime.combatState.msCount) || values.length || 1));
    const rows = [0, 1, 2].map((index) => {
      const saved = values[index];
      return `<div class="ms-draft-row" data-ms-row="${index}" ${index >= count ? "hidden" : ""}><strong>MS ${index + 1}</strong><div class="field">${fieldTitleMarkup("Valor", "Digite manualmente a Margem de Sucesso que os jogadores deverão alcançar, ou use o botão para sortear o valor.", "Exemplo: uma MS 12 exige resultado final 12 ou maior para sucesso.", `ms-value-${index}`)}<input type="number" id="ms-value-${index}" data-ms-value="${index}" value="${htmlEscape(saved?.value ?? "")}" /></div><div class="field">${fieldTitleMarkup("Dados para sortear", "Escolha quantos D6 serão somados para sortear esta Margem de Sucesso.", "Exemplo: 2D6 soma dois resultados de seis faces.", `ms-dice-${index}`)}<select id="ms-dice-${index}" data-ms-dice="${index}">${[1,2,3,4,5,6].map((dice) => `<option value="${dice}">${dice}D6</option>`).join("")}</select></div><button class="button secondary" type="button" data-roll-ms="${index}">Rolar MS ${index + 1}</button></div>`;
    }).join("");
    return `<div class="ms-manager"><div class="section-heading"><div><span class="section-kicker">MESTRE</span><div class="section-title-line"><h3>Definir Margens de Sucesso</h3>${helpIconButton("Margens de Sucesso", "Defina de 1 a 3 MS digitando um valor ou rolando dados. Os jogadores só poderão fazer testes depois que você publicar pelo menos uma MS.", "Exemplo: publique MS 12. Um resultado final 12 ou maior é sucesso; 11 ou menor é fracasso.")}</div></div><div class="field ms-count-field">${fieldTitleMarkup("Quantidade", "Escolha quantas Margens de Sucesso ficarão disponíveis aos jogadores.", "Exemplo: selecione 2 MS para publicar dois alvos diferentes.", "ms-count")}<select id="ms-count">${[1,2,3].map((amount) => `<option value="${amount}" ${amount === count ? "selected" : ""}>${amount} MS</option>`).join("")}</select></div></div><div class="ms-draft-list">${rows}</div><div class="combat-controls"><button class="button primary" id="save-ms-values">Publicar MS para a mesa</button><button class="button secondary" id="clear-ms-values" ${values.length ? "" : "disabled"}>Limpar MS</button></div></div>`;
  }
  if (!values.length) return `<div class="ms-locked"><strong>Aguardando o Mestre</strong><p>Os testes ficam liberados quando o Mestre publicar pelo menos uma Margem de Sucesso.</p></div>`;
  const activeIndex = Math.min(values.length - 1, Math.max(0, Number(runtime.targetMsIndex) || 0));
  runtime.targetMsIndex = activeIndex;
  runtime.target = String(values[activeIndex].value);
  return `<div class="ms-player-picker"><div class="field">${fieldTitleMarkup("Margem de Sucesso definida pelo Mestre", "Selecione qual das Margens de Sucesso publicadas pelo Mestre será comparada aos seus testes.", "Exemplo: escolha MS 12 se esta for a dificuldade definida para a ação.", "target-ms")}<select id="target-ms">${values.map((entry, index) => `<option value="${index}" ${index === activeIndex ? "selected" : ""}>${htmlEscape(entry.label || `MS ${index + 1}`)} · ${htmlEscape(entry.value)}${entry.formula ? ` (${htmlEscape(entry.formula)})` : ""}</option>`).join("")}</select></div></div>`;
}

function renderCustomRollPanel() {
  const config = runtime.combatState.customRollConfig;
  const canConfigure = !runtime.inOwlbear || runtime.role === "GM";
  const controls = canConfigure
    ? `<div class="custom-roll-config"><label class="field"><span>Nome da ação</span><input id="custom-roll-name" value="${htmlEscape(config?.name || "Rolamento Personalizado")}" maxlength="60" /></label><label class="field"><span>Dados</span><select id="custom-roll-dice">${[1,2,3,4,5,6].map((amount) => `<option value="${amount}" ${Number(config?.dice || 2) === amount ? "selected" : ""}>${amount}D6</option>`).join("")}</select></label><label class="field"><span>Atributo</span><select id="custom-roll-attribute">${ATTRIBUTES.map(([key, label]) => `<option value="${key}" ${String(config?.attribute || "VIG") === key ? "selected" : ""}>${key} · ${label}</option>`).join("")}</select></label><label class="field"><span>Modificador (MOD)</span><input id="custom-roll-mod" type="number" value="${htmlEscape(config?.modifier ?? 0)}" /></label><button type="button" class="button secondary" id="save-custom-roll">Salvar configuração</button></div>`
    : `<p class="subtle">O Mestre ainda não configurou este rolamento.</p>`;
  const action = config
    ? `<button type="button" class="button primary custom-roll-button" id="perform-custom-roll" ${runtime.inOwlbear && runtime.role !== "GM" && !getPublishedMs().length ? "disabled" : ""}>Rolar ${htmlEscape(config.name || "Rolamento Personalizado")} · ${htmlEscape(config.dice || 2)}D6 + ${htmlEscape(config.attribute || "VIG")} ${Number(config.modifier) >= 0 ? "+" : "−"} ${Math.abs(Number(config.modifier) || 0)}</button>`
    : "";
  return `<section class="custom-roll-panel"><div class="section-heading"><div><span class="section-kicker">TESTE LIVRE</span><div class="section-title-line"><h3>Rolamento Personalizado</h3>${helpIconButton("Rolamento Personalizado", "O Mestre define o nome, a quantidade de D6, o atributo somado e o modificador para uma ação que não tenha um rolamento pronto.", "Exemplo: rastrear pegadas pode usar 2D6 + COG + MOD 1; o total é comparado com a MS selecionada.")}</div></div></div>${controls}${action}</section>`;
}

function getPublishedMs() {
  return (runtime.combatState.msValues || []).filter((entry) => Number.isFinite(Number(entry?.value)));
}

function rollOutcome(roll) {
  if (roll?.rollType === "reward") return "RECOMPENSA";
  if (roll?.rollType === "damage") return "DANO ROLADO";
  if (roll?.rollType === "survival") {
    if (roll.survivalOutcome === "death") return "MORTE";
    return roll.success ? "SOBREVIDA · SUCESSO" : "SOBREVIDA · FRACASSO";
  }
  if (roll?.isTargetRoll || roll?.rollType === "ms") return "MARGEM DEFINIDA";
  if (roll?.target === undefined || roll?.target === null || roll?.target === "") return "ROLAGEM";
  const target = Number(roll.target);
  return Number(roll.total) >= target ? "SUCESSO" : "FRACASSO";
}

function rollToastMarkup(roll) {
  const dice = Array.isArray(roll?.dice) ? roll.dice : [roll?.die1, roll?.die2].filter((value) => value !== undefined);
  const formula = roll?.formula || (roll?.rollType === "damage"
    ? `${roll.action || "Dano"}: ${roll.detail || ""}`
    : `${roll.action || "Rolagem"}${dice.length ? ` · ${dice.length}D6 (${dice.join(" + ")})` : ""}${roll.attributeName ? ` + ${roll.attributeName} ${roll.attributeValue || 0}` : ""}${Number(roll.modifier) ? ` ${Number(roll.modifier) > 0 ? "+" : "−"} MOD ${Math.abs(Number(roll.modifier))}` : ""}`);
  const target = roll?.rollType === "survival" ? "mínimo 3 por tentativa" : roll?.target !== undefined && roll?.target !== null && roll?.target !== "" ? `MS ${htmlEscape(roll.target)}` : roll?.targetLabel ? htmlEscape(roll.targetLabel) : "";
  const detail = roll?.finalDamage !== undefined ? `Dano final aplicado: ${htmlEscape(roll.finalDamage)}` : "";
  return `<article class="shared-roll-toast"><div class="shared-roll-toast-top"><span>${htmlEscape(roll.playerName || "Mestre")} · ${htmlEscape(roll.characterName || "Personagem")}</span><strong>${htmlEscape(rollOutcome(roll))}</strong></div><h2>${htmlEscape(roll.action || "Rolagem")}: ${htmlEscape(roll.total ?? "—")}${target ? ` <small>vs ${target}</small>` : ""}</h2><p>${htmlEscape(formula)}${detail ? ` · ${detail}` : ""}</p></article>`;
}

function showRollToast(roll) {
  if (!document.body || runtime.backgroundMode || runtime.rollToastMode) return;
  let container = document.querySelector("#shared-roll-toasts");
  if (!container) {
    container = document.createElement("div");
    container.id = "shared-roll-toasts";
    container.className = "shared-roll-toasts";
    document.body.append(container);
  }
  const toast = document.createElement("div");
  toast.innerHTML = rollToastMarkup(roll);
  const toastNode = toast.firstElementChild;
  container.append(toastNode);
  window.setTimeout(() => toastNode.remove(), 5000);
}

async function publishRollToast(roll) {
  const payload = normalizeRollToast({ ...roll, messageType: "roll-toast", rollId: roll.rollId || globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}` });
  if (!payload) return;
  showRollToast(payload);
  if (runtime.inOwlbear) {
    try { await OBR.broadcast.sendMessage(BROADCAST_CHANNEL, payload, { destination: "REMOTE" }); }
    catch (error) { console.warn("Não foi possível compartilhar o aviso da rolagem", error); }
  }
}

function normalizeRollToast(data) {
  const rollTypes = new Set(["test", "ms", "damage", "reward", "survival"]);
  const total = Number(data?.total);
  if (data?.messageType !== "roll-toast" || !rollTypes.has(data.rollType) || !Number.isFinite(total) || Math.abs(total) > 100000) return null;
  const sourceDice = Array.isArray(data.dice) ? data.dice : [];
  if (sourceDice.length > 50 || sourceDice.some((die) => !Number.isInteger(Number(die)) || Number(die) < 1 || Number(die) > 6)) return null;
  const safeText = (value, limit, fallback = "") => String(value ?? fallback).slice(0, limit);
  const safeNumber = (value) => Number.isFinite(Number(value)) && Math.abs(Number(value)) <= 100000 ? Number(value) : undefined;
  const target = safeNumber(data.target);
  const success = data.rollType === "test" && target !== undefined
    ? total >= target
    : data.rollType === "survival" && typeof data.success === "boolean"
      ? data.success
      : undefined;
  return {
    messageType: "roll-toast",
    rollId: safeText(data.rollId, 150),
    rollType: data.rollType,
    action: safeText(data.action, 80, "Rolagem"),
    playerName: safeText(data.playerName, 80, "Jogador"),
    characterName: safeText(data.characterName, 100, "Personagem"),
    dice: sourceDice.map(Number),
    total,
    ...(target !== undefined ? { target } : {}),
    ...(success !== undefined ? { success } : {}),
    ...(data.survivalOutcome === "death" ? { survivalOutcome: "death" } : {}),
    ...(data.isTargetRoll === true ? { isTargetRoll: true } : {}),
    ...(data.targetLabel ? { targetLabel: safeText(data.targetLabel, 100) } : {}),
    ...(data.attributeName ? { attributeName: safeText(data.attributeName, 20) } : {}),
    ...(safeNumber(data.attributeValue) !== undefined ? { attributeValue: safeNumber(data.attributeValue) } : {}),
    ...(safeNumber(data.modifier) !== undefined ? { modifier: safeNumber(data.modifier) } : {}),
    ...(safeNumber(data.finalDamage) !== undefined ? { finalDamage: safeNumber(data.finalDamage) } : {}),
    ...(data.formula ? { formula: safeText(data.formula, 500) } : {}),
    ...(data.detail ? { detail: safeText(data.detail, 300) } : {}),
  };
}

function acceptIncomingRollToast(data) {
  const roll = normalizeRollToast(data);
  if (!roll || !roll.rollId) return null;
  const now = Date.now();
  runtime.toastReceivedAt = runtime.toastReceivedAt.filter((time) => now - time < TOAST_RATE_WINDOW_MS);
  if (runtime.toastReceivedAt.length >= MAX_TOASTS_PER_WINDOW || runtime.seenToastIds.has(roll.rollId)) return null;
  runtime.toastReceivedAt.push(now);
  runtime.seenToastIds.add(roll.rollId);
  if (runtime.seenToastIds.size > 2000) runtime.seenToastIds.delete(runtime.seenToastIds.values().next().value);
  return roll;
}

async function openBackgroundRollToast(roll, publicBase) {
  const id = `${EXTENSION_ID}/roll-toast/${roll.rollId || Date.now()}`;
  const params = new URLSearchParams({ mode: "roll-toast", popoverId: id, payload: JSON.stringify(roll) });
  try {
    const viewportWidth = await OBR.viewport.getWidth();
    const slot = runtime.rollToastIndex++ % 4;
    const position = await OBR.viewport.transformPoint({ x: viewportWidth / 2, y: 34 + slot * 120 });
    await OBR.popover.open({
      id,
      url: new URL(`index.html?${params.toString()}`, publicBase).href,
      width: 440,
      height: 116,
      anchorPosition: { left: position.x, top: position.y },
      anchorReference: "POSITION",
      anchorOrigin: { horizontal: "CENTER", vertical: "TOP" },
      transformOrigin: { horizontal: "CENTER", vertical: "TOP" },
      hidePaper: true,
      marginThreshold: 12,
    });
  } catch (error) {
    console.warn("Não foi possível exibir o aviso compartilhado de rolagem", error);
  }
}

function localSectionIsCollapsed(section, defaultCollapsed = false) {
  if (Object.prototype.hasOwnProperty.call(runtime.localView.collapsed, section)) {
    return Boolean(runtime.localView.collapsed[section]);
  }
  return defaultCollapsed;
}

function cardSection(section, title, content, { defaultCollapsed = false } = {}) {
  if (isLocallyHidden(section)) return "";
  const collapsed = localSectionIsCollapsed(section, defaultCollapsed);
  return `<section id="card-section-${htmlEscape(section)}" class="card-section local-card-section" ${localSectionAttributes(section)}><div class="card-section-heading"><details data-local-collapse="${htmlEscape(section)}" ${collapsed ? "" : "open"}><summary>${htmlEscape(title)}</summary><div class="card-section-content">${content}</div></details>${localHideButton(section)}</div></section>`;
}

function renderLocalViewControls() {
  const visibleSections = runtime.cardMode || runtime.openTab === "card"
    ? new Set(["identity", "highlights", "combat", "attributes", "resources", "conditions", "psychology", "inventory", "inventoryOlder", "background", "description", "spells", "abilities", "weapons", "rewards"])
    : runtime.openTab === "sheet"
      ? new Set(runtime.sheetSection === "data"
        ? ["sheet-data", "identity", "highlights", "attributes", "resources", "combat", "conditions", "psychology"]
        : runtime.sheetSection === "inventory" ? ["inventory"]
          : runtime.sheetSection === "background" ? ["background"]
            : runtime.sheetSection === "description" ? ["description"]
              : runtime.sheetSection === "spells" ? ["spells"]
                : runtime.sheetSection === "abilities" ? ["abilities"]
                  : runtime.sheetSection === "weapons" ? ["weapons"]
                    : runtime.sheetSection === "enemy-attacks" ? ["enemy-attacks"]
                      : runtime.sheetSection === "rewards" ? ["rewards"] : [])
      : runtime.openTab === "inventory" ? new Set(["inventory"]) : new Set();
  const hiddenSections = runtime.localView.hidden.filter((section) => visibleSections.has(section));
  if (!hiddenSections.length) return "";
  const hiddenMarkup = hiddenSections.map((section) => `<button type="button" class="local-restore-button eye-toggle" data-local-restore="${htmlEscape(section)}" title="Mostrar ${htmlEscape(localSectionLabel(section))} novamente" aria-label="Mostrar ${htmlEscape(localSectionLabel(section))} novamente">${restoreEyeIcon()}</button>`).join("");
  return `<details class="local-view-controls"><summary>Minha visualização · ${hiddenSections.length} oculta(s)</summary><div class="local-view-options">${hiddenMarkup}</div></details>`;
}

function renderTokenInfo() {
  const itemId = new URLSearchParams(window.location.search).get("itemId");
  const item = runtime.items.find((candidate) => candidate.id === itemId);
  const storedRecord = item?.metadata?.[META_KEY];
  const sheetData = getScenarioSheet(storedRecord);
  const sheet = normalizeSheet(sheetData || blankSheet(item?.name || ""));
  const record = recordForScenario(storedRecord);
  if (!item || !record?.sheet) {
    app.innerHTML = `<section class="token-info-card"><strong>${htmlEscape(item?.name || "Token sem ficha")}</strong><p>Este token ainda não tem uma ficha Animadversio vinculada.</p></section>`;
    return;
  }
  const publicField = (key) => runtime.role === "GM" || sheet.visible.includes(key);
  const fields = [];
  const add = (key, label, value, localSection) => {
    if (!publicField(key) || isLocallyHidden(localSection) || value === undefined || value === null || String(value).trim() === "") return;
    fields.push(`<div><span>${label}</span><strong>${htmlEscape(value)}</strong></div>`);
  };
  fields.push(`<div><span>Tipo</span><strong>${htmlEscape(actorTypeLabel(sheet.actorType))}</strong></div>`);
  add("race", `${getScenario()?.raceLabel || "Raça"}`, sheet.race, "identity");
  if (getScenario()?.extraIdentityLabel) add("essence", getScenario().extraIdentityLabel, sheet.essence, "identity");
  add("archetype", "Arquétipo", sheet.archetype, "identity");
  add("level", "Nível", sheet.level, "identity");
  add("VIT", "VIT", sheet.resources?.VIT, "resources");
  if (sheet.actorType === "enemy") {
    add("ND", "ND", sheet.combat?.nd, "combat");
    add("HDC", "HDC", sheet.combat?.hdc, "combat");
    add("MS", "MS", sheet.combat?.ms !== "" ? sheet.combat?.ms : sheet.combat?.hdc !== "" ? `1D6 + ${sheet.combat.hdc}` : "—", "combat");
  } else {
    add("HDC", "HDC", sheet.combat?.hdc, "combat");
  }
  add("TDP", "TDP", sheet.resources?.TDP, "combat");
  const visibleConditions = publicField("conditions") && !isLocallyHidden("conditions")
    ? sheet.conditions.filter((condition) => CONDITION_ICON_FILES[condition])
    : [];
  const conditionMarkup = visibleConditions.length
    ? `<section class="token-condition-strip" aria-label="Condições ativas"><strong>Condições ativas</strong><div>${visibleConditions.map((condition) => `<span title="${htmlEscape(`${condition}: ${CONDITION_EXPLANATIONS[condition] || "Condição ativa"}`)}"><img src="./conditions/${encodeURIComponent(CONDITION_ICON_FILES[condition])}?v=${APP_VERSION}" alt="${htmlEscape(condition)}" /><small>${htmlEscape(condition)}</small></span>`).join("")}</div></section>`
    : "";
  app.innerHTML = `<article class="token-info-card"><p class="eyebrow">${htmlEscape(actorTypeLabel(sheet.actorType))}</p><h1>${htmlEscape(sheet.name || item.name || "Token")}</h1>${conditionMarkup}<div class="token-info-grid">${fields.join("") || `<p class="subtle">Nenhuma informação principal está visível nesta carta.</p>`}</div></article>`;
}

async function closeHoverPopover() {
  window.clearTimeout(runtime.hoverCloseTimer);
  runtime.hoverCloseTimer = 0;
  if (!runtime.hoverPopoverId || !runtime.inOwlbear) return;
  const id = runtime.hoverPopoverId;
  runtime.hoverPopoverId = "";
  try { await OBR.popover.close(id); } catch { /* já foi fechada */ }
}

function cancelHoverTimer() {
  window.clearTimeout(runtime.hoverTimer);
  runtime.hoverTimer = 0;
  runtime.hoverTargetId = "";
}

async function setupHoverInspector(publicBase) {
  const iconUrl = new URL("inspect-token.svg", publicBase).href;
  try { await OBR.tool.removeMode(HOVER_MODE_ID); } catch { /* primeira instalação ou versão anterior */ }
  try { await OBR.tool.remove(HOVER_TOOL_ID); } catch { /* primeira instalação ou versão anterior */ }
  await OBR.tool.create({ id: HOVER_TOOL_ID, icons: [{ icon: iconUrl, label: "Examinar token" }] });
  await OBR.tool.createMode({
    id: HOVER_MODE_ID,
    icons: [{ icon: iconUrl, label: "Examinar token", filter: { activeTools: [HOVER_TOOL_ID] } }],
    onToolMove(_context, event) {
      const target = event.target;
      if (runtime.hoverPopoverId) {
        cancelHoverTimer();
        void closeHoverPopover();
        return;
      }
      if (!target || target.layer !== "CHARACTER" || target.metadata?.[CONDITION_ICON_KEY]) {
        cancelHoverTimer();
        return;
      }
      runtime.hoverPosition = event.pointerPosition;
      if (runtime.hoverTargetId === target.id) return;
      cancelHoverTimer();
      void closeHoverPopover();
      runtime.hoverTargetId = target.id;
      const targetId = target.id;
      runtime.hoverTimer = window.setTimeout(async () => {
        if (runtime.hoverTargetId !== targetId || !runtime.hoverPosition) return;
        const id = `${HOVER_TOOL_ID}/popover/${runtime.playerId || "local"}`;
        runtime.hoverPopoverId = id;
        const params = new URLSearchParams({ mode: "token-info", itemId: targetId });
        try {
          const screenPosition = await OBR.viewport.transformPoint(runtime.hoverPosition);
          await OBR.popover.open({
            id,
            url: new URL(`index.html?${params.toString()}`, publicBase).href,
            width: 360,
            height: 420,
            anchorPosition: { left: screenPosition.x, top: screenPosition.y },
            anchorReference: "POSITION",
            anchorOrigin: { horizontal: "RIGHT", vertical: "CENTER" },
            transformOrigin: { horizontal: "LEFT", vertical: "CENTER" },
            marginThreshold: 12,
          });
        } catch (error) {
          runtime.hoverPopoverId = "";
          console.warn("Não foi possível abrir o inspetor do token", error);
        }
      }, 1000);
    },
    onDeactivate() {
      cancelHoverTimer();
      void closeHoverPopover();
    },
  });
}

function tokenPoint(item) {
  const point = item?.position;
  return point && Number.isFinite(point.x) && Number.isFinite(point.y) ? { x: point.x, y: point.y } : null;
}

async function createCombatLink(source, target, kind) {
  if (!source || !target || source.id === target.id) return;
  const geometry = combatLinkGeometry(source, target);
  if (!geometry) return;
  const color = kind === "help" ? "#78f25f" : "#ff3b42";
  const segments = [
    ["shaft", geometry.shaft],
    ["arrow-a", geometry["arrow-a"]],
    ["arrow-b", geometry["arrow-b"]],
  ].map(([part, endpoints]) => buildLine()
    .startPosition(endpoints.start)
    .endPosition(endpoints.end)
    .strokeColor(color)
    .strokeWidth(4)
    .strokeOpacity(0.9)
    .layer("DRAWING")
    .metadata({ [COMBAT_LINK_KEY]: { sourceId: source.id, targetId: target.id, kind, part } })
    .build());
  await OBR.scene.items.addItems(segments);
}

function combatLinkGeometry(source, target, sceneGridDpi = runtime.sceneGridDpi) {
  const sourceCenter = tokenPoint(source);
  const targetCenter = tokenPoint(target);
  if (!sourceCenter || !targetCenter) return null;
  const dx = targetCenter.x - sourceCenter.x;
  const dy = targetCenter.y - sourceCenter.y;
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const radiusToward = (item) => {
    const imageDpi = Number(item.grid?.dpi) || 1;
    const sceneDpi = Number(sceneGridDpi) || 70;
    const width = (Number(item.image?.width) || 0) / imageDpi * sceneDpi * Math.abs(Number(item.scale?.x) || 1);
    const height = (Number(item.image?.height) || 0) / imageDpi * sceneDpi * Math.abs(Number(item.scale?.y) || 1);
    const radiusX = width / 2;
    const radiusY = height / 2;
    if (!Number.isFinite(radiusX) || !Number.isFinite(radiusY) || radiusX <= 0 || radiusY <= 0) return 16;
    const ellipseFactor = Math.hypot(ux / radiusX, uy / radiusY);
    return ellipseFactor > 0 ? 1 / ellipseFactor : 16;
  };
  const startOffset = Math.min(radiusToward(source) + 3, length * 0.3);
  const endOffset = Math.min(radiusToward(target) + 10, length * 0.3);
  const start = { x: sourceCenter.x + ux * startOffset, y: sourceCenter.y + uy * startOffset };
  const end = { x: targetCenter.x - ux * endOffset, y: targetCenter.y - uy * endOffset };
  const shaftLength = Math.hypot(end.x - start.x, end.y - start.y) || 1;
  const wingLength = Math.min(20, shaftLength * 0.35);
  const wingWidth = Math.min(10, shaftLength * 0.18);
  const wingA = { x: end.x - ux * wingLength - uy * wingWidth, y: end.y - uy * wingLength + ux * wingWidth };
  const wingB = { x: end.x - ux * wingLength + uy * wingWidth, y: end.y - uy * wingLength - ux * wingWidth };
  return {
    shaft: { start, end },
    "arrow-a": { start: end, end: wingA },
    "arrow-b": { start: end, end: wingB },
  };
}

function scheduleCombatLinkSync(items) {
  if (runtime.role !== "GM" || !runtime.inOwlbear) return;
  runtime.combatLinkPendingItems = items;
  if (runtime.combatLinkSyncTimer) window.clearTimeout(runtime.combatLinkSyncTimer);
  runtime.combatLinkSyncTimer = window.setTimeout(() => {
    runtime.combatLinkSyncTimer = 0;
    const latestItems = runtime.combatLinkPendingItems;
    runtime.combatLinkPendingItems = null;
    void syncCombatLinks(latestItems);
  }, 120);
}

async function syncCombatLinks(items = null) {
  if (runtime.role !== "GM" || !runtime.inOwlbear) return;
  if (runtime.combatLinkSyncBusy) {
    runtime.combatLinkSyncRequested = true;
    if (Array.isArray(items)) runtime.combatLinkPendingItems = items;
    return;
  }
  runtime.combatLinkSyncBusy = true;
  let sceneItems = items;
  try {
    do {
      runtime.combatLinkSyncRequested = false;
      sceneItems = runtime.combatLinkPendingItems || sceneItems || await OBR.scene.items.getItems();
      runtime.combatLinkPendingItems = null;
      const byId = new Map(sceneItems.map((item) => [item.id, item]));
      const links = sceneItems.filter((item) => item.metadata?.[COMBAT_LINK_KEY]);
      const remove = [];
      const updates = [];
      for (const link of links) {
        const metadata = link.metadata[COMBAT_LINK_KEY];
        const source = byId.get(metadata.sourceId);
        const target = byId.get(metadata.targetId);
        const sourcePoint = tokenPoint(source);
        const targetPoint = tokenPoint(target);
        if (!source || !target || source.layer !== "CHARACTER" || target.layer !== "CHARACTER" || !sourcePoint || !targetPoint) {
          remove.push(link.id);
        } else {
          const geometry = combatLinkGeometry(source, target, runtime.sceneGridDpi);
          const { start, end } = geometry?.[metadata.part] || {};
          if (!start || !end) {
            remove.push(link.id);
            continue;
          }
          if (link.startPosition?.x !== start.x || link.startPosition?.y !== start.y || link.endPosition?.x !== end.x || link.endPosition?.y !== end.y) {
            updates.push({ link, start, end });
          }
        }
      }
      if (remove.length) await OBR.scene.items.deleteItems(remove);
      if (updates.length) await OBR.scene.items.updateItems(updates.map(({ link }) => link), (mutableItems) => {
        for (const item of mutableItems) {
          const update = updates.find(({ link }) => link.id === item.id);
          if (!update) continue;
          item.startPosition = update.start;
          item.endPosition = update.end;
        }
      });
      sceneItems = null;
    } while (runtime.combatLinkSyncRequested);
  } catch (error) {
    console.warn("Não foi possível atualizar as ligações entre tokens", error);
  } finally {
    runtime.combatLinkSyncBusy = false;
  }
}

async function createCombatLinkBetween(sourceId, targetId, kind) {
  try {
    const items = await OBR.scene.items.getItems([sourceId, targetId]);
    const source = items.find((item) => item.id === sourceId && item.layer === "CHARACTER");
    const target = items.find((item) => item.id === targetId && item.layer === "CHARACTER");
    if (!source || !target) return false;
    await createCombatLink(source, target, kind);
    return true;
  } catch (error) {
    console.warn("Não foi possível criar a ligação entre tokens", error);
    return false;
  }
}

function showCombatLinkNotification(message, variant = "INFO") {
  void OBR.notification.show(message, variant).catch((error) => console.warn("Não foi possível mostrar o aviso da ligação", error));
}

function finishCombatLinkSelection(sourceId, targetId, kind) {
  void (async () => {
    const created = await createCombatLinkBetween(sourceId, targetId, kind);
    const typeLabel = kind === "help" ? "Ajuda (verde)" : "Ataque (vermelho)";
    showCombatLinkNotification(created ? `${typeLabel}: seta criada da origem para o destino.` : `Não foi possível criar a ligação de ${kind === "help" ? "ajuda" : "ataque"} entre os tokens.`, created ? "SUCCESS" : "ERROR");
  })();
}

function handleCombatLinkToolClick(context, event) {
  if (runtime.role !== "GM") return false;
  const target = !event.transformer && event.target?.layer === "CHARACTER" ? event.target : null;
  if (!target) {
    if (runtime.combatLinkSourceId) {
      runtime.combatLinkSourceId = "";
      runtime.combatLinkKind = "attack";
      showCombatLinkNotification("Seleção cancelada. Clique no token de origem para começar.", "WARNING");
    } else {
      showCombatLinkNotification("Clique diretamente em um token para escolher a origem da ligação.", "WARNING");
    }
    return false;
  }

  if (!runtime.combatLinkSourceId) {
    runtime.combatLinkSourceId = target.id;
    runtime.combatLinkKind = context?.metadata?.kind === "help" ? "help" : "attack";
    const kindLabel = runtime.combatLinkKind === "help" ? "Ajuda (verde)" : "Ataque (vermelho)";
    showCombatLinkNotification(`${kindLabel} · origem: ${target.name || "token"}. Agora clique no destino.`);
    return false;
  }

  const sourceId = runtime.combatLinkSourceId;
  const kind = runtime.combatLinkKind === "help" ? "help" : "attack";
  runtime.combatLinkSourceId = "";
  runtime.combatLinkKind = "attack";
  if (sourceId === target.id) {
    showCombatLinkNotification("Escolha dois tokens diferentes para criar a ligação.", "WARNING");
    return false;
  }
  finishCombatLinkSelection(sourceId, target.id, kind);
  return false;
}

async function setupCombatLinkTool(publicBase) {
  try { runtime.sceneGridDpi = Number(await OBR.scene.grid.getDpi()) || 70; }
  catch (error) { console.warn("Não foi possível ler a escala da grade para as ligações", error); }
  OBR.scene.grid.onChange((grid) => {
    runtime.sceneGridDpi = Number(grid?.dpi) || 70;
    void OBR.scene.items.getItems().then((items) => scheduleCombatLinkSync(items)).catch((error) => console.warn("Não foi possível ajustar as ligações à nova escala da grade", error));
  });
  const iconUrl = new URL("link-token.svg", publicBase).href;
  try { await OBR.tool.removeMode(COMBAT_LINK_MODE_ID); } catch { /* primeira instalação */ }
  try { await OBR.tool.remove(COMBAT_LINK_TOOL_ID); } catch { /* primeira instalação */ }
  await OBR.tool.create({ id: COMBAT_LINK_TOOL_ID, icons: [{ icon: iconUrl, label: "Ligar tokens", filter: { roles: ["GM"] } }] });
  await OBR.tool.createMode({
    id: COMBAT_LINK_MODE_ID,
    icons: [{ icon: iconUrl, label: "Clique na origem e no destino", filter: { activeTools: [COMBAT_LINK_TOOL_ID], roles: ["GM"] } }],
    onToolClick(context, event) {
      return handleCombatLinkToolClick(context, event);
    },
    onKeyDown(event) {
      if (event.key === "Escape" && runtime.combatLinkSourceId) {
        runtime.combatLinkSourceId = "";
        runtime.combatLinkKind = "attack";
        showCombatLinkNotification("Seleção cancelada.", "WARNING");
      }
    },
    onDeactivate() { runtime.combatLinkSourceId = ""; runtime.combatLinkKind = "attack"; },
  });
}

function localPanelControls(section) {
  const collapsed = localSectionIsCollapsed(section);
  return `<div class="local-panel-controls"><button type="button" class="text-button local-collapse-button" data-local-toggle-collapse="${htmlEscape(section)}">${collapsed ? "Expandir esta seção" : "Recolher esta seção"}</button>${localHideButton(section)}</div>`;
}

function collectSearchEntries(sheet, record, item, cardMode = false) {
  const visible = new Set(sheet.visible || []);
  const entries = [];
  const add = (section, label, value, tab, sheetSection, visibilityKey) => {
    if (value === undefined || value === null || String(value).trim() === "") return;
    if (isLocallyHidden(section)) return;
    if (!cardMode && ["identity", "attributes", "resources", "combat", "conditions", "psychology"].includes(section) && isLocallyHidden("sheet-data")) return;
    if (cardMode && visibilityKey && !visible.has(visibilityKey)) return;
    entries.push({ section, label, value: String(value), tab, sheetSection });
  };
  const sheetTab = (section) => section === "inventory" ? "inventory" : "sheet";
  const addSheet = (section, label, value, key) => {
    const sheetSection = section === "inventory" ? "inventory" : ["background", "description", "spells", "abilities", "weapons", "enemy-attacks"].includes(section) ? section : "data";
    add(section, label, value, sheetTab(section), sheetSection, key);
  };
  const actorName = sheet.name || item?.name || "";
  addSheet("identity", "Nome", actorName, "name");
  addSheet("identity", "Jogador responsável", sheet.playerName || record?.ownerName, "playerName");
  addSheet("identity", "Raça", sheet.race, "race");
  addSheet("identity", "Arquétipo", sheet.archetype, "archetype");
  addSheet("identity", "Nível", sheet.level, "level");
  if (sheet.actorType !== "enemy") {
    for (const [key, label] of ATTRIBUTES) addSheet("attributes", label, sheet.attributes?.[key], "attributes");
  }
  for (const [key, label] of RESOURCES) {
    if (key !== "PDM" && (sheet.actorType !== "enemy" || key === "VIT")) addSheet("resources", label, sheet.resources?.[key], key);
  }
  if (sheet.actorType === "enemy") {
    addSheet("combat", "Nível de Dificuldade (ND)", sheet.combat?.nd, "ND");
    addSheet("combat", "Habilidade de Combate (HDC)", sheet.combat?.hdc, "HDC");
    addSheet("combat", "Margem de Sucesso (MS)", sheet.combat?.ms, "MS");
  } else addSheet("combat", "Habilidade de Combate (HDC)", sheet.combat?.hdc, "HDC");
  addSheet("combat", "Taxa de Proteção (TDP)", sheet.resources?.TDP, "TDP");
  if (sheet.actorType !== "enemy") addSheet("combat", "Pontos de Melhoria (PDM)", sheet.resources?.PDM, "PDM");
  if (sheet.actorType !== "enemy") {
    addSheet("conditions", "Condições", sheet.conditions?.join(", "), "conditions");
    for (const [key, label] of [["mania", "Mania"], ["phobia", "Fobia"], ["trauma", "Trauma"]]) addSheet("psychology", label, sheet.psychology?.[key], key);
  }
  normalizeInventoryItems(sheet.inventory).forEach((entry, index) => addSheet("inventory", `${entry.name || `Item ${index + 1}`} · quantidade ${entry.quantity} · custo de MOB ${entry.weight}`, `${entry.name} ${entry.quantity} ${entry.weight} ${entry.description}`, "inventory"));
  addSheet("background", "Antecedentes", sheet.background, "background");
  addSheet("description", "Descrição", sheet.description, "description");
  (sheet.spells || []).forEach((entry) => addSheet("spells", entry.name || spellLabel(), `${entry.category || ""} ${entry.description || ""} ${entry.effect || ""}`, "spells"));
  (sheet.abilities || []).forEach((entry) => addSheet("abilities", entry.name || "Habilidade", `${entry.type || ""} ${entry.description || ""} ${entry.effect || ""}`, "abilities"));
  (sheet.actorType === "enemy" ? sheet.enemyAttacks || [] : sheet.weapons || []).forEach((entry) => addSheet(sheet.actorType === "enemy" ? "enemy-attacks" : "weapons", entry.name || (sheet.actorType === "enemy" ? "Ataque" : "Armamento"), `${entry.damage || ""} ${entry.sanLoss || ""} ${entry.description || ""}`, "weapons"));
  (sheet.rewards || []).forEach((entry, index) => addSheet("rewards", entry.name || `Recompensa ${index + 1}`, entry.description || "", "rewards"));
  return entries;
}

function renderQuickSearch(sheet, record, item, cardMode = false) {
  return `<div class="quick-search" data-search-mode="${cardMode ? "card" : "sheet"}"><label for="quick-search">Buscar nesta ${cardMode ? "carta" : "ficha"}</label><input id="quick-search" type="search" placeholder="Ex.: ${htmlEscape(resourceLabel("VIT").toLowerCase())}, ${htmlEscape(spellLabel().toLowerCase())}, descrição…" autocomplete="off" /><div id="quick-search-results" class="quick-search-results" hidden></div></div>${renderLocalViewControls()}`;
}

function bindLocalViewControls() {
  document.querySelectorAll("[data-local-hide]").forEach((button) => button.addEventListener("click", () => {
    const section = button.dataset.localHide;
    if (!runtime.localView.hidden.includes(section)) runtime.localView.hidden.push(section);
    saveLocalViewPreferences();
    render();
  }));
  document.querySelectorAll("[data-local-restore]").forEach((button) => button.addEventListener("click", () => {
    runtime.localView.hidden = runtime.localView.hidden.filter((section) => section !== button.dataset.localRestore);
    saveLocalViewPreferences();
    render();
  }));
  document.querySelectorAll("[data-local-toggle-collapse]").forEach((button) => button.addEventListener("click", () => {
    const section = button.dataset.localToggleCollapse;
    runtime.localView.collapsed[section] = !localSectionIsCollapsed(section);
    saveLocalViewPreferences();
    render();
  }));
  document.querySelectorAll("[data-local-collapse]").forEach((details) => details.addEventListener("toggle", () => {
    runtime.localView.collapsed[details.dataset.localCollapse] = !details.open;
    saveLocalViewPreferences();
  }));
}

function bindQuickSearch(sheet, record, item, cardMode = false) {
  const input = document.querySelector("#quick-search");
  const results = document.querySelector("#quick-search-results");
  if (!input || !results) return;
  input.addEventListener("input", () => {
    const query = input.value.trim().toLocaleLowerCase("pt-BR");
    if (!query) { results.hidden = true; results.innerHTML = ""; return; }
    const searchSheet = cardMode ? sheet : runtime.sheet;
    const searchRecord = cardMode ? record : activeRecord();
    const searchItem = cardMode ? item : runtime.items.find((candidate) => candidate.id === runtime.selectedItemId);
    const entries = collectSearchEntries(searchSheet, searchRecord, searchItem, cardMode);
    const matches = entries.filter((entry) => `${entry.label} ${entry.value}`.toLocaleLowerCase("pt-BR").includes(query)).slice(0, 10);
    results.innerHTML = matches.length
      ? matches.map((entry) => `<button type="button" class="quick-search-result" data-search-tab="${entry.tab}" data-search-section="${entry.section}" data-search-label="${htmlEscape(entry.label)}"><strong>${htmlEscape(entry.label)}</strong><span>${htmlEscape(entry.value.slice(0, 160))}</span></button>`).join("")
      : `<p class="quick-search-empty">Nenhum resultado nesta visualização.</p>`;
    results.hidden = false;
    results.querySelectorAll("[data-search-section]").forEach((button) => button.addEventListener("click", () => {
      const section = button.dataset.searchSection;
      if (cardMode) {
        document.querySelector(`#card-section-${CSS.escape(section)} details`)?.setAttribute("open", "");
        if (section === "inventory") document.querySelector('#card-section-inventory [data-local-collapse="inventoryOlder"]')?.setAttribute("open", "");
        document.querySelector(`#card-section-${CSS.escape(section)}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        runtime.openTab = section === "inventory" ? "inventory" : "sheet";
        if (runtime.openTab === "sheet") runtime.sheetSection = ["attributes", "resources", "conditions", "psychology", "combat", "identity"].includes(section) ? "data" : section;
        render();
        requestAnimationFrame(() => {
          const selector = section === "inventory" ? '[data-panel="inventory"].active' : `[data-local-section="${CSS.escape(runtime.sheetSection === "data" ? "sheet-data" : section)}"]`;
          document.querySelector(selector)?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      }
      input.value = "";
      results.hidden = true;
    }));
  });
  if (!window.__animadversioSearchCloseBound) {
    document.addEventListener("pointerdown", (event) => {
      if (!event.target.closest(".quick-search")) {
        const activeResults = document.querySelector("#quick-search-results");
        if (activeResults) activeResults.hidden = true;
      }
    });
    window.__animadversioSearchCloseBound = true;
  }
}

function normalizeSettings(settings = {}) {
  settings = settings && typeof settings === "object" ? settings : {};
  const fields = Array.isArray(settings.playerEditableFields) ? settings.playerEditableFields : [];
  const customScenarios = Array.isArray(settings.customScenarios) ? settings.customScenarios.filter((scenario) => scenario && typeof scenario.id === "string" && typeof scenario.name === "string").slice(0, 50).map((scenario) => ({
    id: scenario.id.slice(0, 80), name: scenario.name.slice(0, 100), logo: safeLogoSource(scenario.logo),
    status: "playable", raceLabel: String(scenario.raceLabel || "Raça").slice(0, 60), extraIdentityLabel: String(scenario.extraIdentityLabel || "").slice(0, 60),
    races: (Array.isArray(scenario.races) ? scenario.races : []).map((value) => String(value).slice(0, 100)).filter(Boolean).slice(0, 40),
    archetypes: (Array.isArray(scenario.archetypes) ? scenario.archetypes : []).map((value) => String(value).slice(0, 100)).filter(Boolean).slice(0, 40),
  })) : [];
  const scenarioId = [...SCENARIOS, ...customScenarios].some(({ id }) => id === settings.activeScenarioId) ? settings.activeScenarioId : "";
  const adventures = Array.isArray(settings.adventures) ? settings.adventures.filter((entry) => entry && typeof entry.id === "string" && typeof entry.scenarioId === "string" && typeof entry.name === "string").slice(0, 200).map((entry) => ({
    id: entry.id.slice(0, 100), scenarioId: entry.scenarioId.slice(0, 80), name: entry.name.slice(0, 120), logo: safeLogoSource(entry.logo),
  })) : [];
  const lastAdventureByScenario = settings.lastAdventureByScenario && typeof settings.lastAdventureByScenario === "object" ? Object.fromEntries(Object.entries(settings.lastAdventureByScenario).filter(([key, value]) => typeof key === "string" && typeof value === "string").slice(0, 100)) : {};
  const activeAdventureId = adventures.some((entry) => entry.id === settings.activeAdventureId && entry.scenarioId === scenarioId) ? settings.activeAdventureId : "";
  const scenarioTemplates = settings.scenarioTemplates && typeof settings.scenarioTemplates === "object" ? settings.scenarioTemplates : {};
  return {
    activeScenarioId: scenarioId,
    activeAdventureId,
    lastAdventureByScenario,
    adventures,
    customScenarios,
    scenarioTemplates,
    playerEditableFields: [...new Set(fields.filter((field) => EDIT_GROUPS.some(([key]) => key === field)))],
  };
}

function allScenarios() { return [...SCENARIOS, ...(runtime.settings.customScenarios || [])]; }

function safeLogoSource(value) {
  const source = typeof value === "string" ? value.slice(0, 1_000_000) : "";
  if (/^data:image\/(webp|jpeg|png);base64,/i.test(source)) return source;
  if (/^\.\/(?!\.\/)[a-z0-9_./-]+\.svg(?:\?v=[\w.-]+)?$/i.test(source)) return source;
  return "";
}

function getScenario(scenarioId = runtime.settings.activeScenarioId) {
  return allScenarios().find((scenario) => scenario.id === scenarioId) || null;
}

function getAdventure(adventureId = runtime.settings.activeAdventureId) {
  return runtime.settings.adventures.find((adventure) => adventure.id === adventureId) || null;
}

function getScenarioTemplate(scenarioId = runtime.settings.activeScenarioId) {
  const stored = runtime.settings.scenarioTemplates?.[scenarioId] || {};
  const labelMap = (base, overrides) => Object.fromEntries(Object.entries(base).map(([key, value]) => [key, String(overrides?.[key] || value).slice(0, 60)]));
  const weaponTemplates = Array.isArray(stored.weaponTemplates) ? stored.weaponTemplates.filter((entry) => entry && typeof entry === "object").slice(0, 100).map((entry) => ({ name: String(entry.name || "").slice(0, 100), damage: String(entry.damage || "1D6").slice(0, 60), rarity: String(entry.rarity || "").slice(0, 60), description: String(entry.description || "").slice(0, 2000) })) : [];
  const situationalActions = Array.isArray(stored.situationalActions)
    ? stored.situationalActions.filter((entry) => entry && typeof entry === "object").slice(0, 9).map((entry) => ({ name: String(entry.name || "").slice(0, 100), description: String(entry.description || "").slice(0, 2000), race: String(entry.race || "").slice(0, 100), resource: COST_RESOURCES.some(([key]) => key === entry.resource) ? entry.resource : "HAB", resourceCost: String(Math.max(0, Math.min(99, Number(entry.resourceCost) || 0))), costsHab: entry.costsHab !== false }))
    : Array.from({ length: 6 }, () => ({ name: "", description: "", race: "", resource: "HAB", resourceCost: "1", costsHab: true }));
  while (situationalActions.length < 6) situationalActions.push({ name: "", description: "", race: "", resource: "HAB", resourceCost: "1", costsHab: true });
  const actionCostsByArchetype = {};
  if (stored.actionCostsByArchetype && typeof stored.actionCostsByArchetype === "object") {
    for (const [archetype, actionCosts] of Object.entries(stored.actionCostsByArchetype).slice(0, 100)) {
      if (!actionCosts || typeof actionCosts !== "object") continue;
      actionCostsByArchetype[String(archetype).slice(0, 100)] = {};
      for (const { key } of COMBAT_ACTION_COSTS) {
        const cost = actionCosts[key]; if (!cost || typeof cost !== "object") continue;
        const amount = Number(cost.amount);
        actionCostsByArchetype[String(archetype).slice(0, 100)][key] = { resource: COST_RESOURCES.some(([resource]) => resource === cost.resource) ? cost.resource : "EXE", amount: String(Number.isFinite(amount) ? Math.max(0, Math.min(99, amount)) : 0) };
      }
    }
  }
  return {
    resourceLabels: labelMap(DEFAULT_RESOURCE_LABELS, stored.resourceLabels),
    actionLabels: labelMap(DEFAULT_ACTION_LABELS, stored.actionLabels),
    spellLabel: String(stored.spellLabel || "Feitiço").slice(0, 40),
    actionCostsByArchetype,
    situationalActions,
    weaponTemplates,
  };
}

function resourceLabel(key) { return getScenarioTemplate().resourceLabels[key] || DEFAULT_RESOURCE_LABELS[key] || key; }
function resourceShortLabel(key) { return (resourceLabel(key).split("(")[0] || key).trim(); }
function actionLabel(key) { return getScenarioTemplate().actionLabels[key] || DEFAULT_ACTION_LABELS[key] || key; }
function spellLabel() { return getScenarioTemplate().spellLabel; }
function spellLabelPlural() {
  const singular = spellLabel();
  if (/^poder$/i.test(singular)) return "Poderes";
  if (/^técnica$/i.test(singular)) return "Técnicas";
  if (/^magia$/i.test(singular)) return "Magias";
  return `${singular}s`;
}

function situationalActionMatchesRace(action, race) {
  if (!action?.race || !race) return true;
  const normalize = (value) => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLocaleLowerCase("pt-BR");
  const variants = (value) => {
    const normalized = normalize(value);
    const parenthetical = normalized.match(/\(([^)]+)\)/)?.[1];
    return [normalized.replace(/\s*\([^)]*\)/g, "").trim(), ...(parenthetical ? [parenthetical] : [])];
  };
  return variants(action.race).some((variant) => variants(race).includes(variant));
}

function availableSituationalActions(sheet = runtime.sheet) {
  return getScenarioTemplate().situationalActions.map((action, templateIndex) => ({ ...action, templateIndex })).filter((action) => action.name.trim() && situationalActionMatchesRace(action, sheet?.race));
}
function scenarioScopeKey(scenarioId = runtime.settings.activeScenarioId, adventureId = runtime.settings.activeAdventureId) {
  return adventureId ? `${scenarioId}::${adventureId}` : scenarioId;
}

function getScenarioSheet(record, scenarioId = runtime.settings.activeScenarioId, adventureId = scenarioId === runtime.settings.activeScenarioId ? runtime.settings.activeAdventureId : "") {
  if (!record || !scenarioId) return null;
  const storedSheets = record.sheetsByScenario;
  const scopeKey = scenarioScopeKey(scenarioId, adventureId);
  if (storedSheets && typeof storedSheets === "object" && storedSheets[scopeKey]) return storedSheets[scopeKey];
  const isCurrentLegacyAdventure = !adventureId || runtime.settings.lastAdventureByScenario?.[scenarioId] === adventureId;
  if (isCurrentLegacyAdventure && storedSheets && typeof storedSheets === "object" && storedSheets[scenarioId]) return storedSheets[scenarioId];
  if (!record.sheet) return null;
  const legacyScenarioId = record.scenarioId || "pernopola";
  return legacyScenarioId === scenarioId && isCurrentLegacyAdventure && (!record.adventureId || record.adventureId === adventureId) ? record.sheet : null;
}

function recordForScenario(record, scenarioId = runtime.settings.activeScenarioId, adventureId = scenarioId === runtime.settings.activeScenarioId ? runtime.settings.activeAdventureId : "") {
  const sheet = getScenarioSheet(record, scenarioId, adventureId);
  return sheet ? { ...record, sheet, scenarioId, adventureId, hasScenarioSheet: true } : null;
}

function storeScenarioSheet(record, sheet, scenarioId = runtime.settings.activeScenarioId, adventureId = scenarioId === runtime.settings.activeScenarioId ? runtime.settings.activeAdventureId : "") {
  const sheetsByScenario = { ...(record?.sheetsByScenario || {}) };
  if (record?.sheet) {
    const legacyScenarioId = record.scenarioId || "pernopola";
    if (!sheetsByScenario[legacyScenarioId]) sheetsByScenario[legacyScenarioId] = structuredClone(record.sheet);
  }
  sheetsByScenario[scenarioScopeKey(scenarioId, adventureId)] = structuredClone(sheet);
  return {
    ...(record || {}),
    scenarioId,
    adventureId,
    sheetsByScenario,
    sheet: structuredClone(sheet),
  };
}

function readScenarioCombatState(stored, scenarioId = runtime.settings.activeScenarioId, adventureId = scenarioId === runtime.settings.activeScenarioId ? runtime.settings.activeAdventureId : "") {
  if (stored?.scenarioStates && typeof stored.scenarioStates === "object") {
    const scopeKey = scenarioScopeKey(scenarioId, adventureId);
    if (stored.scenarioStates[scopeKey]) return stored.scenarioStates[scopeKey];
    const isCurrentLegacyAdventure = !adventureId || runtime.settings.lastAdventureByScenario?.[scenarioId] === adventureId;
    return isCurrentLegacyAdventure ? stored.scenarioStates[scenarioId] || {} : {};
  }
  return scenarioId === "pernopola" ? stored || {} : {};
}

function storeScenarioCombatState(stored, state, scenarioId = runtime.settings.activeScenarioId, adventureId = scenarioId === runtime.settings.activeScenarioId ? runtime.settings.activeAdventureId : "") {
  const scenarioStates = { ...(stored?.scenarioStates || {}) };
  if (!stored?.scenarioStates && stored && typeof stored === "object" && Object.keys(stored).length) {
    scenarioStates.pernopola = structuredClone(stored);
  }
  scenarioStates[scenarioScopeKey(scenarioId, adventureId)] = structuredClone(state);
  return { schemaVersion: 1, scenarioStates };
}

function activeRecord() {
  return runtime.record || {
    ownerPlayerId: "",
    ownerName: "",
    sheet: runtime.sheet,
  };
}

function canEdit(record = activeRecord()) {
  if (!runtime.inOwlbear) return true;
  return runtime.role === "GM" || Boolean(record.ownerPlayerId && record.ownerPlayerId === runtime.playerId);
}

function canEditField(group, record = activeRecord()) {
  if (!runtime.inOwlbear) return true;
  if (runtime.role === "GM") return true;
  if (group === "type" || group === "cardVisibility") return false;
  return Boolean(record?.ownerPlayerId === runtime.playerId && runtime.settings.playerEditableFields.includes(group));
}

function canManageOwnedRule(record = activeRecord()) {
  if (!runtime.inOwlbear) return true;
  return runtime.role === "GM" || Boolean(record?.ownerPlayerId && record.ownerPlayerId === runtime.playerId);
}

function inputField(label, name, value, options = {}) {
  const { type = "text", step, min, max, className = "", editGroup = "identity", disabled = false, tooltip = "" } = options;
  const numeric = type === "number" ? "inputmode=\"decimal\"" : "";
  const id = `animadversio-field-${++fieldIdSequence}`;
  const example = options.example || helpExampleForTitle(label);
  return `<div class="field ${className}">${fieldTitleMarkup(label, tooltip, example, id)}<input id="${id}" data-field="${name}" data-edit-group="${editGroup}" type="${type}" value="${htmlEscape(value)}" ${step ? `step="${step}"` : ""} ${min !== undefined ? `min="${min}"` : ""} ${max !== undefined ? `max="${max}"` : ""} ${numeric} ${disabled || !canEditField(editGroup) ? "disabled" : ""} /></div>`;
}

function textareaField(label, name, value, options = {}) {
  const { className = "", editGroup = "identity", disabled = false, tooltip = "", example = "", placeholder = "", rows = 6 } = options;
  const id = `animadversio-field-${++fieldIdSequence}`;
  return `<div class="field ${className}">${fieldTitleMarkup(label, tooltip, example, id)}<textarea id="${id}" data-field="${name}" data-edit-group="${editGroup}" rows="${rows}" ${disabled || !canEditField(editGroup) ? "disabled" : ""} placeholder="${htmlEscape(placeholder)}">${htmlEscape(value)}</textarea></div>`;
}

function identityProfileField(label, name, value, suggestions = []) {
  const id = `animadversio-field-${++fieldIdSequence}`;
  const listId = `${id}-options`;
  const list = suggestions.length ? `<datalist id="${listId}">${suggestions.map((suggestion) => `<option value="${htmlEscape(suggestion)}"></option>`).join("")}</datalist>` : "";
  return `<div class="field">${fieldTitleMarkup(label, `Opções sugeridas para ${getScenario()?.name || "o cenário"}. O campo continua editável para permitir variações da mesa.`, "Escolha uma sugestão ou digite outra opção.", id)}<input id="${id}" data-field="${name}" data-edit-group="identity" type="text" list="${list ? listId : ""}" value="${htmlEscape(value)}" ${!canEditField("identity") ? "disabled" : ""} />${list}</div>`;
}

function playerOptions(record) {
  const people = [
    { id: runtime.playerId, name: `${runtime.playerName} (você)` },
    ...runtime.players.filter((player) => player.id !== runtime.playerId).map((player) => ({ id: player.id, name: player.name || `Jogador (${String(player.id).slice(0, 6)})` })),
  ];
  const unique = [...new Map(people.map((person) => [person.id, person])).values()];
  if (record.ownerPlayerId && !unique.some((person) => person.id === record.ownerPlayerId)) {
    unique.push({ id: record.ownerPlayerId, name: `${record.ownerName || `Jogador ${String(record.ownerPlayerId).slice(0, 6)}`} (offline)` });
  }
  return unique.map((person) => `<option value="${htmlEscape(person.id)}" ${record.ownerPlayerId === person.id ? "selected" : ""}>${htmlEscape(person.name)}</option>`).join("");
}

function normalizePartyPlayers(players) {
  if (!Array.isArray(players)) return [];
  return players.filter((player) => player?.id).map((player) => {
    const sharedName = player.metadata?.[PLAYER_PROFILE_KEY]?.name;
    const shortId = String(player.id).slice(0, 6);
    const color = typeof player.color === "string" && player.color.trim() ? ` · ${player.color}` : "";
    return {
      ...player,
      name: String(player.name || sharedName || `Jogador ${shortId}${color}`),
    };
  });
}

function actorTypeLabel(type) {
  return type === "enemy" ? "Inimigo" : type === "ally" ? "NPC" : "Personagem";
}

function sheetTitle(type) {
  return type === "enemy" ? "Ficha de Inimigo" : type === "ally" ? "Ficha de NPC" : type === "player" ? "Ficha de Personagem" : "Ficha";
}

function getCombatants() {
  const scenarioId = runtime.settings.activeScenarioId;
  if (!scenarioId || getScenario(scenarioId)?.status !== "playable") return [];
  return runtime.items
    .filter((item) => item.layer === "CHARACTER" && getScenarioSheet(item.metadata?.[META_KEY], scenarioId))
    .map((item) => ({ item, record: recordForScenario(item.metadata[META_KEY], scenarioId), sheet: normalizeSheet(getScenarioSheet(item.metadata[META_KEY], scenarioId)) }));
}

function parseWeapons(value) {
  return String(value || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const [name, damage, description] = line.split("|").map((part) => part.trim());
    return { name: name || "Arma", damage: damage || "1D6", description: description || "" };
  });
}

function parseEnemyAttacks(value) {
  return String(value || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const [name, damage, sanLoss, description] = line.split("|").map((part) => part.trim());
    return { name: name || "Ataque", damage: damage || "1D6", sanLoss: Number(sanLoss) || 0, description: description || "" };
  });
}

function renderWeaponOptions(sheet, selectedIndex = 0) {
  const entries = sheet?.actorType === "enemy" ? sheet.enemyAttacks || [] : sheet?.weapons || [];
  if (!entries.length) return `<option value="0">Dano manual · 1D6</option>`;
  return entries.map((entry, index) => `<option value="${index}" ${String(index) === String(selectedIndex) ? "selected" : ""}>${htmlEscape(entry.name)} · ${htmlEscape(entry.damage)}</option>`).join("");
}

function renderActionCostEditor(sheet, record) {
  const editable = canEditField("combat", record);
  const explanation = "Configure qual recurso cada ação consome e quanto será gasto. O custo é cobrado mesmo se a tentativa falhar; as ações também consomem espaço do turno.";
  return `<div class="section-heading"><div><span class="section-kicker">CUSTO POR USO</span><div class="section-title-line"><h2>Custos das ações</h2>${helpIconButton("Custos das ações", explanation, "Exemplo: Ataque pode custar 2 EXE; se o teste falhar, os 2 EXE ainda são pagos.")}</div></div></div>
    <div class="form-grid action-cost-grid">${COMBAT_ACTION_COSTS.map(({ key }) => `<div class="action-cost-row"><strong>${htmlEscape(actionLabel(key))}</strong><label class="field"><span>Recurso</span><select data-action-cost="${key}" data-cost-field="resource" ${editable ? "" : "disabled"}>${COST_RESOURCES.map(([resource]) => `<option value="${resource}" ${sheet.actionCosts?.[key]?.resource === resource ? "selected" : ""}>${htmlEscape(resourceLabel(resource))}</option>`).join("")}</select></label><label class="field"><span>Quantidade</span><input type="number" min="0" data-action-cost="${key}" data-cost-field="amount" value="${htmlEscape(sheet.actionCosts?.[key]?.amount ?? "0")}" ${editable ? "" : "disabled"} /></label></div>`).join("")}</div>`;
}

function renderGradeBonusEditor(sheet, record, action, title, sequence, explanation, choices) {
  const editable = canManageOwnedRule(record);
  return `<section class="defense-bonus-editor grade-bonus-editor" data-grade-order="${sequence}"><div class="section-heading"><div><span class="section-kicker">AÇÃO ${sequence} DE 3</span><div class="section-title-line"><h3>Bônus por Grau de ${htmlEscape(title)}</h3>${helpIconButton(`Bônus por Grau de ${title}`, explanation, "Exemplo: um resultado 16 alcança o Grau 2; só o efeito configurado para o Grau 2 é aplicado.")}</div></div></div><div class="form-grid defense-grade-grid">${[1, 2, 3].map((grade) => {
    const key = `grade${grade}`;
    const threshold = [12, 15, 18][grade - 1];
    const gradeHelp = `Grau ${grade}: alcançado quando o resultado final é igual ou maior que ${threshold}. Só o maior Grau alcançado no teste é aplicado.`;
    const gradeExample = `Exemplo: resultado ${threshold} alcança exatamente o Grau ${grade}.`;
    return `<div class="field">${fieldTitleMarkup(`Grau ${grade} · resultado ≥ ${threshold}`, gradeHelp, gradeExample)}<select data-grade-bonus="${action}" data-grade="${key}" ${editable ? "" : "disabled"}>${choices.map(([value, label]) => `<option value="${value}" ${sheet.combat[`${action}Bonuses`]?.[key] === value ? "selected" : ""}>${htmlEscape(label)}</option>`).join("")}</select></div>`;
  }).join("")}</div></section>`;
}

function renderGradeBonusEditors(sheet, record) {
  return [
    renderGradeBonusEditor(sheet, record, "attack", actionLabel("attack"), 1, "Ao acertar, escolha o efeito de cada Grau: 12, 15 e 18. Só o maior Grau alcançado será aplicado.", [["skip", "Alvo perde o próximo turno"], ["tripleDamage", "Triplica o dano"], ["extraVital", "Ponto Vital extra (1D6) e outro SDL"], ["none", "Sem bônus automático"]]),
    renderGradeBonusEditor(sheet, record, "defense", actionLabel("autodefense"), 2, "Escolha um efeito diferente para cada Grau; só o maior Grau alcançado no teste será aplicado.", [["ddc", "+1D6 no próximo teste de combate"], ["tdp", "+2D6 de TDP temporário contra o próximo dano"], ["extraAttack", "Ataque extra no próximo turno"], ["none", "Sem bônus automático"]]),
    renderGradeBonusEditor(sheet, record, "help", actionLabel("help"), 3, "Ao obter sucesso, escolha o efeito de cada Grau. Só o maior Grau alcançado será aplicado; bônus de aliado não se aplicam ao usar Apoio contra inimigo.", [["quickHeal", "Cura adicional de 1D6 VIT no aliado"], ["damageBonus", "+2D6 de dano no próximo ataque do aliado"], ["protectionBonus", "Reduz o próximo dano do aliado em 1D6"], ["none", "Sem bônus automático"]]),
  ].join("");
}

function renderEnemyCombatEditor(sheet, record) {
  const ndExample = "Exemplo: ao definir ND 3, a HDC calculada será 9. Sem uma MS fixa, a MS será 1D6 + 9.";
  const msExample = "Exemplo: com MS fixa 12, um ataque do jogador precisa totalizar 12 ou mais para ter sucesso.";
  return `<div class="enemy-combat-editor"><div class="form-grid enemy-combat-grid">${inputField("Nível de Dificuldade (ND)", "combat.nd", sheet.combat.nd, { type: "number", min: 0, step: 1, editGroup: "combat", tooltip: COMBAT_EXPLANATIONS.ND, example: ndExample })}<div class="derived-combat-stat">${fieldTitleMarkup("HDC calculada · ND × 3", COMBAT_EXPLANATIONS.HDC, "Exemplo: ND 3 × 3 resulta em HDC 9.")}<strong>${htmlEscape(sheet.combat.hdc || "—")}</strong></div>${inputField("Margem de Sucesso fixa (MS)", "combat.ms", sheet.combat.ms, { type: "number", min: 0, step: 1, editGroup: "combat", tooltip: COMBAT_EXPLANATIONS.MS, example: msExample })}</div></div>`;
}

function renderWeaponEditor(sheet, record) {
  const editable = canEditField("equipment", record);
  const catalog = getScenarioTemplate().weaponTemplates;
  const importButton = catalog.length ? `<div class="inline-actions"><label class="field"><span>Modelo geral de armamento</span><select id="weapon-template-select">${catalog.map((weapon, index) => `<option value="${index}">${htmlEscape(weapon.name || `Modelo ${index + 1}`)} · ${htmlEscape(weapon.damage)}</option>`).join("")}</select></label><button class="button secondary" id="add-weapon-from-template" ${editable && sheet.weapons.length < 2 ? "" : "disabled"}>Adicionar do catálogo</button></div>` : "";
  if (!sheet.weapons.length) return `${importButton}<div class="empty-state"><span>Nenhum armamento cadastrado</span><p>Adicione até dois armamentos para usar nos ataques e na carta.</p></div>`;
  return `${importButton}<div class="entry-editor-list">${sheet.weapons.map((weapon, index) => `<article class="sheet-entry-editor">
    <div class="entry-editor-grid weapon-entry-heading">
      <label class="field"><span>Nome do armamento</span><input data-weapon-field="name" data-weapon-index="${index}" value="${htmlEscape(weapon.name)}" ${editable ? "" : "disabled"} /></label>
      <label class="field"><span>Dano</span><input data-weapon-field="damage" data-weapon-index="${index}" value="${htmlEscape(weapon.damage)}" ${editable ? "" : "disabled"} placeholder="Ex.: 1D6+3" /></label>
      <label class="field"><span>Raridade</span><input data-weapon-field="rarity" data-weapon-index="${index}" value="${htmlEscape(weapon.rarity || "")}" ${editable ? "" : "disabled"} placeholder="Ex.: comum" /></label>
    </div>
    <label class="field narrative-field"><span>Regras e explicação</span><textarea data-weapon-field="description" data-weapon-index="${index}" ${editable ? "" : "disabled"} placeholder="Ex.: redução (-4) MS; Se (15) - Crítico: 4X de dano">${htmlEscape(weapon.description || "")}</textarea></label>
    <div class="entry-editor-actions"><span class="tiny-note">Armamento ${index + 1} de 2</span><button class="text-button" data-remove-weapon="${index}" ${editable ? "" : "disabled"}>Remover armamento</button></div>
  </article>`).join("")}</div>`;
}

function renderEnemyAttackEditor(sheet, record) {
  const editable = canEditField("equipment", record);
  if (!sheet.enemyAttacks.length) return `<div class="empty-state"><span>Nenhum ataque cadastrado</span><p>Adicione os ataques que o inimigo pode usar durante o combate.</p></div>`;
  return `<div class="entry-editor-list enemy-attack-editor-list">${sheet.enemyAttacks.map((attack, index) => `<article class="sheet-entry-editor enemy-attack-editor">
    <div class="entry-editor-grid weapon-entry-heading"><label class="field"><span>Nome do ataque</span><input data-enemy-attack-field="name" data-enemy-attack-index="${index}" value="${htmlEscape(attack.name)}" ${editable ? "" : "disabled"} /></label><label class="field"><span>Dano</span><input data-enemy-attack-field="damage" data-enemy-attack-index="${index}" value="${htmlEscape(attack.damage)}" placeholder="Ex.: 1D6+3" ${editable ? "" : "disabled"} /></label><label class="field"><span>Perda de SAN</span><input type="number" min="0" data-enemy-attack-field="sanLoss" data-enemy-attack-index="${index}" value="${htmlEscape(attack.sanLoss || "0")}" ${editable ? "" : "disabled"} /></label></div>
    <label class="field narrative-field"><span>Explicação e efeitos</span><textarea data-enemy-attack-field="description" data-enemy-attack-index="${index}" ${editable ? "" : "disabled"} placeholder="Descreva efeitos adicionais do ataque.">${htmlEscape(attack.description)}</textarea></label>
    <div class="entry-editor-actions"><span class="tiny-note">Ataque ${index + 1}</span><button class="text-button" data-remove-enemy-attack="${index}" ${editable ? "" : "disabled"}>Remover ataque</button></div>
  </article>`).join("")}</div>`;
}

function renderInventoryEditor(sheet, record) {
  const editable = canEditField("inventory", record);
  if (!sheet.inventory.length) return `<div class="empty-state"><span>Nenhum item cadastrado</span><p>Adicione itens com quantidade, custo de MOB e uma descrição opcional.</p></div>`;
  return `<div class="entry-editor-list">${sheet.inventory.map((item, index) => {
    const editor = `<article class="sheet-entry-editor inventory-entry-editor">
    <div class="entry-editor-grid inventory-entry-heading">
      <label class="field"><span>Nome</span><input data-inventory-field="name" data-inventory-index="${index}" value="${htmlEscape(item.name)}" ${editable ? "" : "disabled"} /></label>
      <label class="field"><span>Quantidade</span><input type="number" min="0" step="1" data-inventory-field="quantity" data-inventory-index="${index}" value="${htmlEscape(item.quantity)}" ${editable ? "" : "disabled"} /></label>
      <label class="field"><span>Peso (Custo de MOB)</span><input type="number" min="0" step="0.1" data-inventory-field="weight" data-inventory-index="${index}" value="${htmlEscape(item.weight)}" ${editable ? "" : "disabled"} /></label>
    </div>
    <label class="field narrative-field"><span>Descrição (opcional)</span><textarea data-inventory-field="description" data-inventory-index="${index}" ${editable ? "" : "disabled"} placeholder="Detalhes, usos ou observações do item.">${htmlEscape(item.description)}</textarea></label>
    <div class="entry-editor-actions"><span class="tiny-note">Item ${index + 1}</span><button class="text-button" data-remove-inventory="${index}" ${editable ? "" : "disabled"}>Remover item</button></div>
  </article>`;
    if (index === sheet.inventory.length - 1) {
      return `<div class="latest-inventory-item"><span class="section-kicker">ÚLTIMO ITEM ADICIONADO</span>${editor}</div>`;
    }
    const collapseKey = `inventory-item-${index}`;
    const collapsed = localSectionIsCollapsed(collapseKey, true);
    const summary = item.name.trim() || `Item ${index + 1}`;
    return `<details class="inventory-editor-accordion" data-local-collapse="${collapseKey}" ${collapsed ? "" : "open"}><summary>${htmlEscape(summary)} <span>· Qtd. ${htmlEscape(item.quantity)} · MOB ${htmlEscape(item.weight)}</span></summary>${editor}</details>`;
  }).join("")}</div>`;
}

function renderRewardsEditor(sheet, record) {
  const editable = canEditField("rewards", record);
  return `<div class="entry-editor-list rewards-editor-list">${normalizeRewards(sheet.rewards).map((reward, index) => `<article class="sheet-entry-editor reward-entry-editor"><div class="section-kicker">RESULTADO ${index + 1} NO D6</div><label class="field"><span>Nome da recompensa</span><input data-reward-field="name" data-reward-index="${index}" value="${htmlEscape(reward.name)}" ${editable ? "" : "disabled"} placeholder="Ex.: Analgésico" /></label><label class="field narrative-field"><span>Descrição ou efeito</span><textarea data-reward-field="description" data-reward-index="${index}" ${editable ? "" : "disabled"} placeholder="Detalhes do item ou efeito temporário.">${htmlEscape(reward.description)}</textarea></label></article>`).join("")}</div>`;
}

function renderSpellEditor(sheet, record) {
  const editable = canEditField("spells", record);
  if (!sheet.spells.length) return `<div class="empty-state"><span>Nenhum registro de ${htmlEscape(spellLabel().toLowerCase())}</span><p>Adicione os registros de ${htmlEscape(spellLabelPlural().toLowerCase())} conhecidos por este personagem, NPC ou inimigo.</p></div>`;
  return `<div class="entry-editor-list">${sheet.spells.map((spell, index) => `<article class="sheet-entry-editor">
    <div class="entry-editor-grid spell-entry-heading">
      <label class="field"><span>Nome de ${htmlEscape(spellLabel().toLowerCase())}</span><input data-spell-field="name" data-spell-index="${index}" value="${htmlEscape(spell.name)}" ${editable ? "" : "disabled"} /></label>
      <label class="field"><span>Categoria</span><select data-spell-field="category" data-spell-index="${index}" ${editable ? "" : "disabled"}>${SPELL_CATEGORIES.map((category) => {
        const usedByAnotherSpell = sheet.spells.some((other, otherIndex) => otherIndex !== index && other.category === category);
        return `<option value="${category}" ${spell.category === category ? "selected" : ""} ${usedByAnotherSpell ? "disabled" : ""}>${category}</option>`;
      }).join("")}</select></label>
      <label class="field"><span>Nível</span><input type="number" min="1" data-spell-field="level" data-spell-index="${index}" value="${htmlEscape(spell.level)}" ${editable ? "" : "disabled"} /></label>
    </div>
    <div class="entry-editor-grid spell-cost-grid">
      <label class="field"><span>Custo de ${htmlEscape(resourceLabel("MAL"))}</span><input type="number" min="0" data-spell-field="mal" data-spell-index="${index}" value="${htmlEscape(spell.mal)}" ${editable ? "" : "disabled"} /></label>
      <label class="field"><span>Custo de ${htmlEscape(resourceLabel("ENE"))}</span><input type="number" min="0" data-spell-field="ene" data-spell-index="${index}" value="${htmlEscape(spell.ene)}" ${editable ? "" : "disabled"} /></label>
      <label class="field"><span>Custo de ${htmlEscape(resourceLabel("SAN"))}</span><input type="number" min="0" data-spell-field="san" data-spell-index="${index}" value="${htmlEscape(spell.san)}" ${editable ? "" : "disabled"} /></label>
    </div>
    <div class="entry-editor-grid spell-detail-grid">
      <label class="field"><span>Atributo do teste</span><select data-spell-field="attribute" data-spell-index="${index}" ${editable ? "" : "disabled"}>${ATTRIBUTES.map(([key, label]) => `<option value="${key}" ${spell.attribute === key ? "selected" : ""}>${key} · ${label}</option>`).join("")}</select></label>
      <label class="field"><span>Dados da MS aleatória</span><select data-spell-field="targetDice" data-spell-index="${index}" ${editable ? "" : "disabled"}>${[1,2,3,4,5,6].map((count) => `<option value="${count}" ${String(spell.targetDice || 1) === String(count) ? "selected" : ""}>${count}D6</option>`).join("")}</select></label>
      <label class="field"><span>Efeito automático</span><select data-spell-field="effectType" data-spell-index="${index}" ${editable ? "" : "disabled"}>${[["none","Usar dano ou registrar descrição"],["damage","Dano no alvo"],["heal","Recuperar VIT"],["protect","Reduzir próximo dano"],["reduceND","Reduzir ND do inimigo"],["reduceTDP","Reduzir TDP do alvo"],["skip","Alvo perde próximo turno"]].map(([key, label]) => `<option value="${key}" ${spell.effectType === key ? "selected" : ""}>${label}</option>`).join("")}</select></label>
      <label class="field"><span>Valor / fórmula do efeito</span><input data-spell-field="effectAmount" data-spell-index="${index}" value="${htmlEscape(spell.effectAmount || "")}" ${editable ? "" : "disabled"} placeholder="Ex.: 2D6 ou 1" /></label>
    </div>
    <label class="field narrative-field"><span>Descrição e regra</span><textarea data-spell-field="description" data-spell-index="${index}" ${editable ? "" : "disabled"} placeholder="Como ${htmlEscape(spellLabel().toLowerCase())} funciona?">${htmlEscape(spell.description)}</textarea></label>
    <div class="entry-editor-grid spell-detail-grid">
      <label class="field"><span>Alcance</span><input data-spell-field="range" data-spell-index="${index}" value="${htmlEscape(spell.range)}" ${editable ? "" : "disabled"} placeholder="Ex.: Médio" /></label>
      <label class="field"><span>Objeto / alvo</span><input data-spell-field="object" data-spell-index="${index}" value="${htmlEscape(spell.object)}" ${editable ? "" : "disabled"} placeholder="Ex.: Artefato" /></label>
      <label class="field"><span>Dano / efeito</span><input data-spell-field="damage" data-spell-index="${index}" value="${htmlEscape(spell.damage)}" ${editable ? "" : "disabled"} placeholder="Ex.: 2D6" /></label>
    </div>
    <div class="entry-editor-actions"><button class="text-button" data-remove-spell="${index}" ${editable ? "" : "disabled"}>Remover ${htmlEscape(spellLabel().toLowerCase())}</button></div>
  </article>`).join("")}</div>`;
}

function renderAbilityEditor(sheet, record) {
  const editable = canEditField("abilities", record);
  if (!sheet.abilities.length) return `<div class="empty-state"><span>Nenhuma habilidade cadastrada</span><p>Registre habilidades passivas ou ativas e seus testes e efeitos.</p></div>`;
  return `<div class="entry-editor-list">${sheet.abilities.map((ability, index) => `<article class="sheet-entry-editor">
    <div class="entry-editor-grid ability-entry-heading">
      <label class="field"><span>Nome da habilidade</span><input data-ability-field="name" data-ability-index="${index}" value="${htmlEscape(ability.name)}" ${editable ? "" : "disabled"} /></label>
      <label class="field"><span>Tipo</span><select data-ability-field="type" data-ability-index="${index}" ${editable ? "" : "disabled"}>${["Passiva", "Ativa"].map((type) => `<option value="${type}" ${ability.type === type ? "selected" : ""}>${type}</option>`).join("")}</select></label>
      <label class="field"><span>Habilidade (HAB)</span><input type="number" min="0" data-ability-field="hab" data-ability-index="${index}" value="${htmlEscape(ability.hab)}" ${editable ? "" : "disabled"} /></label>
    </div>
    <label class="field"><span>Raça (opcional)</span><input data-ability-field="race" data-ability-index="${index}" value="${htmlEscape(ability.race || "")}" ${editable ? "" : "disabled"} placeholder="Deixe vazio para todas as raças" /></label>
    <label class="field"><span>Teste / condição</span><input data-ability-field="test" data-ability-index="${index}" value="${htmlEscape(ability.test)}" ${editable ? "" : "disabled"} placeholder="Ex.: 2D6 + COG + MOD ≥ MS aleatório" /></label>
    <div class="entry-editor-grid spell-detail-grid">
      <label class="field"><span>Atributo do teste</span><select data-ability-field="attribute" data-ability-index="${index}" ${editable ? "" : "disabled"}>${ATTRIBUTES.map(([key, label]) => `<option value="${key}" ${ability.attribute === key ? "selected" : ""}>${key} · ${label}</option>`).join("")}</select></label>
      <label class="field"><span>Dados da MS aleatória</span><select data-ability-field="targetDice" data-ability-index="${index}" ${editable ? "" : "disabled"}>${[1,2,3,4,5,6].map((count) => `<option value="${count}" ${String(ability.targetDice || 1) === String(count) ? "selected" : ""}>${count}D6</option>`).join("")}</select></label>
      <label class="field"><span>Recurso pago</span><select data-ability-field="resource" data-ability-index="${index}" ${editable ? "" : "disabled"}>${COST_RESOURCES.map(([key]) => `<option value="${key}" ${ability.resource === key ? "selected" : ""}>${htmlEscape(resourceLabel(key))}</option>`).join("")}</select></label>
      <label class="field"><span>Custo em recurso</span><input type="number" min="0" data-ability-field="resourceCost" data-ability-index="${index}" value="${htmlEscape(ability.resourceCost || "0")}" ${editable ? "" : "disabled"} /></label>
    </div>
    <label class="field narrative-field"><span>Descrição</span><textarea data-ability-field="description" data-ability-index="${index}" ${editable ? "" : "disabled"} placeholder="Descreva o que a habilidade permite fazer.">${htmlEscape(ability.description)}</textarea></label>
    <label class="field narrative-field"><span>Bônus / efeito</span><textarea data-ability-field="effect" data-ability-index="${index}" ${editable ? "" : "disabled"} placeholder="Registre o resultado, bônus ou custo da habilidade.">${htmlEscape(ability.effect)}</textarea></label>
    <div class="entry-editor-grid spell-detail-grid"><label class="field"><span>Efeito automático</span><select data-ability-field="effectType" data-ability-index="${index}" ${editable ? "" : "disabled"}>${[["none","Apenas registrar a descrição"],["damage","Dano no alvo"],["heal","Recuperar VIT"],["protect","Reduzir próximo dano"],["reduceND","Reduzir ND do inimigo"],["reduceTDP","Reduzir TDP do alvo"],["skip","Alvo perde próximo turno"]].map(([key, label]) => `<option value="${key}" ${ability.effectType === key ? "selected" : ""}>${label}</option>`).join("")}</select></label><label class="field"><span>Valor / fórmula do efeito</span><input data-ability-field="effectAmount" data-ability-index="${index}" value="${htmlEscape(ability.effectAmount || "")}" ${editable ? "" : "disabled"} placeholder="Ex.: 1D6+2 ou 1" /></label></div>
    <div class="entry-editor-actions"><label class="check-line"><input type="checkbox" data-ability-field="owned" data-ability-index="${index}" ${ability.owned ? "checked" : ""} ${editable ? "" : "disabled"} /><span>Adquirida</span></label><label class="check-line"><input type="checkbox" data-ability-field="costsHab" data-ability-index="${index}" ${ability.costsHab !== false ? "checked" : ""} ${editable ? "" : "disabled"} /><span>Cobra custo de HAB</span></label><button class="text-button" data-remove-ability="${index}" ${editable ? "" : "disabled"}>Remover habilidade</button></div>
  </article>`).join("")}</div>`;
}

function renderCombatOrder(combatants = getCombatants()) {
  const order = runtime.combatState.order || [];
  if (!order.length) return `<div class="empty-state"><span>Sem iniciativa</span><p>O mestre pode rolar a iniciativa para todos os personagens vinculados.</p></div>`;
  return `<ol class="initiative-list">${order.map((entry, index) => {
    const combatant = combatants.find((candidate) => candidate.item.id === entry.itemId);
    const name = combatant?.sheet.name || combatant?.item.name || "Personagem removido";
    const actionLimit = combatant?.sheet.actorType === "enemy" ? 1 : 2;
    return `<li class="${index === runtime.combatState.currentIndex ? "current-turn" : ""} ${entry.skipped ? "skipped-turn" : ""}"><span class="initiative-score">${entry.total}</span><span><strong>${htmlEscape(name)}</strong><small>${actorTypeLabel(combatant?.sheet.actorType)} · ${entry.actionsUsed || 0}/${actionLimit} ações${entry.skipped ? " · turno perdido" : ""}</small></span>${index === runtime.combatState.currentIndex ? `<b>Agora</b>` : ""}</li>`;
  }).join("")}</ol>`;
}

function renderCombatLog() {
  const log = runtime.combatState.log || [];
  if (!log.length) return `<div class="empty-state"><span>Combate</span><p>Iniciativa, ações, danos e recursos aparecerão aqui.</p></div>`;
  return log.slice(0, COMBAT_LOG_LIMIT).map((line) => `<div class="combat-log-entry">${htmlEscape(line)}</div>`).join("");
}

function renderHistory() {
  const history = runtime.combatState.history || [];
  if (history.length) return history.map((entry) => `<article class="combat-log-entry"><time>${htmlEscape(entry.time || "")}</time><span>${htmlEscape(entry.message || "")}</span></article>`).join("");
  if (runtime.combatState.historyArchives?.length) return `<div class="empty-state"><span>Registros arquivados</span><p>O dia anterior foi arquivado. Use “Exportar histórico completo” para gerar o arquivo com esses registros.</p></div>`;
  const legacyLog = runtime.combatState.log || [];
  if (legacyLog.length) return legacyLog.map((entry) => `<div class="combat-log-entry">${htmlEscape(entry)}</div>`).join("");
  return `<div class="empty-state"><span>Histórico vazio</span><p>Rolagens, iniciativa, cálculos, gastos e efeitos serão registrados aqui.</p></div>`;
}

function getCardStats(sheet, visibleOnly = false) {
  const visible = new Set(sheet.visible || []);
  const show = (key) => !visibleOnly || visible.has(key);
  const sections = [];
  if (sheet.actorType !== "enemy" && show("attributes")) {
    const content = `<div class="mini-grid">${ATTRIBUTES.map(([key, label]) => `<div><span ${tooltipAttributes(ATTRIBUTE_EXPLANATIONS[key])}>${label}</span><strong>${htmlEscape(sheet.attributes?.[key] || "—")}</strong></div>`).join("")}</div>`;
    sections.push(cardSection("attributes", "Atributos", content));
  }
  const resourceSections = RESOURCES.filter(([key]) => key !== "PDM" && (sheet.actorType !== "enemy" || key === "VIT") && show(key) && sheet.resources?.[key] !== "");
  if (resourceSections.length) {
    const content = `<div class="resource-list">${resourceSections.map(([key]) => `<div><span ${RESOURCE_EXPLANATIONS[key] ? tooltipAttributes(RESOURCE_EXPLANATIONS[key]) : ""}>${htmlEscape(resourceLabel(key))}</span><strong>${htmlEscape(sheet.resources[key])}</strong></div>`).join("")}</div>`;
    sections.push(cardSection("resources", "Recursos", content));
  }
  if (show("conditions") && sheet.conditions?.length) {
  sections.push(cardSection("conditions", "Condições", `<div class="chips condition-icon-list">${sheet.conditions.map((condition) => `<span class="chip condition" data-tooltip="${htmlEscape(CONDITION_EXPLANATIONS[condition] || "Consulte o Mestre para conhecer os efeitos desta condição.")}" tabindex="0" aria-label="${htmlEscape(`${condition}. ${CONDITION_EXPLANATIONS[condition] || "Consulte o Mestre para conhecer os efeitos desta condição."}`)}">${CONDITION_ICON_FILES[condition] ? `<img src="./conditions/${encodeURIComponent(CONDITION_ICON_FILES[condition])}?v=${APP_VERSION}" alt="" loading="lazy" />` : ""}${htmlEscape(condition)}</span>`).join("")}</div>`, { defaultCollapsed: true }));
  }
  const psychology = [
    ["mania", "Mania", sheet.psychology?.mania],
    ["phobia", "Fobia", sheet.psychology?.phobia],
    ["trauma", "Trauma", sheet.psychology?.trauma],
  ].filter(([key, _label, value]) => sheet.actorType !== "enemy" && show(key) && value);
  if (psychology.length) sections.push(cardSection("psychology", "Manias, fobias e traumas", `<div class="resource-list">${psychology.map(([_key, label, value]) => `<div><span>${label}</span><strong>${htmlEscape(value)}</strong></div>`).join("")}</div>`, { defaultCollapsed: true }));
  const inventoryItems = normalizeInventoryItems(sheet.inventory).filter((item) => item.name.trim());
  if (show("inventory") && inventoryItems.length) {
    const latestItem = inventoryItems[inventoryItems.length - 1];
    const olderItems = inventoryItems.slice(0, -1);
    const renderItem = (item) => `<li><strong>${htmlEscape(item.name)}</strong> · Qtd. ${htmlEscape(item.quantity)} · Custo de MOB ${htmlEscape(item.weight)}${item.description ? `<br><small>${htmlEscape(item.description)}</small>` : ""}</li>`;
    const olderCollapsed = localSectionIsCollapsed("inventoryOlder", true);
    const content = `<ul class="card-inventory-list latest-inventory-list">${renderItem(latestItem)}</ul>${olderItems.length ? `<details class="older-inventory-list" data-local-collapse="inventoryOlder" ${olderCollapsed ? "" : "open"}><summary>Ver ${olderItems.length} item(ns) anterior(es)</summary><ul class="card-inventory-list">${olderItems.map(renderItem).join("")}</ul></details>` : ""}`;
    sections.push(cardSection("inventory", "Inventário", content));
  }
  if (show("background") && sheet.background?.trim()) {
    sections.push(cardSection("background", "Antecedentes", `<p class="card-note-text">${htmlEscape(sheet.background)}</p>`, { defaultCollapsed: true }));
  }
  if (show("description") && sheet.description?.trim()) {
    sections.push(cardSection("description", "Descrição", `<p class="card-note-text">${htmlEscape(sheet.description)}</p>`, { defaultCollapsed: true }));
  }
  if (show("spells") && sheet.spells?.length) {
    const content = `<div class="card-entry-list">${sheet.spells.map((spell) => `<article class="card-entry-card"><div class="card-entry-heading"><strong>${htmlEscape(spell.name || `${spellLabel()} sem nome`)}</strong><span class="chip">${htmlEscape(spell.category || "Básico")} · Nível ${htmlEscape(spell.level || "1")}</span></div><small class="card-entry-costs">${htmlEscape(resourceLabel("MAL"))} ${htmlEscape(spell.mal || "0")} · ${htmlEscape(resourceLabel("ENE"))} ${htmlEscape(spell.ene || "0")} · ${htmlEscape(resourceLabel("SAN"))} ${htmlEscape(spell.san || "0")}</small>${spell.description ? `<p>${htmlEscape(spell.description)}</p>` : ""}${[spell.range && `Alcance: ${spell.range}`, spell.object && `Objeto / alvo: ${spell.object}`, spell.damage && `Dano / efeito: ${spell.damage}`].filter(Boolean).map((detail) => `<small>${htmlEscape(detail)}</small>`).join("")}</article>`).join("")}</div>`;
    sections.push(cardSection("spells", spellLabelPlural(), content, { defaultCollapsed: true }));
  }
  if (show("abilities") && sheet.abilities?.length) {
    const content = `<div class="card-entry-list">${sheet.abilities.map((ability) => `<article class="card-entry-card"><div class="card-entry-heading"><strong>${htmlEscape(ability.name || "Habilidade sem nome")}</strong><span class="chip">${htmlEscape(ability.type || "Ativa")}${ability.hab !== "" ? ` · HAB ${htmlEscape(ability.hab)}` : ""}</span></div>${ability.owned ? `<small class="card-entry-costs">Adquirida</small>` : ""}${ability.test ? `<small>Teste: ${htmlEscape(ability.test)}</small>` : ""}${ability.description ? `<p>${htmlEscape(ability.description)}</p>` : ""}${ability.effect ? `<p><strong>Efeito:</strong> ${htmlEscape(ability.effect)}</p>` : ""}</article>`).join("")}</div>`;
    sections.push(cardSection("abilities", "Habilidades", content, { defaultCollapsed: true }));
  }
  if (sheet.actorType === "enemy" && show("rewards") && sheet.rewards?.some((reward) => reward.name.trim())) {
    const rewards = normalizeRewards(sheet.rewards).filter((reward) => reward.name.trim());
    const content = `<p class="subtle">Ao derrotar este inimigo, role 1D6 para sortear uma recompensa.</p><ol class="card-rewards-list">${rewards.map((reward, index) => `<li><span class="reward-roll">${index + 1}</span><span><strong>${htmlEscape(reward.name)}</strong>${reward.description ? `<small>${htmlEscape(reward.description)}</small>` : ""}</span></li>`).join("")}</ol>`;
    sections.push(cardSection("rewards", "Recompensas", content, { defaultCollapsed: true }));
  }
  const equipment = sheet.actorType === "enemy" ? sheet.enemyAttacks || [] : sheet.weapons || [];
  if (show("weapons") && equipment.length) {
    const content = `<div class="card-equipment-list">${equipment.map((entry) => `<article><strong>${htmlEscape(entry.name)} · ${htmlEscape(entry.damage)}${entry.rarity && sheet.actorType !== "enemy" ? ` · ${htmlEscape(entry.rarity)}` : ""}</strong>${entry.description ? `<p>${htmlEscape(entry.description)}</p>` : ""}${sheet.actorType === "enemy" && entry.sanLoss ? `<small>Perda de SAN: ${htmlEscape(entry.sanLoss)}</small>` : ""}</article>`).join("")}</div>`;
    sections.push(cardSection("weapons", sheet.actorType === "enemy" ? "Ataques" : "Armamentos", content, { defaultCollapsed: true }));
  }
  return sections.join("");
}

function cardMarkup(sheet, record, item, visibleOnly = true) {
  const visible = new Set(sheet.visible || []);
  const show = (key) => !visibleOnly || visible.has(key);
  const displayName = show("name") ? sheet.name || item?.name || "Sem nome" : "Ficha";
  const archetype = show("archetype") ? sheet.archetype : "";
  const playerName = show("playerName") ? sheet.playerName || record?.ownerName || (sheet.actorType === "enemy" ? "Mestre" : "") : "";
  const race = show("race") ? sheet.race : "";
  const essence = show("essence") ? sheet.essence : "";
  const portrait = show("portrait") ? sheet.portrait || item?.image?.url || "./Animadversio.webp" : "./Animadversio.webp";
  const highlightStats = [
    ["VIT", "VIT", "Vitalidade", sheet.resources?.VIT],
    ...(sheet.actorType === "enemy" ? [] : [["SAN", "SAN", "Sanidade", sheet.resources?.SAN]]),
    ["HDC", "HDC", "Habilidade de Combate", sheet.combat?.hdc],
    ...(sheet.actorType === "enemy" ? [["ND", "ND", "Nível de Dificuldade", sheet.combat?.nd], ["MS", "MS", "Margem de Sucesso", sheet.combat?.ms]] : []),
    ["TDP", "TDP", "Taxa de Proteção", sheet.resources?.TDP],
    ...(sheet.actorType === "enemy" ? [] : [["PDM", "PDM", "Pontos de Melhoria", sheet.resources?.PDM]]),
    ["level", "NÍVEL", "Nível", sheet.level],
  ].filter(([key]) => show(key));
  const highlightMarkup = highlightStats.length
    ? `<div class="card-highlight-stats" aria-label="Destaques da ficha">${highlightStats.map(([key, shortLabel, label, value]) => {
      const explanation = COMBAT_EXPLANATIONS[key] || RESOURCE_EXPLANATIONS[key];
      const displayLabel = RESOURCES.some(([resource]) => resource === key) ? resourceLabel(key) : label;
      return `<div class="card-highlight-stat${explanation ? " help-tooltip" : ""}" ${explanation ? `data-tooltip="${htmlEscape(explanation)}" tabindex="0"` : `title="${htmlEscape(displayLabel)}"`}><span>${RESOURCES.some(([resource]) => resource === key) ? htmlEscape(resourceShortLabel(key)) : shortLabel}</span><strong>${htmlEscape(value === "" || value === undefined || value === null ? "—" : value)}</strong><small>${htmlEscape(displayLabel)}</small></div>`;
    }).join("")}</div>`
    : "";
  const conditionMarkup = sheet.conditions?.length && show("conditions") ? `<div class="card-condition-icons" aria-label="Condições ativas">${sheet.conditions.filter((condition) => CONDITION_ICON_FILES[condition]).map((condition) => `<img src="./conditions/${encodeURIComponent(CONDITION_ICON_FILES[condition])}?v=${APP_VERSION}" alt="${htmlEscape(condition)}" title="${htmlEscape(`${condition}: ${CONDITION_EXPLANATIONS[condition] || "Condição ativa"}`)}" />`).join("")}</div>` : "";
  const secondaryIdentity = [race, essence, archetype].filter(Boolean).join(" · ");
  const identityContent = `<div class="card-topline"><header class="card-header"><div class="card-portrait-frame"><img src="${htmlEscape(portrait)}" alt="Imagem de ${htmlEscape(displayName)}" /></div><div class="card-identification-lines"><p class="card-name-row"><strong>${htmlEscape(displayName)}</strong>${playerName ? `<span>— ${htmlEscape(playerName)}</span>` : ""}</p><p class="card-meta-row">${htmlEscape(secondaryIdentity || actorTypeLabel(sheet.actorType))}</p></div></header>${conditionMarkup}</div>`;
  return `${cardSection("identity", "Identificação", identityContent)}${highlightMarkup ? cardSection("combat", "Destaques de combate", highlightMarkup) : ""}${getCardStats(sheet, visibleOnly)}<footer>Resumo público da ficha</footer>`;
}

function renderCard() {
  const params = new URLSearchParams(window.location.search);
  const itemId = params.get("itemId");
  const item = runtime.items.find((candidate) => candidate.id === itemId);
  const storedRecord = item?.metadata?.[META_KEY];
  const sheetData = getScenarioSheet(storedRecord);
  const record = recordForScenario(storedRecord);
  if (!sheetData || !record?.sheet) {
    app.innerHTML = `<section class="card-empty"><div class="system-logo-frame"><img class="system-logo" src="./logo-animadversio.svg" alt="Logo de Animadversio" /></div><h1>Personagem sem ficha vinculada</h1><p>Vincule uma ficha Animadversio a este personagem pelo painel da extensão.</p></section>`;
    return;
  }
  const sheet = normalizeSheet(sheetData);
  app.innerHTML = `<div class="card-window-tools"><button class="icon-button" data-font-step="-1" title="Diminuir texto">A−</button><button class="icon-button" data-font-step="1" title="Aumentar texto">A+</button><button class="icon-button" data-window-size="larger" title="Aumentar janela">+</button><button class="icon-button" data-window-size="maximize" title="Ampliar janela">□</button></div>${renderQuickSearch(sheet, record, item, true)}<article class="character-card">${cardMarkup(sheet, record, item, true)}</article>`;
  document.documentElement.style.setProperty("--ui-scale", String(runtime.fontScale));
  document.querySelectorAll("[data-font-step]").forEach((button) => button.addEventListener("click", () => {
    runtime.fontScale = Math.max(0.8, Math.min(1.5, Math.round((runtime.fontScale + Number(button.dataset.fontStep) * 0.1) * 10) / 10));
    applyFontScale();
    saveUiPreferences();
  }));
  document.querySelectorAll("[data-window-size]").forEach((button) => button.addEventListener("click", () => { void resizeExtensionWindow(button.dataset.windowSize); }));
  bindLocalViewControls();
  bindQuickSearch(sheet, record, item, true);
}

function systemBrandMarkup() {
  return `<button class="brand system-brand-button" id="go-home" type="button" aria-label="Voltar para a escolha do cenário"><span class="system-logo-frame"><img class="system-logo" src="./logo-animadversio.svg" alt="" /></span><span><span class="eyebrow">SISTEMA DE RPG</span><span class="system-brand-title">Animadversio</span></span></button>`;
}

function renderScenarioPicker() {
  const canChoose = !runtime.inOwlbear || runtime.role === "GM";
  const cards = allScenarios().map((scenario) => {
    const inDevelopment = scenario.status !== "playable";
    const currentAdventure = runtime.settings.adventures.find((entry) => entry.id === runtime.settings.lastAdventureByScenario[scenario.id] && entry.scenarioId === scenario.id);
    const details = inDevelopment
      ? `<p class="scenario-status">Em desenvolvimento</p>`
      : `<p class="scenario-adventure">Aventura atual: ${htmlEscape(currentAdventure?.name || "Nenhuma selecionada")}</p><p class="scenario-details"><strong>${htmlEscape(scenario.raceLabel || "Raças")}:</strong> ${htmlEscape((scenario.races || []).join(" · ") || "Defina as raças")}</p><p class="scenario-details"><strong>Arquétipos:</strong> ${htmlEscape((scenario.archetypes || []).join(" · ") || "Defina os arquétipos")}</p>`;
    const canOpenScenario = canChoose || scenario.id === runtime.settings.activeScenarioId;
    const action = inDevelopment
      ? `<button class="button secondary" disabled>Em desenvolvimento</button>`
      : `<button class="button primary" data-scenario-select="${htmlEscape(scenario.id)}" ${canOpenScenario ? "" : "disabled"}>${scenario.id === runtime.settings.activeScenarioId && !canChoose ? "Ver aventuras" : "Escolher cenário"}</button>`;
    const logo = scenario.logo || "./Animadversio.webp";
    return `<article class="scenario-choice ${inDevelopment ? "is-development" : ""}"><div class="scenario-card-heading"><img class="scenario-logo" src="${htmlEscape(logo)}" alt="Logo de ${htmlEscape(scenario.name)}" /><div><span class="section-kicker">${inDevelopment ? "DISPONIBILIDADE" : "CENÁRIO"}</span><h2>${htmlEscape(scenario.name)}</h2></div></div>${details}${action}</article>`;
  }).join("");
  const createScenario = canChoose ? `<details class="scenario-create-panel"><summary>+ Criar cenário personalizado</summary><form id="new-scenario-form" class="scenario-create-form"><label class="field"><span>Nome do cenário</span><input name="name" maxlength="100" required placeholder="Ex.: As Terras de ..." /></label><label class="field"><span>Nome da raça (opcional)</span><input name="raceLabel" maxlength="60" value="Raça" /></label><label class="field"><span>Raças (uma por linha)</span><textarea name="races" maxlength="3000" placeholder="Humanos"></textarea></label><label class="field"><span>Arquétipos (um por linha)</span><textarea name="archetypes" maxlength="3000" placeholder="Combatente&#10;Explorador"></textarea></label><label class="field"><span>Logo do cenário (SVG, PNG, JPG ou WebP; até 8 MB)</span><input id="new-scenario-logo" type="file" accept="image/*,.svg" /></label><div class="inline-actions"><button class="button primary" type="submit">Criar cenário</button></div></form></details>` : "";
  app.innerHTML = `<main class="scenario-picker">${systemBrandMarkup()}<header class="scenario-picker-header"><span class="section-kicker">ESCOLHA DO CENÁRIO</span><h2>Qual história vamos jogar?</h2><p>O cenário escolhido define as opções de raça e arquétipo da ficha. As aventuras e fichas ficam organizadas dentro de cada cenário, nesta mesa.</p></header><div class="scenario-choice-list">${cards}</div>${createScenario}${!canChoose && !runtime.settings.activeScenarioId ? `<p class="readonly-note">Aguardando o Mestre escolher o cenário desta mesa.</p>` : ""}</main>`;
  document.querySelector("#go-home")?.addEventListener("click", () => { runtime.navigationPage = "scenarios"; runtime.scenarioPickerOpen = false; render(); });
  document.querySelectorAll("[data-scenario-select]").forEach((button) => button.addEventListener("click", () => { void selectScenario(button.dataset.scenarioSelect); }));
  document.querySelector("#new-scenario-logo")?.addEventListener("change", async (event) => {
    const file = event.target.files?.[0]; if (!file) return;
    try { runtime.draftScenarioLogo = await portraitDataUrl(file); } catch (error) { runtime.notice = error.message || "Não foi possível abrir a logo."; render(); }
  });
  document.querySelector("#new-scenario-form")?.addEventListener("submit", async (event) => {
    event.preventDefault(); if (!canChoose) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim(); if (!name) return;
    const scenario = { id: `custom-${createRecordId()}`, name, logo: runtime.draftScenarioLogo, status: "playable", raceLabel: String(form.get("raceLabel") || "Raça").trim() || "Raça", races: String(form.get("races") || "").split(/\r?\n/).map((value) => value.trim()).filter(Boolean), archetypes: String(form.get("archetypes") || "").split(/\r?\n/).map((value) => value.trim()).filter(Boolean) };
    runtime.settings.customScenarios.push(scenario); runtime.settings = normalizeSettings(runtime.settings); runtime.draftScenarioLogo = "";
    await saveSettings(); render();
  });
}

function createRecordId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function renderAdventurePicker() {
  const scenario = getScenario();
  if (!scenario) { runtime.navigationPage = "scenarios"; renderScenarioPicker(); return; }
  const canChoose = !runtime.inOwlbear || runtime.role === "GM";
  const adventures = runtime.settings.adventures.filter((entry) => entry.scenarioId === scenario.id);
  const cards = adventures.map((adventure) => { const canOpenAdventure = canChoose || adventure.id === runtime.settings.activeAdventureId; return `<article class="scenario-choice adventure-choice"><div class="scenario-card-heading"><img class="scenario-logo adventure-logo" src="${htmlEscape(adventure.logo || "./Animadversio.webp")}" alt="Logo de ${htmlEscape(adventure.name)}" /><div><span class="section-kicker">AVENTURA</span><h2>${htmlEscape(adventure.name)}</h2><p class="scenario-details">Os personagens, o combate e o histórico ficam separados nesta aventura.</p></div></div><button class="button primary" data-adventure-select="${htmlEscape(adventure.id)}" ${canOpenAdventure ? "" : "disabled"}>${runtime.settings.lastAdventureByScenario[scenario.id] === adventure.id ? "Continuar aventura" : "Abrir aventura"}</button></article>`; }).join("");
  const createAdventure = canChoose ? `<details class="scenario-create-panel" open><summary>+ Aventura Nova</summary><form id="new-adventure-form" class="scenario-create-form"><label class="field"><span>Nome da aventura</span><input name="name" maxlength="120" required placeholder="Nome da aventura" /></label><label class="field"><span>Logo (SVG, PNG, JPG ou WebP; até 8 MB)</span><input id="new-adventure-logo" type="file" accept="image/*,.svg" /></label><div class="inline-actions"><button class="button primary" type="submit">Criar e abrir</button></div></form></details>` : "";
  app.innerHTML = `<main class="scenario-picker">${systemBrandMarkup()}<header class="scenario-picker-header adventure-picker-header"><button class="text-button" id="back-to-scenarios">← Cenários</button><span class="section-kicker">AVENTURAS DE ${htmlEscape(scenario.name).toUpperCase()}</span><h2>Qual aventura vamos jogar?</h2><p>As aventuras são criadas e salvas nesta mesa. O modelo de ficha e suas personalizações pertencem ao cenário.</p></header><div class="scenario-choice-list">${cards || `<p class="empty-state">Ainda não há aventuras neste cenário.</p>`}</div>${createAdventure}${!canChoose ? `<p class="readonly-note">Aguardando o Mestre escolher uma aventura.</p>` : ""}</main>`;
  document.querySelector("#go-home")?.addEventListener("click", () => { runtime.navigationPage = "scenarios"; render(); });
  document.querySelector("#back-to-scenarios")?.addEventListener("click", () => { runtime.navigationPage = "scenarios"; render(); });
  document.querySelectorAll("[data-adventure-select]").forEach((button) => button.addEventListener("click", () => { void selectAdventure(button.dataset.adventureSelect); }));
  document.querySelector("#new-adventure-logo")?.addEventListener("change", async (event) => {
    const file = event.target.files?.[0]; if (!file) return;
    try { runtime.draftAdventureLogo = await portraitDataUrl(file); } catch (error) { runtime.notice = error.message || "Não foi possível abrir a logo."; render(); }
  });
  document.querySelector("#new-adventure-form")?.addEventListener("submit", async (event) => {
    event.preventDefault(); if (!canChoose) return;
    const name = String(new FormData(event.currentTarget).get("name") || "").trim(); if (!name) return;
    const adventure = { id: `adventure-${createRecordId()}`, scenarioId: scenario.id, name, logo: runtime.draftAdventureLogo };
    runtime.settings.adventures.push(adventure); runtime.draftAdventureLogo = "";
    await selectAdventure(adventure.id);
  });
}

async function selectAdventure(adventureId) {
  const adventure = runtime.settings.adventures.find((entry) => entry.id === adventureId && entry.scenarioId === runtime.settings.activeScenarioId);
  if (!adventure) return;
  if (runtime.inOwlbear && runtime.role !== "GM") {
    if (adventure.id !== runtime.settings.activeAdventureId) return;
    runtime.navigationPage = ""; render(); return;
  }
  await flushPendingSave();
  runtime.settings.activeAdventureId = adventure.id;
  runtime.settings.lastAdventureByScenario[adventure.scenarioId] = adventure.id;
  runtime.navigationPage = "";
  runtime.scenarioPickerOpen = false;
  runtime.combatActorId = ""; runtime.combatTargetId = ""; runtime.combatParticipantIds = [];
  if (runtime.inOwlbear) {
    const metadata = await OBR.scene.getMetadata();
    runtime.combatState = normalizeCombatState({ round: 0, currentIndex: 0, order: [], log: [], history: [], historyArchives: [], keepDailyHistory: false, msValues: [], msCount: 1, customRollConfig: null, ...readScenarioCombatState(metadata?.[COMBAT_KEY]) });
  }
  await saveSettings();
  if (!runtime.inOwlbear) {
    const localRecord = runtime.record || readLocalRecord();
    const localSheet = getScenarioSheet(localRecord);
    if (localSheet) { runtime.record = recordForScenario(localRecord); runtime.sheet = normalizeSheet(localSheet); }
    else { runtime.record = localRecord?.sheet ? { ...storeScenarioSheet(localRecord, blankSheet(), runtime.settings.activeScenarioId, adventure.id), linked: false } : null; runtime.sheet = normalizeSheet(blankSheet()); }
  }
  const selected = runtime.items.find((item) => item.id === runtime.selectedItemId && item.layer === "CHARACTER");
  if (selected && runtime.inOwlbear && !runtime.cardMode && !runtime.tokenInfoMode) await activateCharacter(selected);
  render();
}

function renderScenarioDevelopment() {
  const scenario = getScenario();
  app.innerHTML = `<main class="scenario-picker">${systemBrandMarkup()}<header class="scenario-picker-header"><span class="section-kicker">${htmlEscape(scenario?.name || "Cenário")}</span><h2>Em desenvolvimento</h2><p>Este cenário ainda não está disponível para criar fichas ou iniciar combates.</p></header>${runtime.role === "GM" || !runtime.inOwlbear ? `<button class="button secondary" id="change-scenario">Escolher outro cenário</button>` : `<p class="readonly-note">Aguardando o Mestre escolher um cenário disponível.</p>`}</main>`;
  document.querySelector("#go-home")?.addEventListener("click", () => { runtime.navigationPage = "scenarios"; render(); });
  document.querySelector("#change-scenario")?.addEventListener("click", () => {
    runtime.scenarioPickerOpen = true;
    render();
  });
}

function scenarioContextMarkup() {
  const scenario = getScenario();
  if (!scenario) return "";
  const canChoose = !runtime.inOwlbear || runtime.role === "GM";
  return `<div class="scenario-context"><div><span class="section-kicker">CENÁRIO · AVENTURA</span><strong>${htmlEscape(scenario.name)} · ${htmlEscape(getAdventure()?.name || "Sem aventura")}</strong></div>${canChoose ? `<button class="text-button" id="change-scenario">Trocar cenário ou aventura</button>` : ""}</div>`;
}

function renderScenarioTemplateEditor() {
  if (runtime.inOwlbear && runtime.role !== "GM") return "";
  const scenario = getScenario(); if (!scenario) return "";
  const template = getScenarioTemplate();
  const archetypes = scenario.archetypes || [];
  const selectedArchetype = archetypes.includes(runtime.templateEditorArchetype) ? runtime.templateEditorArchetype : (runtime.templateEditorArchetype = archetypes[0] || "");
  const configuredCosts = template.actionCostsByArchetype[selectedArchetype] || {};
  const situationRows = template.situationalActions.map((action, index) => `<article class="sheet-entry-editor template-situational-entry"><div class="entry-editor-grid weapon-entry-heading"><label class="field"><span>Ação situacional ${index + 1}${index >= 6 ? " · talento racial" : ""}</span><input data-template-situational="name" data-template-situational-index="${index}" value="${htmlEscape(action.name)}" maxlength="100" placeholder="Nome da ação" /></label><label class="field"><span>Raça (opcional)</span><input data-template-situational="race" data-template-situational-index="${index}" value="${htmlEscape(action.race)}" maxlength="100" placeholder="Disponível para todas" /></label></div><label class="field"><span>Descrição</span><textarea data-template-situational="description" data-template-situational-index="${index}" maxlength="2000" placeholder="Descreva o que a ação permite fazer.">${htmlEscape(action.description)}</textarea></label><div class="entry-editor-grid spell-detail-grid"><label class="field"><span>Recurso pago</span><select data-template-situational="resource" data-template-situational-index="${index}">${COST_RESOURCES.map(([key]) => `<option value="${key}" ${action.resource === key ? "selected" : ""}>${htmlEscape(resourceLabel(key))}</option>`).join("")}</select></label><label class="field"><span>Custo</span><input type="number" min="0" max="99" data-template-situational="resourceCost" data-template-situational-index="${index}" value="${htmlEscape(action.resourceCost)}" /></label><label class="check-line"><input type="checkbox" data-template-situational="costsHab" data-template-situational-index="${index}" ${action.costsHab ? "checked" : ""} /><span>Cobra custo de HAB</span></label></div>${index >= 6 ? `<button class="text-button" data-remove-template-situational="${index}">Remover talento racial</button>` : ""}</article>`).join("");
  return `<details class="scenario-template-editor" ${runtime.templateEditorOpen ? "open" : ""}><summary>Personalizar modelo deste cenário</summary><p class="subtle">Estas opções valem para todas as aventuras deste cenário nesta mesa. As regras usam códigos internos fixos; alterar um nome muda o texto exibido e não altera os cálculos.</p><div class="template-editor-section"><h3>Nomes dos recursos</h3><div class="form-grid template-label-grid">${RESOURCES.map(([key]) => `<label class="field"><span>${key}</span><input data-template-resource="${key}" value="${htmlEscape(template.resourceLabels[key])}" maxlength="60" /></label>`).join("")}</div><label class="field"><span>Nome de Feitiços (ex.: Poder, Magia ou Técnica)</span><input data-template-spell-label value="${htmlEscape(template.spellLabel)}" maxlength="40" /></label></div><div class="template-editor-section"><h3>Nomes das ações comuns</h3><div class="form-grid template-label-grid">${ACTIONS.map((action) => `<label class="field"><span>${htmlEscape(DEFAULT_ACTION_LABELS[action.key])}</span><input data-template-action="${action.key}" value="${htmlEscape(template.actionLabels[action.key])}" maxlength="60" /></label>`).join("")}</div></div><div class="template-editor-section"><h3>Custos iniciais por arquétipo</h3><label class="field"><span>Arquétipo</span><select id="template-archetype">${archetypes.map((name) => `<option ${name === selectedArchetype ? "selected" : ""}>${htmlEscape(name)}</option>`).join("")}</select></label><div class="form-grid action-cost-grid">${COMBAT_ACTION_COSTS.map(({ key }) => { const configured = configuredCosts[key] || {}; return `<div class="action-cost-row"><strong>${htmlEscape(actionLabel(key))}</strong><label class="field"><span>Recurso</span><select data-template-cost="${key}" data-cost-field="resource">${COST_RESOURCES.map(([resource]) => `<option value="${resource}" ${(configured.resource || "EXE") === resource ? "selected" : ""}>${htmlEscape(resourceLabel(resource))}</option>`).join("")}</select></label><label class="field"><span>Quantidade</span><input type="number" min="0" data-template-cost="${key}" data-cost-field="amount" value="${htmlEscape(configured.amount ?? (key === "attack" ? "2" : key === "help" ? "1" : "0"))}" /></label></div>`; }).join("")}</div><p class="tiny-note">Ao escolher um arquétipo em uma ficha, estes custos são copiados para ela. Custos já configurados em fichas existentes não são sobrescritos.</p></div><div class="template-editor-section"><div class="section-heading"><h3>Ações situacionais (6 a 9)</h3><button class="button secondary" id="add-template-situational" ${template.situationalActions.length >= 9 ? "disabled" : ""}>Adicionar ação</button></div><p class="tiny-note">Preencha os seis espaços do cenário. Os espaços extras podem ser talentos raciais: informe a raça e desligue “Cobra HAB” quando o talento não consumir Habilidade.</p>${situationRows}</div><div class="template-editor-section"><div class="section-heading"><h3>Catálogo geral de armamentos</h3><button class="button secondary" id="add-template-weapon">Adicionar modelo</button></div>${template.weaponTemplates.map((weapon, index) => `<article class="sheet-entry-editor template-weapon-entry"><div class="entry-editor-grid weapon-entry-heading"><label class="field"><span>Nome</span><input data-template-weapon-field="name" data-template-weapon-index="${index}" value="${htmlEscape(weapon.name || "")}" /></label><label class="field"><span>Dano</span><input data-template-weapon-field="damage" data-template-weapon-index="${index}" value="${htmlEscape(weapon.damage || "1D6")}" /></label><label class="field"><span>Raridade</span><input data-template-weapon-field="rarity" data-template-weapon-index="${index}" value="${htmlEscape(weapon.rarity || "")}" /></label></div><label class="field"><span>Descrição e regras</span><textarea data-template-weapon-field="description" data-template-weapon-index="${index}">${htmlEscape(weapon.description || "")}</textarea></label><button class="text-button" data-remove-template-weapon="${index}">Remover modelo</button></article>`).join("") || `<p class="tiny-note">Nenhum armamento cadastrado no modelo.</p>`}</div></details>`;
}

async function selectScenario(scenarioId) {
  const scenario = getScenario(scenarioId);
  if (!scenario || scenario.status !== "playable") return;
  if (runtime.inOwlbear && runtime.role !== "GM") {
    if (scenarioId !== runtime.settings.activeScenarioId) return;
    runtime.navigationPage = "adventures"; render(); return;
  }
  await flushPendingSave();
  runtime.settings.activeScenarioId = scenarioId;
  runtime.settings.activeAdventureId = "";
  runtime.navigationPage = "adventures";
  runtime.scenarioPickerOpen = false;
  runtime.combatActorId = ""; runtime.combatTargetId = ""; runtime.combatParticipantIds = [];
  await saveSettings();
  render();
}

function render() {
  if (runtime.backgroundMode) { app.innerHTML = ""; return; }
  if (runtime.rollToastMode) {
    app.innerHTML = `<div class="roll-toast-window">${rollToastMarkup(runtime.rollToastPayload || {})}</div>`;
    return;
  }
  if (runtime.tokenInfoMode) { renderTokenInfo(); return; }
  if (runtime.cardMode || new URLSearchParams(window.location.search).get("mode") === "card") {
    renderCard();
    return;
  }
  if (runtime.navigationPage === "scenarios" || runtime.scenarioPickerOpen || !runtime.settings.activeScenarioId) {
    renderScenarioPicker();
    return;
  }
  if (runtime.navigationPage === "adventures" || !runtime.settings.activeAdventureId) {
    renderAdventurePicker();
    return;
  }
  if (getScenario()?.status !== "playable") {
    renderScenarioDevelopment();
    return;
  }

  const record = activeRecord();
  const characters = runtime.items.filter((item) => item.layer === "CHARACTER");
  const selected = characters.find((item) => item.id === runtime.selectedItemId);
  const activeName = selected?.name || runtime.sheet.name || "Nenhum personagem selecionado";
  const actorType = runtime.sheet.actorType;
  const isEnemy = actorType === "enemy";
  const hasLinkedSheet = Boolean(getScenarioSheet(selected?.metadata?.[META_KEY]));
  const canLinkSelected = Boolean(runtime.inOwlbear && selected && actorType && (runtime.role === "GM" || hasLinkedSheet));
  const combatants = getCombatants();
  const initiativeActorId = runtime.combatState.order?.[runtime.combatState.currentIndex]?.itemId;
  if (initiativeActorId) runtime.combatActorId = initiativeActorId;
  else if (!runtime.combatActorId || !combatants.some((entry) => entry.item.id === runtime.combatActorId)) {
    runtime.combatActorId = runtime.combatState.order?.[runtime.combatState.currentIndex]?.itemId || selected?.id || combatants[0]?.item.id || "";
  }
  const combatActor = combatants.find((entry) => entry.item.id === runtime.combatActorId);
  if (!runtime.combatParticipantIds.length && combatActor && combatActor.sheet.actorType !== "enemy") runtime.combatParticipantIds = [combatActor.item.id];
  const activeAbilities = (combatActor?.sheet.abilities || []).map((ability, index) => ({ ability, index })).filter(({ ability }) => ability.type === "Ativa" && ability.owned !== false && situationalActionMatchesRace(ability, combatActor?.sheet.race));
  const actorIsEnemy = combatActor?.sheet.actorType === "enemy";
  const actorWeapons = actorIsEnemy ? combatActor?.sheet.enemyAttacks || [] : combatActor?.sheet.weapons || [];
  if (Number(runtime.combatWeaponIndex) >= actorWeapons.length) runtime.combatWeaponIndex = "0";
  if (actorIsEnemy) runtime.combatActionType = "enemy-attack";
  else if (runtime.combatActionType === "enemy-attack") runtime.combatActionType = "attack";
  const actionOptions = actorIsEnemy
    ? [{ value: "enemy-attack", label: "Ataque inimigo" }]
    : [{ value: "attack", label: actionLabel("attack") }, { value: "autodefense", label: actionLabel("autodefense") }, { value: "help", label: actionLabel("help") }, { value: "ability", label: "Habilidade situacional" }, { value: "spell", label: `${getScenarioTemplate().spellLabel} (custa 2 ações)` }, { value: "union", label: "União (ação coletiva)" }, { value: "critical", label: "Ataque Crítico (ação coletiva)" }];
  if (!actionOptions.some(({ value }) => value === runtime.combatActionType)) runtime.combatActionType = actionOptions[0]?.value || "attack";
  const currentTurnEntry = (runtime.combatState.order || []).find((entry) => entry.itemId === runtime.combatActorId);
  const currentActorIndex = Number(runtime.combatState.currentIndex) || 0;
  const availableCollectiveParticipants = combatants.filter((entry) => {
    const index = (runtime.combatState.order || []).findIndex((turn) => turn.itemId === entry.item.id);
    const turn = (runtime.combatState.order || []).find((candidate) => candidate.itemId === entry.item.id);
    return entry.sheet.actorType !== "enemy" && index >= currentActorIndex && turn && !turn.skipped && Number(turn.actionsUsed || 0) === 0;
  });
  if (runtime.combatState.collectiveActionUsed && ["union", "critical"].includes(runtime.combatActionType)) runtime.combatActionType = "attack";
  const archivedHistoryCount = (runtime.combatState.historyArchives || []).reduce((total, archive) => total + (archive.entries?.length || 0), 0);
  const historyCount = (runtime.combatState.history?.length || 0) + archivedHistoryCount || runtime.combatState.log?.length || 0;
  const selectedAction = runtime.combatActionType;
  const selectedWeaponForUI = (combatActor?.sheet.actorType === "enemy" ? combatActor?.sheet.enemyAttacks : combatActor?.sheet.weapons)?.[Number(runtime.combatWeaponIndex) || 0];
  const combatActionFields = selectedAction === "attack" || selectedAction === "enemy-attack"
    ? `<label class="field"><span>${actorIsEnemy ? "Ataque do inimigo" : "Arma"}</span><select id="combat-weapon">${renderWeaponOptions(combatActor?.sheet, runtime.combatWeaponIndex)}</select></label>${!actorIsEnemy && /ponto vital extra/i.test(selectedWeaponForUI?.description || "") ? `<label class="check-line"><input id="use-weapon-extra-sdl" type="checkbox" ${runtime.useWeaponExtraSDL !== false ? "checked" : ""} /><span>Usar o SDL extra opcional desta arma</span></label>` : ""}${actorIsEnemy ? `<label class="field"><span>Narração da Autodefesa do alvo</span><select id="defense-story"><option>Esquiva</option><option>Defesa</option><option>Fuga</option></select></label>` : ""}`
    : selectedAction === "help"
      ? `<label class="field"><span>Dados da MS aleatória</span><select id="help-dice">${[1,2,3,4,5,6].map((count) => `<option value="${count}">${count}D6</option>`).join("")}</select></label><label class="field"><span>Efeito da Ajuda</span><select id="help-effect"><option value="protect">Proteção: reduz próximo dano em 1D6</option><option value="heal">Cura: recupera 1D6 VIT</option><option value="support">Apoio: reduz ND inimigo em 1</option></select></label>`
      : selectedAction === "autodefense"
        ? `<label class="field"><span>Como a Autodefesa é narrada</span><select id="defense-story"><option>Esquiva</option><option>Defesa</option><option>Fuga</option></select></label>`
        : selectedAction === "ability"
          ? `<label class="field"><span>Habilidade ativa</span><select id="combat-ability">${activeAbilities.length ? activeAbilities.map(({ ability, index }) => `<option value="${index}" ${String(index) === String(runtime.combatAbilityIndex) ? "selected" : ""}>${htmlEscape(ability.name || `Habilidade ${index + 1}`)} · custo ${htmlEscape(ability.resource === "HAB" && ability.costsHab === false ? "0" : ability.resourceCost || "0")} ${htmlEscape(resourceLabel(ability.resource || "EXE"))}</option>`).join("") : "<option value=\"\">Nenhuma habilidade ativa cadastrada</option>"}</select></label>`
           : selectedAction === "spell"
             ? `<label class="field"><span>${htmlEscape(spellLabel())}</span><select id="combat-spell">${(combatActor?.sheet.spells || []).length ? combatActor.sheet.spells.map((spell, index) => `<option value="${index}" ${String(index) === String(runtime.combatSpellIndex) ? "selected" : ""}>${htmlEscape(spell.name || `${spellLabel()} ${index + 1}`)} · ${htmlEscape(spell.category)} · 2 ações</option>`).join("") : `<option value="">Nenhum registro de ${htmlEscape(spellLabel().toLowerCase())}</option>`}</select></label>`
             : selectedAction === "union" || selectedAction === "critical"
               ? `<div class="collective-participants"><div class="section-title-line"><strong>Participantes (mínimo 2)</strong>${helpIconButton("Ação coletiva", `Ação coletiva que consome três ações. Cada participante paga ${selectedAction === "union" ? "3" : "4"} MOB e perde o turno, mesmo se falhar. Só é permitida uma ação coletiva por rodada.`, "Exemplo: em União, dois participantes pagam 3 MOB cada e ambos perdem o turno.")}</div>${availableCollectiveParticipants.map((entry) => `<label class="check-line"><input type="checkbox" data-collective-participant="${htmlEscape(entry.item.id)}" ${runtime.combatParticipantIds.includes(entry.item.id) ? "checked" : ""} /><span>${htmlEscape(actorName(entry))}</span></label>`).join("")}</div>`
               : "";
  const targets = combatants.filter((entry) => entry.item.id !== runtime.combatActorId);
  if (!targets.some((entry) => entry.item.id === runtime.combatTargetId)) runtime.combatTargetId = targets[0]?.item.id || "";
  const status = runtime.inOwlbear
    ? `${runtime.role === "GM" ? "Mestre" : "Jogador"} · ${htmlEscape(runtime.playerName)}`
    : "Prévia local · abra no Owlbear para sincronizar com a mesa";
  const resourceFields = RESOURCES.filter(([key]) => key !== "PDM" && (!isEnemy || key === "VIT")).map(([key]) => [key, resourceLabel(key)]);
  const highlightFields = isEnemy
    ? `${inputField(resourceLabel("VIT"), "resources.VIT", runtime.sheet.resources.VIT, { type: "number", min: 0, max: derivedResourceCap("VIT", runtime.sheet.attributes) ?? undefined, step: 1, className: "highlight-input", editGroup: "resources", tooltip: RESOURCE_EXPLANATIONS.VIT })}${inputField("Taxa de Proteção (TDP)", "resources.TDP", runtime.sheet.resources.TDP, { type: "number", min: 0, className: "highlight-input", editGroup: "resources", tooltip: RESOURCE_EXPLANATIONS.TDP })}${inputField("Nível", "level", runtime.sheet.level, { type: "number", min: 1, className: "highlight-input", editGroup: "identity" })}`
    : `${inputField(resourceLabel("VIT"), "resources.VIT", runtime.sheet.resources.VIT, { type: "number", min: 0, max: derivedResourceCap("VIT", runtime.sheet.attributes) ?? undefined, step: 1, className: "highlight-input", editGroup: "resources", tooltip: RESOURCE_EXPLANATIONS.VIT })}${inputField(resourceLabel("SAN"), "resources.SAN", runtime.sheet.resources.SAN, { type: "number", min: 0, max: derivedResourceCap("SAN", runtime.sheet.attributes) ?? undefined, step: 1, className: "highlight-input", editGroup: "resources", tooltip: RESOURCE_EXPLANATIONS.SAN })}${inputField("Habilidade de Combate (HDC)", "combat.hdc", runtime.sheet.combat.hdc, { type: "number", min: 0, className: "highlight-input", editGroup: "combat", tooltip: COMBAT_EXPLANATIONS.HDC })}${inputField("Taxa de Proteção (TDP)", "resources.TDP", runtime.sheet.resources.TDP, { type: "number", min: 0, className: "highlight-input", editGroup: "resources", tooltip: RESOURCE_EXPLANATIONS.TDP })}${inputField(resourceLabel("PDM"), "resources.PDM", runtime.sheet.resources.PDM, { type: "number", min: 0, className: "highlight-input", editGroup: "resources", tooltip: RESOURCE_EXPLANATIONS.PDM })}${inputField("Nível", "level", runtime.sheet.level, { type: "number", min: 1, className: "highlight-input", editGroup: "identity" })}`;
  const highlightSection = `<div class="sheet-section-heading"><div><span class="section-kicker">CONSULTA RÁPIDA</span><div class="section-title-line"><h2>Destaques da ficha</h2>${helpIconButton("Destaques da ficha", "Use estes campos para consultar e ajustar rapidamente os valores mais acessados durante o jogo. Os valores máximos derivados continuam limitados pelos atributos.", "Exemplo: altere VIT após receber dano; o máximo permitido segue o VIG da ficha.")}</div></div></div><div class="sheet-highlight-grid ${isEnemy ? "enemy-highlight-grid" : ""}">${highlightFields}</div>`;
  const enemyCombatProfile = isEnemy ? renderEnemyCombatEditor(runtime.sheet, record) : "";
  const visibilityFields = VISIBLE_FIELDS.filter(([key]) => {
    if (key === "essence" && !getScenario()?.extraIdentityLabel) return false;
    if (isEnemy && ["SAN", "PDM", "attributes", "mania", "phobia", "trauma", "EXE", "ENE", "MOB", "FOR", "MAL", "HAB"].includes(key)) return false;
    if (!isEnemy && key === "ND") return false;
    return true;
  });
  const ownsSheet = Boolean(runtime.record?.ownerPlayerId === runtime.playerId);
  const editableGroups = EDIT_GROUPS.filter(([key]) => canEditField(key, record));
  const permissionNote = runtime.inOwlbear && runtime.role !== "GM"
    ? !ownsSheet
      ? `<p class="readonly-note">Ficha sem vínculo com você. O Mestre pode vinculá-la e liberar campos para edição.</p>`
      : editableGroups.length
        ? `<p class="readonly-note">O Mestre controla quais partes desta ficha você pode editar.</p>`
        : `<p class="readonly-note">O Mestre ainda não liberou campos desta ficha para edição.</p>`
    : "";
  const permissionPanel = runtime.inOwlbear && runtime.role === "GM"
    ? `<div class="permission-panel"><div class="section-heading"><div><span class="section-kicker">CONTROLE DO MESTRE</span><div class="section-title-line"><h2>Permissões dos jogadores</h2>${helpIconButton("Permissões dos jogadores", "Escolha quais grupos de campos o jogador vinculado poderá alterar. Essas permissões controlam edição; a visibilidade da Carta é configurada separadamente.", "Exemplo: libere Recursos para que o jogador atualize VIT e SAN, mantendo Dados de combate apenas para o Mestre.")}</div></div></div><div class="visibility-grid">${EDIT_GROUPS.map(([key, label]) => `<label class="check-line"><input type="checkbox" data-player-edit="${key}" ${runtime.settings.playerEditableFields.includes(key) ? "checked" : ""} /><span>${label}</span></label>`).join("")}</div></div>`
    : "";

  app.innerHTML = `
    <div class="shell">
      <header class="topbar">${systemBrandMarkup()}<div class="topbar-tools">${runtime.inOwlbear ? `<button class="button secondary inspect-token-button" id="activate-token-inspector">Examinar token (1 s)</button>` : ""}<div class="window-controls" aria-label="Tamanho da janela e do texto"><button class="icon-button" data-font-step="-1" title="Diminuir texto">A−</button><button class="icon-button" data-font-step="1" title="Aumentar texto">A+</button><button class="icon-button" data-window-size="smaller" title="Diminuir janela">−</button><button class="icon-button" data-window-size="larger" title="Aumentar janela">+</button><button class="icon-button" data-window-size="maximize" title="Ampliar janela">□</button></div><div class="profile-pill">${status}</div></div></header>
      ${scenarioContextMarkup()}
      <div class="tabs" role="tablist"><button class="tab ${runtime.openTab === "sheet" ? "active" : ""}" data-tab="sheet">Ficha</button><button class="tab ${runtime.openTab === "inventory" ? "active" : ""}" data-tab="inventory">Inventário</button><button class="tab ${runtime.openTab === "rolls" ? "active" : ""}" data-tab="rolls">Rolagens</button><button class="tab ${runtime.openTab === "combat" ? "active" : ""}" data-tab="combat">Combate</button><button class="tab ${runtime.openTab === "history" ? "active" : ""}" data-tab="history">Histórico</button><button class="tab ${runtime.openTab === "card" ? "active" : ""}" data-tab="card">Carta</button></div>
      ${renderQuickSearch(runtime.sheet, record, selected, false)}
      ${runtime.notice ? `<p class="notice">${htmlEscape(runtime.notice)}</p>` : ""}
      ${runtime.openTab === "sheet" ? renderScenarioTemplateEditor() : ""}
      <section class="tab-panel ${runtime.openTab === "sheet" ? "active" : ""}" data-panel="sheet" data-type-selected="${actorType ? "true" : "false"}">
        <div class="sheet-type-picker"><span class="section-kicker">PRIMEIRO PASSO</span><div class="field">${fieldTitleMarkup("Tipo de ficha", "Escolha se o token representa Personagem, NPC ou Inimigo. Essa seleção define os campos, permissões e opções disponíveis na ficha.", "Exemplo: escolha Inimigo para liberar ND, MS, ataques e recompensas.", "actor-type")}<select id="actor-type" data-field="actorType" data-edit-group="type" ${canEditField("type", record) ? "" : "disabled"}><option value="" ${actorType ? "" : "selected"}>Escolha: Personagem, NPC ou Inimigo</option><option value="player" ${actorType === "player" ? "selected" : ""}>Personagem</option><option value="ally" ${actorType === "ally" ? "selected" : ""}>NPC</option><option value="enemy" ${actorType === "enemy" ? "selected" : ""}>Inimigo</option></select></div></div>
        <div class="link-row"><div><span class="section-kicker">TOKEN SELECIONADO</span><strong>${htmlEscape(activeName)}</strong></div><button class="button secondary" id="link-character" ${canLinkSelected ? "" : "disabled"}>Criar/vincular ficha</button></div>
        ${!actorType ? `<div class="empty-state"><span>Escolha primeiro o tipo de ficha</span><p>Depois de escolher, os campos da ficha e o vínculo com o token ficam disponíveis.</p></div>` : ""}
        ${runtime.inOwlbear && runtime.role === "GM" ? `<label class="field owner-field"><span>Jogador responsável</span><select id="owner-select"><option value="">Sem jogador vinculado</option>${playerOptions(record)}</select></label><p class="owner-help">Essa opção vincula a ficha e libera os campos autorizados. Para dar controle exclusivo do token, ative “Somente proprietário” nas permissões de Personagens e atribua o proprietário pelo menu “Owner” do Owlbear. Se aparecer um código em vez do nome, peça para a pessoa abrir Animadversio uma vez.</p>` : ""}
        ${permissionNote}
        <div class="sheet-tabs" role="tablist" aria-label="Seções da ficha"><button class="sheet-tab ${runtime.sheetSection === "data" ? "active" : ""}" data-sheet-tab="data">Dados</button><button class="sheet-tab ${runtime.sheetSection === "inventory" ? "active" : ""}" data-sheet-tab="inventory">Inventário</button><button class="sheet-tab ${runtime.sheetSection === "background" ? "active" : ""}" data-sheet-tab="background">Antecedentes</button><button class="sheet-tab ${runtime.sheetSection === "description" ? "active" : ""}" data-sheet-tab="description">Descrição</button><button class="sheet-tab ${runtime.sheetSection === "spells" ? "active" : ""}" data-sheet-tab="spells">${htmlEscape(spellLabelPlural())}</button><button class="sheet-tab ${runtime.sheetSection === "abilities" ? "active" : ""}" data-sheet-tab="abilities">Habilidades</button>${!isEnemy ? `<button class="sheet-tab ${runtime.sheetSection === "weapons" ? "active" : ""}" data-sheet-tab="weapons">Armamentos</button>` : `<button class="sheet-tab ${runtime.sheetSection === "enemy-attacks" ? "active" : ""}" data-sheet-tab="enemy-attacks">Ataques</button><button class="sheet-tab ${runtime.sheetSection === "rewards" ? "active" : ""}" data-sheet-tab="rewards">Recompensas</button>`}</div>
        <div class="sheet-subpanel local-sheet-section ${runtime.sheetSection === "data" ? "active" : ""} ${localSectionIsCollapsed("sheet-data") ? "local-collapsed" : ""}" data-sheet-panel="data" ${localSectionAttributes("sheet-data")}>
        ${localPanelControls("sheet-data")}
        <div class="sheet-section-heading"><div><span class="section-kicker">${sheetTitle(actorType).toUpperCase()}</span><div class="section-title-line"><h2>Identificação</h2>${helpIconButton("Identificação", "Registre o nome, jogador responsável, Arquétipo e Raça desta ficha. O nome do personagem aparece no token e na carta.", "Exemplo: nome Durin – Arthur; jogador SrBubolisco; Arquétipo Guardião; Raça Cerreno.")}</div></div><span class="tiny-note">Salvamento automático</span></div>
         <div class="form-grid identity-grid">
          ${inputField("Nome", "name", runtime.sheet.name, { className: "wide", editGroup: "identity", tooltip: "Nome usado para identificar a personagem, NPC ou inimigo nos painéis, na carta e na cena.", example: "Exemplo: Durin – Arthur é o nome exibido junto ao jogador responsável." })}
          ${!isEnemy ? inputField("Jogador(a)", "playerName", runtime.sheet.playerName, { editGroup: "identity", tooltip: "Nome de quem controla esta ficha. Para atribuir permissões, o Mestre também vincula a ficha a um jogador.", example: "Exemplo: SrBubolisco controla a ficha de Durin – Arthur." }) : ""}
          ${identityProfileField("Arquétipo", "archetype", runtime.sheet.archetype, getScenario()?.archetypes || [])}
          ${identityProfileField(getScenario()?.raceLabel || "Raça", "race", runtime.sheet.race, getScenario()?.races || [])}
          ${getScenario()?.extraIdentityLabel ? identityProfileField(getScenario().extraIdentityLabel, "essence", runtime.sheet.essence, []) : ""}
        </div>
        <div class="portrait-editor"><img class="portrait-preview" src="${htmlEscape(runtime.sheet.portrait || selected?.image?.url || "./Animadversio.webp")}" alt="Prévia do retrato" /><div class="portrait-editor-fields"><div class="field">${fieldTitleMarkup("Imagem do cabeçalho", "Envie uma imagem para o retrato ou reutilize a imagem do token selecionado.", "Exemplo: escolha uma imagem JPG, PNG ou WebP, ou use a imagem do token.", "portrait-upload")}<input id="portrait-upload" type="file" accept="image/*" ${canEditField("identity", record) ? "" : "disabled"} /></div><div class="inline-actions"><button class="button secondary" id="use-token-image" ${selected?.image?.url && canEditField("identity", record) ? "" : "disabled"}>Usar imagem do token</button><button class="text-button" id="clear-portrait" ${canEditField("identity", record) ? "" : "disabled"}>Remover imagem</button></div></div></div>
        ${highlightSection}
        ${isEnemy ? `<div class="sheet-section-heading"><div><span class="section-kicker">PERFIL DE COMBATE</span><div class="section-title-line"><h2>Dados de combate</h2>${helpIconButton("Dados de combate do inimigo", COMBAT_EXPLANATIONS.ND, "Exemplo: ND 3 calcula HDC 9; deixe MS vazia para usar 1D6 + 9 ou digite uma MS fixa.")}</div></div></div>${enemyCombatProfile}` : `<div class="sheet-section-heading"><div><span class="section-kicker">PERFIL DE COMBATE</span><div class="section-title-line"><h2>Dados de combate</h2>${helpIconButton("Dados de combate", "Configure custos por ação e escolha o efeito aplicado quando os testes atingirem os Graus 1, 2 e 3.", "Exemplo: resultado 16 alcança o Grau 2; o efeito escolhido para esse Grau é aplicado.")}</div></div></div>`}
        ${!isEnemy ? renderActionCostEditor(runtime.sheet, record) : ""}
        ${!isEnemy ? renderGradeBonusEditors(runtime.sheet, record) : ""}
        ${!isEnemy ? `<div class="sheet-section-heading"><div><span class="section-kicker">VALORES DA FICHA</span><div class="section-title-line"><h2>Atributos</h2>${helpIconButton("Atributos", "Os seis atributos representam capacidades físicas, mentais, sociais e a influência do acaso. Cada teste indica qual atributo somar aos dados.", "Exemplo: Autodefesa soma DES; Percepção soma COG; Ataque soma VIG.")}</div></div></div><div class="form-grid attribute-grid">${ATTRIBUTES.map(([key, label]) => inputField(`${label} (${key})`, `attributes.${key}`, runtime.sheet.attributes[key], { type: "number", min: 0, max: 6, step: 1, editGroup: "attributes", tooltip: ATTRIBUTE_EXPLANATIONS[key] })).join("")}</div><div class="sheet-section-heading"><div><span class="section-kicker">TRAÇOS PSICOLÓGICOS</span><div class="section-title-line"><h2>Mania, fobia e trauma</h2>${helpIconButton("Traços psicológicos", "Registre as manias, fobias e traumas relevantes para as regras e a narrativa do personagem.", "Exemplo: anote uma fobia de espaços fechados para o Mestre considerar em cenas relacionadas.")}</div></div></div><div class="form-grid identity-grid">${inputField("Nome da mania", "psychology.mania", runtime.sheet.psychology.mania, { editGroup: "identity", tooltip: "Mania que pode ser usada pelo Mestre em situações relevantes da narrativa." })}${inputField("Nome da fobia", "psychology.phobia", runtime.sheet.psychology.phobia, { editGroup: "identity", tooltip: "Medo ou fobia que pode influenciar cenas e testes conforme a decisão do Mestre." })}${inputField("Nome do trauma", "psychology.trauma", runtime.sheet.psychology.trauma, { className: "wide", editGroup: "identity", tooltip: "Trauma importante para a história ou para regras futuras da campanha." })}</div>` : ""}
        <div class="sheet-section-heading"><div><span class="section-kicker">VALORES ATUAIS</span><div class="section-title-line"><h2>Recursos</h2>${helpIconButton("Recursos", "VIT, SAN, MOB, EXE, HAB e FOR têm máximos definidos por atributos. ENE e MAL dependem da Raça e de itens; TDP e PDM seguem as regras da mesa.", "Exemplo: VIG 4 define VIT máxima 15; DES 5 define MOB máxima 12.")}</div></div></div>
        <div class="form-grid resource-grid">${resourceFields.map(([key, label]) => inputField(label, `resources.${key}`, runtime.sheet.resources[key], { type: "number", min: 0, max: derivedResourceCap(key, runtime.sheet.attributes) ?? undefined, step: 1, editGroup: "resources", tooltip: RESOURCE_EXPLANATIONS[key] || "" })).join("")}</div>
        <div class="sheet-section-heading"><div><span class="section-kicker">ESTADO</span><div class="section-title-line"><h2>Condições</h2>${helpIconButton("Condições", "Marque as condições ativas para aplicar as penalidades correspondentes. Ao desmarcar, o sistema restaura os pontos que a própria condição reduziu.", "Exemplo: Assustado(a) reduz 3 SAN enquanto estiver marcado; ao tratar e desmarcar, os 3 pontos são devolvidos dentro do limite.")}</div></div></div>
        <div class="condition-grid">${CONDITIONS.map((condition) => `<label class="check-chip condition-tooltip" data-tooltip="${htmlEscape(CONDITION_EXPLANATIONS[condition])}" aria-label="${htmlEscape(`${condition}. ${CONDITION_EXPLANATIONS[condition]}`)}"><input type="checkbox" data-condition="${htmlEscape(condition)}" ${runtime.sheet.conditions.includes(condition) ? "checked" : ""} ${canEditField("conditions", record) ? "" : "disabled"} /><span>${htmlEscape(condition)}</span></label>`).join("")}</div>
        ${!isEnemy && runtime.sheet.conditions.includes("Morto(a)") ? `<div class="survival-panel"><div><div class="section-title-line"><span class="section-kicker">SOBREVIDA</span>${helpIconButton("Sobrevida", "A ficha concede até três tentativas de Sobrevida. Em cada tentativa role 1D6: resultado 3 ou maior é sucesso. Se as três tentativas fracassarem, o personagem morre.", "Exemplo: resultados 2, 5, 1 são dois fracassos e um sucesso; o personagem sobrevive.")}</div><strong>${runtime.sheet.survival.failures}/3 fracassos · ${runtime.sheet.survival.attempts}/3 tentativas</strong></div><button class="button primary" id="roll-survival" ${canManageOwnedRule(record) && !runtime.sheet.survival.finished && runtime.sheet.survival.attempts < 3 ? "" : "disabled"}>${runtime.sheet.survival.finished ? (runtime.sheet.survival.failures >= 3 ? "Sobrevida encerrada" : "Sobreviveu") : `Tentar Sobrevida (${3 - runtime.sheet.survival.attempts} restante${runtime.sheet.survival.attempts === 2 ? "" : "s"})`}</button></div>` : ""}
        <div class="section-heading"><div><span class="section-kicker">CARTA DO PERSONAGEM</span><div class="section-title-line"><h2>O que o Mestre mostra</h2>${helpIconButton("Visibilidade da carta", "Marque os dados e seções que o Mestre pode exibir na carta compartilhada. Preferências locais de ocultação continuam visíveis somente para quem as escolheu.", "Exemplo: desmarque Atributos para retirar esses valores da carta pública.")}</div></div><span class="tiny-note">Apenas o Mestre controla a carta</span></div>
        <div class="visibility-grid">${visibilityFields.map(([key, label]) => `<label class="check-line"><input type="checkbox" data-visible="${key}" ${runtime.sheet.visible.includes(key) ? "checked" : ""} ${canEditField("cardVisibility", record) ? "" : "disabled"} /><span>${RESOURCES.some(([resource]) => resource === key) ? resourceLabel(key) : key === "spells" ? spellLabelPlural() : label}</span></label>`).join("")}</div>
        ${permissionPanel}
        <div class="bottom-pad"></div>
        </div>
        <div class="sheet-subpanel local-sheet-section ${runtime.sheetSection === "inventory" ? "active" : ""} ${localSectionIsCollapsed("inventory") ? "local-collapsed" : ""}" data-sheet-panel="inventory" ${localSectionAttributes("inventory")}>
          ${localPanelControls("inventory")}
          <div class="section-heading"><div><span class="section-kicker">PERTENCES</span><div class="section-title-line"><h2>Inventário</h2>${helpIconButton("Inventário", "Cada item tem nome, quantidade, peso ou custo de MOB e descrição opcional. Os dados também aparecem na carta quando o Mestre libera a seção.", "Exemplo: Kit Médico · quantidade 1 · custo de MOB 0 · descrição: 2 usos.")}</div></div><button class="button secondary" data-add-inventory-item ${canEditField("inventory", record) ? "" : "disabled"}>Adicionar item</button></div>
          ${renderInventoryEditor(runtime.sheet, record)}
        </div>
        <div class="sheet-subpanel local-sheet-section ${runtime.sheetSection === "background" ? "active" : ""} ${localSectionIsCollapsed("background") ? "local-collapsed" : ""}" data-sheet-panel="background" ${localSectionAttributes("background")}>
          ${localPanelControls("background")}
          <div class="section-heading"><div><span class="section-kicker">HISTÓRIA</span><div class="section-title-line"><h2>Antecedentes</h2>${helpIconButton("Antecedentes", "Registre a história, relações e acontecimentos importantes do personagem.", "Exemplo: anote quem ensinou o personagem a lutar e por que ele deixou sua cidade.")}</div></div><span class="tiny-note">Salvamento automático</span></div>
        ${textareaField("História e antecedentes do personagem", "background", runtime.sheet.background, { className: "narrative-field", editGroup: "background", tooltip: "Registre a história, relações e acontecimentos importantes para compreender as motivações do personagem.", example: "Exemplo: anote quem ensinou o personagem a lutar e por que ele deixou sua cidade.", placeholder: "Registre a história, relações e acontecimentos importantes do personagem." })}
        </div>
        <div class="sheet-subpanel local-sheet-section ${runtime.sheetSection === "description" ? "active" : ""} ${localSectionIsCollapsed("description") ? "local-collapsed" : ""}" data-sheet-panel="description" ${localSectionAttributes("description")}>
          ${localPanelControls("description")}
          <div class="section-heading"><div><span class="section-kicker">APARÊNCIA E PERSONALIDADE</span><div class="section-title-line"><h2>Descrição</h2>${helpIconButton("Descrição", "Use este campo para registrar aparência, personalidade e outras características úteis para a mesa.", "Exemplo: descreva a aparência, a voz e um hábito marcante do personagem.")}</div></div><span class="tiny-note">Salvamento automático</span></div>
          ${textareaField("Descrição do personagem", "description", runtime.sheet.description, { className: "narrative-field", editGroup: "description", tooltip: "Descreva a aparência, personalidade e características que ajudam os outros jogadores a imaginar o personagem.", example: "Exemplo: descreva roupas, voz e um hábito marcante.", placeholder: "Descreva a aparência, a personalidade ou outras características." })}
        </div>
        <div class="sheet-subpanel local-sheet-section ${runtime.sheetSection === "spells" ? "active" : ""} ${localSectionIsCollapsed("spells") ? "local-collapsed" : ""}" data-sheet-panel="spells" ${localSectionAttributes("spells")}>
          ${localPanelControls("spells")}
          <div class="section-heading"><div><span class="section-kicker">PODERES E TÉCNICAS</span><div class="section-title-line"><h2>${htmlEscape(spellLabelPlural())}</h2>${helpIconButton(spellLabelPlural(), `Cadastre até três ${spellLabelPlural()}: um Básico, um Forte e um Épico. Informe nível, custos, descrição e efeito; o Mestre escolhe o que aparece na carta.`, `Exemplo: um ${spellLabel()} Básico usa os recursos indicados, o nível da ficha e descreve seu efeito no combate ou na narrativa.`)}</div></div><button class="button secondary" id="add-spell" ${runtime.sheet.spells.length >= SPELL_CATEGORIES.length || !canEditField("spells", record) ? "disabled" : ""}>Adicionar ${htmlEscape(spellLabel().toLowerCase())} (${runtime.sheet.spells.length}/3)</button></div>
          ${renderSpellEditor(runtime.sheet, record)}
        </div>
        <div class="sheet-subpanel local-sheet-section ${runtime.sheetSection === "abilities" ? "active" : ""} ${localSectionIsCollapsed("abilities") ? "local-collapsed" : ""}" data-sheet-panel="abilities" ${localSectionAttributes("abilities")}>
          ${localPanelControls("abilities")}
          <div class="section-heading"><div><span class="section-kicker">TÉCNICAS E TALENTOS</span><div class="section-title-line"><h2>Habilidades</h2>${helpIconButton("Habilidades", "Registre habilidades passivas ou ativas, o valor de HAB, teste, atributo, recurso pago e efeito. Efeitos automáticos opcionais podem causar dano, curar, proteger, reduzir ND/TDP ou retirar turno.", "Exemplo: uma habilidade ativa pode exigir teste de HAB, custar 2 EXE e curar 1D6 VIT se for bem-sucedida.")}</div></div><button class="button secondary" id="add-ability" ${canEditField("abilities", record) ? "" : "disabled"}>Adicionar habilidade</button></div>
          ${availableSituationalActions(runtime.sheet).length ? `<div class="scenario-action-import"><label class="field"><span>Modelo de ação situacional do cenário</span><select id="situational-template-select">${availableSituationalActions(runtime.sheet).map((action) => `<option value="${action.templateIndex}">${htmlEscape(action.name)}${action.race ? ` · ${htmlEscape(action.race)}` : ""}</option>`).join("")}</select></label><button class="button secondary" id="import-situational-action" ${canEditField("abilities", record) ? "" : "disabled"}>Adicionar à ficha</button></div>` : ""}
          ${renderAbilityEditor(runtime.sheet, record)}
        </div>
        ${!isEnemy ? `<div class="sheet-subpanel local-sheet-section ${runtime.sheetSection === "weapons" ? "active" : ""} ${localSectionIsCollapsed("weapons") ? "local-collapsed" : ""}" data-sheet-panel="weapons" ${localSectionAttributes("weapons")}>
          ${localPanelControls("weapons")}
          <div class="section-heading"><div><span class="section-kicker">EQUIPAMENTO DE COMBATE</span><div class="section-title-line"><h2>Armamentos</h2>${helpIconButton("Armamentos", "Cadastre até dois armamentos com nome, dano, raridade e regras especiais. Os dados aparecem na carta quando o Mestre libera a seção.", "Exemplo: Espada · dano 1D6+2 · raridade comum · regra especial: +1 no teste de Ataque.")}</div></div><button class="button secondary" id="add-weapon" ${runtime.sheet.weapons.length >= 2 || !canEditField("equipment", record) ? "disabled" : ""}>Adicionar armamento</button></div>
          ${renderWeaponEditor(runtime.sheet, record)}
        </div>` : ""}
        ${isEnemy ? `<div class="sheet-subpanel local-sheet-section ${runtime.sheetSection === "enemy-attacks" ? "active" : ""} ${localSectionIsCollapsed("enemy-attacks") ? "local-collapsed" : ""}" data-sheet-panel="enemy-attacks" ${localSectionAttributes("enemy-attacks")}>
          ${localPanelControls("enemy-attacks")}
          <div class="section-heading"><div><span class="section-kicker">PERFIL DE COMBATE</span><div class="section-title-line"><h2>Ataques do inimigo</h2>${helpIconButton("Ataques do inimigo", "Cadastre cada ataque separadamente. O dano considera o SDL e a TDP do alvo; a perda de SAN configurada só é aplicada quando o ataque acerta.", "Exemplo: Mordida · dano 1D6+3 · perda 3 SAN · descrição: perfura e arrasta a vítima.")}</div></div><button class="button secondary" id="add-enemy-attack" ${canEditField("equipment", record) ? "" : "disabled"}>Adicionar ataque</button></div>
          ${renderEnemyAttackEditor(runtime.sheet, record)}
        </div>` : ""}
        ${isEnemy ? `<div class="sheet-subpanel local-sheet-section ${runtime.sheetSection === "rewards" ? "active" : ""} ${localSectionIsCollapsed("rewards") ? "local-collapsed" : ""}" data-sheet-panel="rewards" ${localSectionAttributes("rewards")}>
          ${localPanelControls("rewards")}
          <div class="section-heading"><div><span class="section-kicker">ESPÓLIOS</span><div class="section-title-line"><h2>Recompensas</h2>${helpIconButton("Recompensas", "Cadastre seis resultados de Drop. Quando o inimigo for derrotado, o sistema rola 1D6 e adiciona o item correspondente ao inventário de quem deu o golpe final.", "Exemplo: resultado 3 no 1D6 entrega o item cadastrado no espaço 3 da tabela.")}</div></div></div>
          ${renderRewardsEditor(runtime.sheet, record)}
        </div>` : ""}
      </section>
      <section class="tab-panel local-sheet-section ${runtime.openTab === "inventory" ? "active" : ""} ${localSectionIsCollapsed("inventory") ? "local-collapsed" : ""}" data-panel="inventory" data-type-selected="${actorType ? "true" : "false"}" ${localSectionAttributes("inventory")}>
        ${localPanelControls("inventory")}
        <div class="section-heading"><div><span class="section-kicker">PERTENCES</span><div class="section-title-line"><h2>Inventário</h2>${helpIconButton("Inventário", "Cada item tem nome, quantidade, peso ou custo de MOB e descrição opcional. Os dados também aparecem na carta quando o Mestre libera a seção.", "Exemplo: Kit Médico · quantidade 1 · custo de MOB 0 · descrição: 2 usos.")}</div></div><button class="button secondary" data-add-inventory-item ${canEditField("inventory", record) ? "" : "disabled"} ${actorType ? "" : "hidden"}>Adicionar item</button></div>
        ${actorType ? renderInventoryEditor(runtime.sheet, record) : `<div class="empty-state"><span>Escolha o tipo da ficha</span><p>Abra a aba Ficha e selecione Personagem, NPC ou Inimigo para começar.</p></div>`}
      </section>
      <section class="tab-panel ${runtime.openTab === "rolls" ? "active" : ""}" data-panel="rolls">
        <div class="section-heading"><div><span class="section-kicker">ROLAGEM ANIMADVERSIO</span><h2>Ações rápidas</h2></div></div>
        ${renderMsPanel()}
        <div class="roll-grid">${ACTIONS.map((action, index) => { const displayName = actionLabel(action.key); return `<div class="roll-action-card"><button class="roll-button" data-roll="${index}" aria-label="${htmlEscape(`${displayName}. ${ACTION_EXPLANATIONS[action.key]}`)}"><span class="roll-icon">2D6</span><span><strong class="help-tooltip" data-tooltip="${htmlEscape(ACTION_EXPLANATIONS[action.key])}" tabindex="0">${htmlEscape(displayName)}</strong><small>${action.attribute} · ${action.note}</small></span><span class="arrow">↗</span></button>${helpIconButton(displayName, ACTION_EXPLANATIONS[action.key], ACTION_HELP_EXAMPLES[action.key], "help-icon roll-help-icon")}<button class="roll-mod-toggle" type="button" data-mod-toggle="${action.key}" aria-expanded="false" title="Abrir modificador de ${htmlEscape(displayName)}">MOD</button><div class="roll-mod-editor" data-mod-editor="${action.key}" hidden>${inputField(`Modificador (MOD) · ${displayName}`, `modifiers.${action.key}`, runtime.sheet.modifiers[action.key], { type: "number", editGroup: "rollModifiers" })}</div></div>`; }).join("")}</div>
        ${renderCustomRollPanel()}
        <div class="section-heading result-heading"><div><span class="section-kicker">MESA</span><h2>Resultados recentes</h2></div><button class="text-button" id="clear-rolls">Limpar recentes</button></div>
        <p class="subtle">A lista recomeça após 20 rolagens. Todas continuam disponíveis no Histórico.</p>
        <div class="roll-results" id="roll-results">${renderRollList()}</div>
      </section>
      <section class="tab-panel ${runtime.openTab === "combat" ? "active" : ""}" data-panel="combat">
        <div class="section-heading"><div><span class="section-kicker">ORDEM DOS TURNOS</span><h2>Rodada ${runtime.combatState.round || 0}</h2></div><span class="tiny-note">Empates: nova rolagem automática</span></div>
        <div class="combat-order">${renderCombatOrder(combatants)}</div>
        <div class="combat-controls"><button class="button secondary" id="start-combat" ${runtime.role === "GM" ? "" : "disabled"}>Rolar iniciativa de todos</button><button class="button secondary" id="next-turn" ${runtime.role === "GM" ? "" : "disabled"}>Encerrar turno / próxima rodada</button></div>
        ${runtime.role === "GM" && runtime.inOwlbear ? `<div class="token-link-controls"><label class="field"><span>Tipo de ligação</span><select id="token-link-kind"><option value="attack">Ataque (vermelho)</option><option value="help">Ajuda (verde)</option></select></label><button class="button secondary" id="draw-token-link">Ligar tokens</button><button class="text-button" id="clear-token-links">Limpar linhas</button><p class="subtle">Ative a ferramenta e clique no token de origem; depois clique no token de destino. Clique em um espaço vazio ou pressione Esc para cancelar. As linhas acompanham os tokens.</p></div>` : ""}
        ${runtime.role !== "GM" ? `<p class="subtle">O mestre controla a iniciativa e avança os turnos. Ações individuais podem ser roladas abaixo.</p>` : ""}
        <div class="section-heading"><div><span class="section-kicker">AÇÃO DO TURNO</span><h2>Resolver ação</h2></div><span class="tiny-note">${Number(currentTurnEntry?.actionsUsed) || 0}/${actorIsEnemy ? 1 : 2} ações usadas neste turno</span></div>
        ${combatants.length < 2 ? `<div class="empty-state"><span>Vínculo necessário</span><p>Vincule ao menos dois personagens e preencha seus perfis de combate na aba Ficha.</p></div>` : `<div class="form-grid combat-form"><label class="field"><span>Quem age</span><select id="combat-actor">${combatants.map((entry) => `<option value="${htmlEscape(entry.item.id)}" ${entry.item.id === runtime.combatActorId ? "selected" : ""}>${htmlEscape(entry.sheet.name || entry.item.name)} · ${actorTypeLabel(entry.sheet.actorType)}</option>`).join("")}</select></label><label class="field"><span>Alvo</span><select id="combat-target">${targets.map((entry) => `<option value="${htmlEscape(entry.item.id)}" ${entry.item.id === runtime.combatTargetId ? "selected" : ""}>${htmlEscape(entry.sheet.name || entry.item.name)} · ${actorTypeLabel(entry.sheet.actorType)}</option>`).join("")}</select></label><label class="field"><span>Ação</span><select id="combat-action">${actionOptions.map(({ value, label }) => `<option value="${value}" ${selectedAction === value ? "selected" : ""}>${label}</option>`).join("")}</select></label>${combatActionFields}</div><div class="combat-controls"><button class="button primary" id="resolve-action" ${runtime.role === "GM" ? "" : "disabled"}>Rolar e resolver ação</button></div><p class="subtle">Ataque, Autodefesa, Ajuda e Habilidade gastam 1 ação. Feitiços gastam 2. Os custos são cobrados mesmo quando a rolagem falha.</p>${runtime.role !== "GM" ? `<p class="readonly-note">A resolução automática fica com o Mestre. Jogadores fazem testes na aba Rolagem Animadversio depois que a MS for publicada.</p>` : ""}`}
        <div class="section-heading result-heading"><div><span class="section-kicker">MESA</span><h2>Registro do combate</h2></div>${runtime.role === "GM" ? `<button class="text-button" id="clear-combat-log">Limpar registro</button>` : ""}</div>
        <p class="subtle">O registro recomeça após 20 entradas. Limpar esta lista não apaga o Histórico.</p>
        <div class="combat-log">${renderCombatLog()}</div>
      </section>
      <section class="tab-panel ${runtime.openTab === "history" ? "active" : ""}" data-panel="history">
        <div class="section-heading"><div><span class="section-kicker">REGISTRO DA MESA</span><h2>Histórico de rolagens e combate</h2></div><span class="tiny-note">${historyCount} registros</span></div>
        <p class="subtle">Fórmulas, dados, margens, efeitos, custos, dano aplicado e mudanças de recurso ficam registrados aqui para todos na sala.</p>
        <div class="history-controls">${runtime.role === "GM" ? `<label class="check-line"><input id="keep-daily-history" type="checkbox" ${runtime.combatState.keepDailyHistory ? "checked" : ""} /><span>Guardar todos os registros até a virada do dia</span></label>` : `<p class="subtle">${runtime.combatState.keepDailyHistory ? "O Mestre está guardando todos os registros até a virada do dia." : "O histórico mantém os 100 registros mais recentes."}</p>`}<button class="button secondary" id="export-history" ${historyCount || runtime.combatState.historyArchives?.length ? "" : "disabled"}>Exportar histórico completo (.txt)</button></div>
        ${runtime.combatState.historyArchives?.length ? `<p class="history-archive-note">${runtime.combatState.historyArchives.length} dia(s) arquivado(s): ${runtime.combatState.historyArchives.map((archive) => htmlEscape(archive.day)).join(", ")}. O arquivo exportado inclui esses registros.</p>${runtime.role === "GM" ? `<button class="text-button" id="clear-history-archives">Apagar arquivos exportados</button>` : ""}` : ""}
        <div class="combat-log history-list">${renderHistory()}</div>
      </section>
      <section class="tab-panel ${runtime.openTab === "card" ? "active" : ""}" data-panel="card">
        <div class="section-heading"><div><span class="section-kicker">PRÉVIA</span><h2>Carta do personagem</h2></div></div>
        <p class="subtle">Selecione um personagem na cena e use o botão “Criar/vincular ficha”. Depois, o menu do próprio personagem abre esta carta durante o jogo.</p>
        <div class="card-preview"><article class="character-card">${cardMarkup(runtime.sheet, record, selected, true)}</article></div>
      </section>
      <footer class="footer-note">Animadversio · Criação de SrBubolisco · v${APP_VERSION}</footer>
    </div>`;

  document.documentElement.style.setProperty("--ui-scale", String(runtime.fontScale));
  bindEvents();
}

function renderRollList() {
  if (!runtime.rolls.length) return `<div class="empty-state"><span>2D6</span><p>As rolagens feitas aqui aparecem neste painel.</p></div>`;
  return runtime.rolls.slice(0, RECENT_ROLL_LIMIT).map((roll) => {
    const dice = Array.isArray(roll.dice) ? roll.dice.join(" + ") : [roll.die1, roll.die2].filter((value) => value !== undefined).join(" + ");
    const attribute = roll.attributeName ? ` + ${roll.attributeName} ${roll.attributeValue}` : roll.attributeValue !== undefined ? ` + ${roll.attributeValue}` : "";
    const modifierValue = Number(roll.modifier) || 0;
    const modifier = modifierValue ? ` ${modifierValue > 0 ? "+" : "−"} Modificador (MOD) ${Math.abs(modifierValue)}` : "";
    const result = roll.isTargetRoll ? `Margem de Sucesso (MS) sorteada: ${roll.total}` : roll.success ? `Sucesso · Margem de Sucesso (MS) ${roll.target}` : `Abaixo da Margem de Sucesso (MS) ${roll.target}`;
    return `<article class="roll-result ${roll.isTargetRoll ? "neutral" : roll.success ? "success" : "failure"}"><div><strong>${htmlEscape(roll.characterName)} · ${htmlEscape(roll.action)}</strong><small>${htmlEscape(roll.playerName)} · ${htmlEscape(roll.time)}</small></div><div class="roll-total"><span>${htmlEscape(dice)}${htmlEscape(attribute)}${htmlEscape(modifier)}</span><strong>${htmlEscape(roll.total)}</strong><small>${htmlEscape(result)}</small></div></article>`;
  }).join("");
}

function addRecentRoll(roll) {
  const current = runtime.rolls.length >= RECENT_ROLL_LIMIT ? [] : runtime.rolls;
  runtime.rolls = [roll, ...current];
}

function renderStartupLoading() {
  app.innerHTML = `<section class="startup-message"><p class="eyebrow">ANIMADVERSIO</p><h1>Carregando a extensão</h1><p>${htmlEscape(runtime.startupStep)}…</p></section>`;
}

function renderStartupError(error) {
  let detail = "Erro sem detalhes";
  if (error instanceof Error) {
    detail = `${error.name}: ${error.message}`;
  } else if (typeof error === "string") {
    detail = error;
  } else if (error && typeof error === "object") {
    try {
      detail = JSON.stringify(error, null, 2) || Object.prototype.toString.call(error);
    } catch {
      detail = Object.prototype.toString.call(error);
    }
  }
  console.error("Falha ao iniciar a extensão Animadversio", error);
  app.innerHTML = `<section class="startup-message startup-error"><p class="eyebrow">ANIMADVERSIO</p><h1>Não foi possível iniciar</h1><p>A extensão abriu, mas falhou ao conversar com o Owlbear.</p><p><strong>Etapa:</strong> ${htmlEscape(runtime.startupStep)}</p><details open><summary>Detalhes do erro</summary><pre>${htmlEscape(detail)}</pre></details><p>Envie uma captura desta mensagem para que eu possa corrigir a etapa exata.</p><button class="button secondary" id="startup-reload">Tentar novamente</button></section>`;
  document.querySelector("#startup-reload")?.addEventListener("click", () => window.location.reload());
}

async function portraitDataUrl(file) {
  if (!file.type.startsWith("image/")) throw new Error("O arquivo não é uma imagem.");
  if (file.size > MAX_PORTRAIT_BYTES) throw new Error("A imagem deve ter até 8 MB.");
  let drawable;
  let width;
  let height;
  let bitmap;
  try {
    if (typeof createImageBitmap === "function") {
      bitmap = await createImageBitmap(file);
      drawable = bitmap;
      width = bitmap.width;
      height = bitmap.height;
    }
  } catch { /* usa a decodificação nativa do navegador como alternativa */ }
  if (!drawable) {
    const imageUrl = URL.createObjectURL(file);
    try {
      drawable = await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("A imagem não pôde ser decodificada."));
        image.src = imageUrl;
      });
      width = drawable.naturalWidth;
      height = drawable.naturalHeight;
    } finally { URL.revokeObjectURL(imageUrl); }
  }
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1 || width > MAX_PORTRAIT_DIMENSION || height > MAX_PORTRAIT_DIMENSION || width * height > 32_000_000) {
    bitmap?.close?.();
    throw new Error("A imagem excede o limite de resolução permitido (8192 px por lado e 32 megapixels).");
  }
  const scale = Math.min(1, 512 / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Não foi possível preparar a imagem.");
  context.drawImage(drawable, 0, 0, canvas.width, canvas.height);
  bitmap?.close?.();
  const webp = canvas.toDataURL("image/webp", 0.82);
  return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", 0.82);
}

function bindEvents() {
  document.querySelector("#change-scenario")?.addEventListener("click", async () => {
    await flushPendingSave();
    runtime.navigationPage = "scenarios";
    runtime.scenarioPickerOpen = false;
    render();
  });
  document.querySelector("#go-home")?.addEventListener("click", async () => {
    await flushPendingSave();
    runtime.navigationPage = "scenarios";
    runtime.scenarioPickerOpen = false;
    render();
  });
  const templateForEdit = () => {
    const scenarioId = runtime.settings.activeScenarioId;
    const template = { ...(runtime.settings.scenarioTemplates?.[scenarioId] || {}) };
    template.resourceLabels = { ...(template.resourceLabels || {}) };
    template.actionLabels = { ...(template.actionLabels || {}) };
    template.actionCostsByArchetype = { ...(template.actionCostsByArchetype || {}) };
    template.weaponTemplates = Array.isArray(template.weaponTemplates) ? [...template.weaponTemplates] : [];
    template.situationalActions = Array.isArray(template.situationalActions) ? [...template.situationalActions] : getScenarioTemplate(scenarioId).situationalActions;
    while (template.situationalActions.length < 6) template.situationalActions.push({ name: "", description: "", race: "", resource: "HAB", resourceCost: "1", costsHab: true });
    runtime.settings.scenarioTemplates = { ...(runtime.settings.scenarioTemplates || {}), [scenarioId]: template };
    return template;
  };
  document.querySelector(".scenario-template-editor")?.addEventListener("toggle", (event) => { runtime.templateEditorOpen = event.currentTarget.open; });
  document.querySelectorAll("[data-template-resource]").forEach((input) => input.addEventListener("change", async () => {
    if (runtime.inOwlbear && runtime.role !== "GM") return;
    templateForEdit().resourceLabels[input.dataset.templateResource] = input.value.trim() || DEFAULT_RESOURCE_LABELS[input.dataset.templateResource];
    runtime.templateEditorOpen = true;
    await saveSettings(); render();
  }));
  document.querySelectorAll("[data-template-action]").forEach((input) => input.addEventListener("change", async () => {
    if (runtime.inOwlbear && runtime.role !== "GM") return;
    templateForEdit().actionLabels[input.dataset.templateAction] = input.value.trim() || DEFAULT_ACTION_LABELS[input.dataset.templateAction];
    runtime.templateEditorOpen = true;
    await saveSettings(); render();
  }));
  document.querySelector("[data-template-spell-label]")?.addEventListener("change", async (event) => {
    if (runtime.inOwlbear && runtime.role !== "GM") return;
    templateForEdit().spellLabel = event.target.value.trim() || "Feitiço"; runtime.templateEditorOpen = true; await saveSettings(); render();
  });
  document.querySelector("#template-archetype")?.addEventListener("change", (event) => { runtime.templateEditorArchetype = event.target.value; runtime.templateEditorOpen = true; render(); });
  document.querySelectorAll("[data-template-cost]").forEach((input) => input.addEventListener(input.tagName === "SELECT" ? "change" : "change", async () => {
    if (runtime.inOwlbear && runtime.role !== "GM") return;
    const template = templateForEdit();
    const archetype = runtime.templateEditorArchetype || getScenario()?.archetypes?.[0] || "";
    template.actionCostsByArchetype[archetype] ||= {};
    template.actionCostsByArchetype[archetype][input.dataset.templateCost] ||= {};
    template.actionCostsByArchetype[archetype][input.dataset.templateCost][input.dataset.costField] = input.value;
    await saveSettings();
  }));
  document.querySelectorAll("[data-template-situational]").forEach((input) => input.addEventListener("change", async () => {
    if (runtime.inOwlbear && runtime.role !== "GM") return;
    const action = templateForEdit().situationalActions[Number(input.dataset.templateSituationalIndex)];
    if (!action) return;
    action[input.dataset.templateSituational] = input.type === "checkbox" ? input.checked : input.value;
    await saveSettings();
  }));
  document.querySelector("#add-template-situational")?.addEventListener("click", async () => {
    if (runtime.inOwlbear && runtime.role !== "GM") return;
    const actions = templateForEdit().situationalActions;
    if (actions.length >= 9) return;
    actions.push({ name: "", description: "", race: "", resource: "HAB", resourceCost: "1", costsHab: true });
    await saveSettings(); render();
  });
  document.querySelectorAll("[data-remove-template-situational]").forEach((button) => button.addEventListener("click", async () => {
    if (runtime.inOwlbear && runtime.role !== "GM") return;
    const actions = templateForEdit().situationalActions;
    const index = Number(button.dataset.removeTemplateSituational);
    if (index < 6 || index >= actions.length) return;
    actions.splice(index, 1); await saveSettings(); render();
  }));
  document.querySelectorAll("[data-template-weapon-field]").forEach((input) => input.addEventListener("change", async () => {
    if (runtime.inOwlbear && runtime.role !== "GM") return;
    const template = templateForEdit(); const weapon = template.weaponTemplates[Number(input.dataset.templateWeaponIndex)];
    if (!weapon) return; weapon[input.dataset.templateWeaponField] = input.value; await saveSettings();
  }));
  document.querySelector("#add-template-weapon")?.addEventListener("click", async () => {
    if (runtime.inOwlbear && runtime.role !== "GM") return;
    templateForEdit().weaponTemplates.push({ name: "", damage: "1D6", rarity: "", description: "" }); await saveSettings(); render();
  });
  document.querySelectorAll("[data-remove-template-weapon]").forEach((button) => button.addEventListener("click", async () => {
    if (runtime.inOwlbear && runtime.role !== "GM") return;
    templateForEdit().weaponTemplates.splice(Number(button.dataset.removeTemplateWeapon), 1); await saveSettings(); render();
  }));
  document.querySelectorAll("[data-help-open]").forEach((button) => button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    openHelpDialog(button);
  }));
  document.querySelectorAll("[data-tab]").forEach((button) => button.addEventListener("click", () => {
    runtime.openTab = button.dataset.tab;
    document.querySelectorAll("[data-tab]").forEach((tab) => tab.classList.toggle("active", tab === button));
    document.querySelectorAll("[data-panel]").forEach((panel) => panel.classList.toggle("active", panel.dataset.panel === button.dataset.tab));
  }));
  document.querySelectorAll("[data-sheet-tab]").forEach((button) => button.addEventListener("click", () => {
    runtime.sheetSection = button.dataset.sheetTab;
    document.querySelectorAll("[data-sheet-tab]").forEach((tab) => tab.classList.toggle("active", tab === button));
    document.querySelectorAll("[data-sheet-panel]").forEach((panel) => panel.classList.toggle("active", panel.dataset.sheetPanel === button.dataset.sheetTab));
  }));

  document.querySelector("#portrait-upload")?.addEventListener("change", async (event) => {
    if (!canEditField("identity")) { render(); return; }
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      runtime.sheet.portrait = await portraitDataUrl(file);
      runtime.notice = "Imagem do cabeçalho atualizada.";
      scheduleSave();
      render();
    } catch (error) {
      console.warn("Não foi possível carregar a imagem do retrato", error);
      runtime.notice = "Não foi possível abrir essa imagem. Tente PNG, JPG ou WebP.";
      render();
    }
  });
  document.querySelector("#use-token-image")?.addEventListener("click", () => {
    if (!canEditField("identity")) return;
    const selectedItem = runtime.items.find((item) => item.id === runtime.selectedItemId);
    if (!selectedItem?.image?.url) return;
    runtime.sheet.portrait = selectedItem.image.url;
    runtime.notice = "O cabeçalho agora usa a imagem do token.";
    scheduleSave();
    render();
  });
  document.querySelector("#clear-portrait")?.addEventListener("click", () => {
    if (!canEditField("identity")) return;
    runtime.sheet.portrait = "";
    scheduleSave();
    render();
  });

  document.querySelectorAll("[data-field]").forEach((input) => input.addEventListener(input.tagName === "SELECT" ? "change" : "input", () => {
    const editGroup = input.dataset.editGroup || "identity";
    if (!canEditField(editGroup)) { render(); return; }
    const [group, key] = input.dataset.field.split(".");
    let startedSurvival = false;
    if (input.dataset.field === "weaponsText") runtime.sheet.weapons = parseWeapons(input.value);
    else if (input.dataset.field === "attacksText") runtime.sheet.enemyAttacks = parseEnemyAttacks(input.value);
    else if (input.dataset.field === "actorType") {
      const previousActorType = runtime.sheet.actorType;
      runtime.sheet.actorType = input.value;
      if (input.value !== "enemy" && ["rewards", "enemy-attacks"].includes(runtime.sheetSection)) runtime.sheetSection = "data";
      if (input.value === "enemy") {
        runtime.sheet.combat.hdc = "";
        runtime.sheet.combat.exeMax = "";
        runtime.sheet.resources.SAN = "";
      } else {
        runtime.sheet.combat.nd = "";
        if (previousActorType === "enemy") runtime.sheet.combat.hdc = "";
      }
      scheduleSave();
      render();
      return;
    }
    else if (key) {
      let value = input.value;
      if (input.type === "number" && value !== "") {
        const number = Number(value);
        if (group === "attributes") value = String(Math.max(0, Math.min(6, Math.floor(number))));
        else if (group === "resources") {
          const cap = derivedResourceCap(key, runtime.sheet.attributes);
          value = String(Math.max(0, Math.min(cap ?? Number.MAX_SAFE_INTEGER, number)));
        } else if (group === "combat") value = String(Math.max(0, number));
        input.value = value;
      }
      runtime.sheet[group][key] = value;
      if (group === "identity" && key === "archetype") {
        const configured = getScenarioTemplate().actionCostsByArchetype[value];
        if (configured) for (const { key: actionKey } of COMBAT_ACTION_COSTS) {
          if (configured[actionKey]) runtime.sheet.actionCosts[actionKey] = { ...runtime.sheet.actionCosts[actionKey], ...configured[actionKey] };
        }
      }
      if (input.dataset.field === "combat.nd" && runtime.sheet.actorType === "enemy") {
        runtime.sheet.combat.hdc = value === "" ? "" : String(Math.max(0, Number(value)) * 3);
        document.querySelectorAll(".derived-combat-stat strong").forEach((node) => { node.textContent = runtime.sheet.combat.hdc || "—"; });
      }
      if (group === "resources") {
        document.querySelectorAll(`[data-field="resources.${key}"]`).forEach((resourceInput) => { resourceInput.value = value; });
      }
      if (group === "attributes") {
        syncDerivedResources(runtime.sheet);
        for (const resourceKey of ["VIT", "SAN", "MOB", "EXE", "HAB", "FOR"]) {
          const cap = derivedResourceCap(resourceKey, runtime.sheet.attributes);
          document.querySelectorAll(`[data-field="resources.${resourceKey}"]`).forEach((resourceInput) => {
            if (cap !== null) resourceInput.max = String(cap);
            resourceInput.value = runtime.sheet.resources[resourceKey] ?? "";
          });
        }
      }
      if (group === "attributes" || group === "resources") {
        applyActiveConditionPenalties(runtime.sheet);
        startedSurvival = startSurvivalIfAtZero(runtime.sheet);
        document.querySelectorAll('[data-field^="resources."]').forEach((resourceInput) => {
          const resourceKey = resourceInput.dataset.field.split(".")[1];
          resourceInput.value = runtime.sheet.resources[resourceKey] ?? "";
        });
      }
      if (input.dataset.field === "resources.EXE" && input.value !== "") {
        const exeValue = Number(input.value);
        const exeMaximum = Number(runtime.sheet.combat.exeMax);
        if (runtime.sheet.combat.exeMax === "" || (Number.isFinite(exeValue) && exeValue > exeMaximum)) {
          runtime.sheet.combat.exeMax = input.value;
        }
      }
    }
    else runtime.sheet[group] = input.value;
    scheduleSave();
    if (startedSurvival) {
      runtime.notice = `${runtime.sheet.name || "Personagem"} chegou a 0 VIT e iniciou as tentativas de Sobrevida.`;
      render();
    }
  }));

  document.querySelectorAll("[data-spell-field]").forEach((input) => {
    const eventName = input.tagName === "SELECT" || input.type === "checkbox" ? "change" : "input";
    input.addEventListener(eventName, () => {
      if (!canEditField("spells")) { render(); return; }
      const spell = runtime.sheet.spells[Number(input.dataset.spellIndex)];
      if (!spell) return;
      const field = input.dataset.spellField;
      if (field === "category" && runtime.sheet.spells.some((other, index) => index !== Number(input.dataset.spellIndex) && other.category === input.value)) {
        runtime.notice = `Já existe um feitiço ${input.value}. Cada categoria pode ser cadastrada apenas uma vez.`;
        render();
        return;
      }
      spell[field] = input.type === "checkbox" ? input.checked : input.value;
      scheduleSave();
    });
  });
  document.querySelectorAll("[data-weapon-field]").forEach((input) => input.addEventListener("input", () => {
    if (!canEditField("equipment")) { render(); return; }
    const weapon = runtime.sheet.weapons[Number(input.dataset.weaponIndex)];
    if (!weapon) return;
    weapon[input.dataset.weaponField] = input.value;
    scheduleSave();
  }));
  document.querySelectorAll("[data-enemy-attack-field]").forEach((input) => input.addEventListener("input", () => {
    if (!canEditField("equipment")) { render(); return; }
    const attack = runtime.sheet.enemyAttacks[Number(input.dataset.enemyAttackIndex)];
    if (!attack) return;
    attack[input.dataset.enemyAttackField] = input.dataset.enemyAttackField === "sanLoss" ? String(Math.max(0, Number(input.value) || 0)) : input.value;
    scheduleSave();
  }));
  document.querySelectorAll("[data-inventory-field]").forEach((input) => input.addEventListener("input", () => {
    if (!canEditField("inventory")) { render(); return; }
    const item = runtime.sheet.inventory[Number(input.dataset.inventoryIndex)];
    if (!item) return;
    item[input.dataset.inventoryField] = input.value;
    scheduleSave();
  }));
  document.querySelectorAll("[data-reward-field]").forEach((input) => input.addEventListener(input.tagName === "TEXTAREA" ? "input" : "input", () => {
    if (!canEditField("rewards")) { render(); return; }
    const reward = runtime.sheet.rewards[Number(input.dataset.rewardIndex)];
    if (!reward) return;
    reward[input.dataset.rewardField] = input.value;
    scheduleSave();
  }));
  document.querySelectorAll("[data-add-inventory-item]").forEach((button) => button.addEventListener("click", () => {
    if (!canEditField("inventory")) return;
    runtime.sheet.inventory.push({ name: "", quantity: "1", weight: "0", description: "" });
    runtime.sheetSection = "inventory";
    scheduleSave();
    render();
  }));
  document.querySelectorAll("[data-remove-inventory]").forEach((button) => button.addEventListener("click", () => {
    if (!canEditField("inventory")) return;
    runtime.sheet.inventory.splice(Number(button.dataset.removeInventory), 1);
    scheduleSave();
    render();
  }));
  document.querySelectorAll("[data-ability-field]").forEach((input) => {
    const eventName = input.tagName === "SELECT" || input.type === "checkbox" ? "change" : "input";
    input.addEventListener(eventName, () => {
      if (!canEditField("abilities")) { render(); return; }
      const ability = runtime.sheet.abilities[Number(input.dataset.abilityIndex)];
      if (!ability) return;
      ability[input.dataset.abilityField] = input.type === "checkbox" ? input.checked : input.value;
      if (ability.resource === "HAB" && ability.costsHab === false) {
        ability.resourceCost = "0";
        const costInput = document.querySelector(`[data-ability-field="resourceCost"][data-ability-index="${input.dataset.abilityIndex}"]`);
        if (costInput) costInput.value = "0";
      }
      scheduleSave();
    });
  });
  document.querySelectorAll("[data-action-cost]").forEach((input) => {
    const eventName = input.tagName === "SELECT" ? "change" : "input";
    input.addEventListener(eventName, () => {
      if (!canEditField("combat")) { render(); return; }
      const actionCost = runtime.sheet.actionCosts[input.dataset.actionCost];
      if (!actionCost) return;
      actionCost[input.dataset.costField] = input.value;
      scheduleSave();
    });
  });
  document.querySelector("#add-weapon")?.addEventListener("click", () => {
    if (!canEditField("equipment") || runtime.sheet.weapons.length >= 2) return;
    runtime.sheet.weapons.push({ name: "", damage: "1D6", rarity: "", description: "" });
    runtime.sheetSection = "weapons";
    scheduleSave();
    render();
  });
  document.querySelector("#add-weapon-from-template")?.addEventListener("click", () => {
    if (!canEditField("equipment") || runtime.sheet.weapons.length >= 2) return;
    const templateWeapon = getScenarioTemplate().weaponTemplates[Number(document.querySelector("#weapon-template-select")?.value) || 0];
    if (!templateWeapon) return;
    runtime.sheet.weapons.push({ name: "", damage: "1D6", rarity: "", description: "", ...templateWeapon });
    runtime.sheetSection = "weapons"; scheduleSave(); render();
  });
  document.querySelectorAll("[data-remove-weapon]").forEach((button) => button.addEventListener("click", () => {
    if (!canEditField("equipment")) return;
    runtime.sheet.weapons.splice(Number(button.dataset.removeWeapon), 1);
    scheduleSave();
    render();
  }));
  document.querySelector("#add-enemy-attack")?.addEventListener("click", () => {
    if (!canEditField("equipment")) return;
    runtime.sheet.enemyAttacks.push({ name: "", damage: "1D6", sanLoss: "0", description: "" });
    runtime.sheetSection = "enemy-attacks";
    scheduleSave();
    render();
  });
  document.querySelectorAll("[data-remove-enemy-attack]").forEach((button) => button.addEventListener("click", () => {
    if (!canEditField("equipment")) return;
    runtime.sheet.enemyAttacks.splice(Number(button.dataset.removeEnemyAttack), 1);
    scheduleSave();
    render();
  }));
  document.querySelector("#add-spell")?.addEventListener("click", () => {
    if (!canEditField("spells")) return;
    const category = SPELL_CATEGORIES.find((candidate) => !runtime.sheet.spells.some((spell) => spell.category === candidate));
    if (!category || runtime.sheet.spells.length >= SPELL_CATEGORIES.length) return;
    runtime.sheet.spells.push({ name: "", category, level: "1", mal: "0", ene: "0", san: "0", attribute: "COG", targetDice: "1", description: "", range: "", object: "", damage: "", effectType: "none", effectAmount: "" });
    runtime.sheetSection = "spells";
    scheduleSave();
    render();
  });
  document.querySelectorAll("[data-remove-spell]").forEach((button) => button.addEventListener("click", () => {
    if (!canEditField("spells")) return;
    runtime.sheet.spells.splice(Number(button.dataset.removeSpell), 1);
    scheduleSave();
    render();
  }));
  document.querySelector("#add-ability")?.addEventListener("click", () => {
    if (!canEditField("abilities")) return;
    runtime.sheet.abilities.push({ name: "", type: "Ativa", hab: "", test: "", attribute: "VIG", targetDice: "1", resource: "EXE", resourceCost: "0", race: "", costsHab: true, effectType: "none", effectAmount: "", description: "", effect: "", owned: true });
    runtime.sheetSection = "abilities";
    scheduleSave();
    render();
  });
  document.querySelector("#import-situational-action")?.addEventListener("click", () => {
    if (!canEditField("abilities")) return;
    const action = getScenarioTemplate().situationalActions[Number(document.querySelector("#situational-template-select")?.value)];
    if (!action?.name.trim() || !situationalActionMatchesRace(action, runtime.sheet.race)) return;
    runtime.sheet.abilities.push({ name: action.name, type: "Ativa", hab: "", test: "", attribute: "VIG", targetDice: "1", resource: action.resource || "HAB", resourceCost: action.resource === "HAB" && action.costsHab === false ? "0" : action.resourceCost || "0", race: action.race || "", costsHab: action.costsHab !== false, effectType: "none", effectAmount: "", description: action.description || "", effect: "", owned: true });
    runtime.sheetSection = "abilities";
    scheduleSave();
    render();
  });
  document.querySelectorAll("[data-remove-ability]").forEach((button) => button.addEventListener("click", () => {
    if (!canEditField("abilities")) return;
    runtime.sheet.abilities.splice(Number(button.dataset.removeAbility), 1);
    scheduleSave();
    render();
  }));

  document.querySelectorAll("[data-condition]").forEach((input) => input.addEventListener("change", () => {
    if (!canEditField("conditions")) { render(); return; }
    const condition = input.dataset.condition;
    runtime.sheet.conditions = input.checked
      ? [...new Set([...runtime.sheet.conditions, condition])]
      : runtime.sheet.conditions.filter((entry) => entry !== condition);
    if (input.checked) applyConditionPenalty(runtime.sheet, condition);
    else removeConditionPenalty(runtime.sheet, condition);
    const startedSurvival = condition !== "Morto(a)" && input.checked && startSurvivalIfAtZero(runtime.sheet);
    if (startedSurvival) runtime.notice = `${runtime.sheet.name || "Personagem"} chegou a 0 VIT e iniciou as tentativas de Sobrevida.`;
    if (condition === "Morto(a)") {
      runtime.sheet.survival = { attempts: 0, failures: 0, finished: false };
      if (input.checked) runtime.sheet.resources.VIT = "0";
    }
    document.querySelectorAll('[data-field^="resources."]').forEach((resourceInput) => {
      const key = resourceInput.dataset.field.split(".")[1];
      resourceInput.value = runtime.sheet.resources[key] ?? "";
    });
    render();
    scheduleSave();
  }));
  document.querySelectorAll("[data-grade-bonus]").forEach((select) => select.addEventListener("change", () => {
    if (!canManageOwnedRule()) { render(); return; }
    runtime.sheet.combat[`${select.dataset.gradeBonus}Bonuses`][select.dataset.grade] = select.value;
    scheduleSave();
  }));
  document.querySelector("#roll-survival")?.addEventListener("click", rollSurvivalAttempt);

  document.querySelectorAll("[data-visible]").forEach((input) => input.addEventListener("change", () => {
    if (!canEditField("cardVisibility")) { render(); return; }
    const key = input.dataset.visible;
    runtime.sheet.visible = input.checked
      ? [...new Set([...runtime.sheet.visible, key])]
      : runtime.sheet.visible.filter((entry) => entry !== key);
    scheduleSave();
  }));

  document.querySelector("#ms-count")?.addEventListener("change", (event) => {
    const count = Math.max(1, Math.min(3, Number(event.target.value) || 1));
    document.querySelectorAll("[data-ms-row]").forEach((row) => { row.hidden = Number(row.dataset.msRow) >= count; });
  });
  document.querySelectorAll("[data-ms-value]").forEach((input) => input.addEventListener("input", () => { delete runtime.msDraftSources[input.dataset.msValue]; }));
  document.querySelectorAll("[data-roll-ms]").forEach((button) => button.addEventListener("click", () => {
    if (runtime.inOwlbear && runtime.role !== "GM") return;
    const index = Number(button.dataset.rollMs);
    const count = Number(document.querySelector(`[data-ms-dice="${index}"]`)?.value) || 1;
    const dice = rollDice(count);
    const input = document.querySelector(`[data-ms-value="${index}"]`);
    if (input) input.value = String(dice.total);
    runtime.msDraftSources[index] = { dice: dice.dice, formula: `${count}D6 (${dice.dice.join(" + ")})` };
    void publishRollToast({ rollType: "ms", isTargetRoll: true, action: `Sorteio para MS ${index + 1}`, characterName: "Mesa", playerName: runtime.playerName, dice: dice.dice, total: dice.total, formula: `MS ${index + 1}: ${count}D6 (${dice.dice.join(" + ")}) = ${dice.total}` });
  }));
  document.querySelector("#save-ms-values")?.addEventListener("click", async () => {
    if (runtime.inOwlbear && runtime.role !== "GM") return;
    const count = Math.max(1, Math.min(3, Number(document.querySelector("#ms-count")?.value) || 1));
    const values = [];
    for (let index = 0; index < count; index += 1) {
      const inputValue = document.querySelector(`[data-ms-value="${index}"]`)?.value?.trim() || "";
      const value = Number(inputValue);
      if (!inputValue || !Number.isFinite(value)) {
        showInlineNotice(`Informe ou role o valor da MS ${index + 1} antes de publicar.`);
        return;
      }
      const source = runtime.msDraftSources[index];
      values.push({ label: `MS ${index + 1}`, value, formula: source?.formula || "Valor informado pelo Mestre", dice: source?.dice || [] });
    }
    const state = await readCombatState();
    state.msCount = count;
    state.msValues = values;
    runtime.targetMsIndex = 0;
    runtime.target = String(values[0]?.value ?? "");
    values.forEach((entry) => combatLog(state, `${runtime.playerName} definiu ${entry.label} = ${entry.value} (${entry.formula}).`));
    runtime.notice = `A mesa recebeu ${count} Margem(ns) de Sucesso. Os jogadores já podem rolar na aba Rolagem Animadversio.`;
    await writeCombatState(state);
    for (const entry of values) {
      await publishRollToast({ rollType: "ms", isTargetRoll: true, action: `${entry.label} publicada`, characterName: "Mesa", playerName: runtime.playerName, dice: entry.dice, total: Number(entry.value), formula: `${entry.label}: ${entry.formula} = ${entry.value}` });
    }
  });
  document.querySelector("#clear-ms-values")?.addEventListener("click", async () => {
    if (runtime.inOwlbear && runtime.role !== "GM") return;
    const state = await readCombatState();
    state.msValues = [];
    runtime.msDraftSources = {};
    runtime.target = "";
    combatLog(state, `${runtime.playerName} removeu as Margens de Sucesso ativas.`);
    runtime.notice = "As rolagens dos jogadores estão bloqueadas até o Mestre publicar outra MS.";
    await writeCombatState(state);
  });
  document.querySelector("#target-ms")?.addEventListener("change", (event) => {
    runtime.targetMsIndex = Number(event.target.value) || 0;
    const selected = getPublishedMs()[runtime.targetMsIndex];
    runtime.target = selected ? String(selected.value) : "";
  });
  document.querySelector("#save-custom-roll")?.addEventListener("click", async () => {
    if (runtime.inOwlbear && runtime.role !== "GM") return;
    const config = {
      name: document.querySelector("#custom-roll-name")?.value.trim() || "Rolamento Personalizado",
      dice: Math.max(1, Math.min(6, Number(document.querySelector("#custom-roll-dice")?.value) || 2)),
      attribute: ATTRIBUTES.some(([key]) => key === document.querySelector("#custom-roll-attribute")?.value) ? document.querySelector("#custom-roll-attribute").value : "VIG",
      modifier: Number(document.querySelector("#custom-roll-mod")?.value) || 0,
    };
    const state = await readCombatState();
    state.customRollConfig = config;
    combatLog(state, `${runtime.playerName} configurou ${config.name}: ${config.dice}D6 + ${config.attribute} + MOD ${config.modifier}.`);
    runtime.notice = "Rolamento Personalizado salvo e compartilhado com a mesa.";
    await writeCombatState(state);
  });
  document.querySelector("#perform-custom-roll")?.addEventListener("click", performCustomRoll);
  document.querySelectorAll("[data-player-edit]").forEach((input) => input.addEventListener("change", async () => {
    if (runtime.role !== "GM") return;
    const key = input.dataset.playerEdit;
    runtime.settings.playerEditableFields = input.checked
      ? [...new Set([...runtime.settings.playerEditableFields, key])]
      : runtime.settings.playerEditableFields.filter((entry) => entry !== key);
    await saveSettings();
    runtime.notice = "Permissões de edição atualizadas para esta sala.";
    render();
  }));
  document.querySelectorAll("[data-font-step]").forEach((button) => button.addEventListener("click", () => {
    runtime.fontScale = Math.max(0.8, Math.min(1.5, Math.round((runtime.fontScale + Number(button.dataset.fontStep) * 0.1) * 10) / 10));
    applyFontScale();
    saveUiPreferences();
  }));
  document.querySelectorAll("[data-window-size]").forEach((button) => button.addEventListener("click", () => {
    void resizeExtensionWindow(button.dataset.windowSize);
  }));
  document.querySelector("#owner-select")?.addEventListener("change", async (event) => {
    if (runtime.role !== "GM" || !runtime.selectedItemId) return;
    const ownerId = event.target.value;
    const owner = runtime.players.find((person) => person.id === ownerId)
      || (ownerId === runtime.playerId ? { name: runtime.playerName } : null);
    await saveSheetForItem(runtime.selectedItemId, runtime.sheet, {
      ownerPlayerId: ownerId,
      ownerName: ownerId ? owner?.name || `Jogador ${ownerId.slice(0, 6)}` : "",
    });
    runtime.notice = ownerId
      ? `Ficha vinculada a ${owner?.name || "um jogador"}. Os campos liberados pelo Mestre já podem ser editados por ele.`
      : "Vínculo do jogador removido. A ficha continua vinculada ao token.";
    render();
  });
  document.querySelector("#link-character")?.addEventListener("click", linkSelectedCharacter);
  document.querySelectorAll("[data-mod-toggle]").forEach((button) => button.addEventListener("click", () => {
    const key = button.dataset.modToggle;
    const editor = document.querySelector(`[data-mod-editor="${key}"]`);
    if (!editor) return;
    editor.hidden = !editor.hidden;
    button.setAttribute("aria-expanded", String(!editor.hidden));
    if (!editor.hidden) editor.querySelector("input")?.focus();
  }));
  document.querySelectorAll("[data-roll]").forEach((button) => button.addEventListener("click", () => performRoll(Number(button.dataset.roll))));
  document.querySelector("#clear-rolls")?.addEventListener("click", () => { runtime.rolls = []; render(); });
  document.querySelector("#clear-combat-log")?.addEventListener("click", async () => {
    if (runtime.role !== "GM") return;
    const state = await readCombatState();
    state.log = [];
    runtime.notice = "Registro do combate limpo. O Histórico foi mantido.";
    await writeCombatState(state);
  });
  document.querySelector("#keep-daily-history")?.addEventListener("change", async (event) => {
    if (runtime.role !== "GM") return;
    const state = await readCombatState();
    state.keepDailyHistory = event.target.checked;
    state.historyDay = historyDayKey(new Date(), state.historyTimeZone || DAILY_HISTORY_TIME_ZONE);
    if (state.keepDailyHistory) {
      const todayEntries = [];
      const olderEntries = [];
      for (const entry of state.history || []) {
        const day = entry.day || (entry.timestamp ? historyDayKey(new Date(entry.timestamp), state.historyTimeZone) : state.historyDay);
        if (day === state.historyDay) todayEntries.push({ ...entry, day });
        else olderEntries.push({ ...entry, day });
      }
      archiveHistoryEntries(state, olderEntries, state.historyDay);
      state.history = todayEntries;
    }
    if (!state.keepDailyHistory) state.history = (state.history || []).slice(0, HISTORY_DEFAULT_LIMIT);
    runtime.notice = state.keepDailyHistory
      ? "Todos os registros serão guardados até a virada do dia; depois ficarão arquivados para exportação."
      : "O histórico manterá os 100 registros mais recentes.";
    await writeCombatState(state);
  });
  document.querySelector("#export-history")?.addEventListener("click", async () => {
    const state = await readCombatState();
    const archivedEntries = (state.historyArchives || []).flatMap((archive) => archive.entries || []);
    const activeEntries = state.history || [];
    const legacyEntries = !archivedEntries.length && !activeEntries.length ? (state.log || []).map((message) => ({ time: "", message, day: state.historyDay })) : [];
    const entries = [...archivedEntries, ...activeEntries, ...legacyEntries];
    const byDay = new Map();
    for (const entry of entries) {
      const day = entry.day || (entry.timestamp ? historyDayKey(new Date(entry.timestamp), state.historyTimeZone) : state.historyDay || historyDayKey(new Date()));
      byDay.set(day, [...(byDay.get(day) || []), entry]);
    }
    const groups = [...byDay].sort(([dayA], [dayB]) => dayA.localeCompare(dayB)).map(([day, dayEntries]) => ({ day, entries: dayEntries }));
    const rows = groups.flatMap(({ day, entries }) => [`=== ${day} ===`, ...entries.slice().reverse().map((entry) => `${entry.time || ""}${entry.time ? " · " : ""}${entry.message || ""}`), ""]);
    const content = [`Histórico completo da mesa Animadversio`, `Exportado em ${new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "medium" }).format(new Date())}`, "", ...rows].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `historico-completo-animadversio-${historyDayKey(new Date())}.txt`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  document.querySelector("#clear-history-archives")?.addEventListener("click", async () => {
    if (runtime.role !== "GM" || !window.confirm("Apagar os registros arquivados? Exporte o histórico antes, se quiser guardar uma cópia.")) return;
    const state = await readCombatState();
    state.historyArchives = [];
    runtime.notice = "Arquivos antigos do Histórico apagados.";
    await writeCombatState(state);
  });
  document.querySelector("#start-combat")?.addEventListener("click", () => startCombatRound(false));
  document.querySelector("#next-turn")?.addEventListener("click", () => advanceCombat(false));
  document.querySelector("#combat-actor")?.addEventListener("change", (event) => { runtime.combatActorId = event.target.value; runtime.combatParticipantIds = [event.target.value]; runtime.combatWeaponIndex = "0"; runtime.combatActionType = "attack"; render(); });
  document.querySelector("#combat-target")?.addEventListener("change", (event) => { runtime.combatTargetId = event.target.value; });
  document.querySelector("#combat-weapon")?.addEventListener("change", (event) => { runtime.combatWeaponIndex = event.target.value; render(); });
  document.querySelector("#use-weapon-extra-sdl")?.addEventListener("change", (event) => { runtime.useWeaponExtraSDL = event.target.checked; });
  document.querySelector("#combat-action")?.addEventListener("change", (event) => { runtime.combatActionType = event.target.value; if (["union", "critical"].includes(event.target.value)) runtime.combatParticipantIds = [runtime.combatActorId]; render(); });
  document.querySelectorAll("[data-collective-participant]").forEach((input) => input.addEventListener("change", () => {
    const id = input.dataset.collectiveParticipant;
    runtime.combatParticipantIds = input.checked ? [...new Set([...runtime.combatParticipantIds, id])] : runtime.combatParticipantIds.filter((entry) => entry !== id);
  }));
  document.querySelector("#combat-ability")?.addEventListener("change", (event) => { runtime.combatAbilityIndex = event.target.value; });
  document.querySelector("#combat-spell")?.addEventListener("change", (event) => { runtime.combatSpellIndex = event.target.value; });
  document.querySelector("#resolve-action")?.addEventListener("click", resolveCombatAction);
  document.querySelector("#draw-token-link")?.addEventListener("click", async () => {
    if (runtime.role !== "GM" || !runtime.inOwlbear) return;
    const kind = document.querySelector("#token-link-kind")?.value === "help" ? "help" : "attack";
    try {
      await OBR.tool.setMetadata(COMBAT_LINK_TOOL_ID, { kind });
      await OBR.tool.activateMode(COMBAT_LINK_TOOL_ID, COMBAT_LINK_MODE_ID);
      runtime.notice = `Clique no token de origem e depois no de destino para marcar ${kind === "help" ? "ajuda" : "ataque"}.`;
      render();
    } catch (error) {
      console.warn("Não foi possível ativar a ligação entre tokens", error);
      runtime.notice = "Não foi possível ativar a ferramenta de ligação entre tokens.";
      render();
    }
  });
  document.querySelector("#clear-token-links")?.addEventListener("click", async () => {
    if (runtime.role !== "GM" || !runtime.inOwlbear) return;
    const links = runtime.items.filter((item) => item.metadata?.[COMBAT_LINK_KEY]);
    if (links.length) await OBR.scene.items.deleteItems(links.map((item) => item.id));
    runtime.notice = "As linhas de ataque e ajuda foram removidas.";
    render();
  });
  bindLocalViewControls();
  bindQuickSearch(runtime.sheet, activeRecord(), runtime.items.find((item) => item.id === runtime.selectedItemId), false);
  document.querySelector("#activate-token-inspector")?.addEventListener("click", async (event) => {
    if (!runtime.inOwlbear) return;
    const button = event.currentTarget;
    try {
      await OBR.tool.activateMode(HOVER_TOOL_ID, HOVER_MODE_ID);
      runtime.notice = "Examinar token está ativo. Mantenha o cursor sobre uma peça por 1 segundo.";
      button.textContent = "Passe sobre o token por 1 s";
    } catch (error) {
      console.warn("Não foi possível ativar Examinar token", error);
      runtime.notice = "Ative Examinar token pela barra de ferramentas da mesa e mantenha o cursor sobre uma peça.";
      button.textContent = "Examinar token";
    }
  });
}

function scheduleSave() {
  runtime.dirty = true;
  window.clearTimeout(runtime.dirtyTimer);
  runtime.dirtyTimer = window.setTimeout(async () => {
    await saveCurrentRecord();
    runtime.dirty = false;
    const preview = document.querySelector(".card-preview .character-card");
    if (preview) preview.innerHTML = cardMarkup(runtime.sheet, activeRecord(), runtime.items.find((item) => item.id === runtime.selectedItemId));
  }, 450);
}

async function flushPendingSave() {
  if (!runtime.dirty) return;
  window.clearTimeout(runtime.dirtyTimer);
  await saveCurrentRecord();
  runtime.dirty = false;
}

async function saveSettings() {
  if (!runtime.inOwlbear) { localStorage.setItem(`${SETTINGS_KEY}:local`, JSON.stringify(runtime.settings)); return; }
  if (runtime.role !== "GM") return;
  await OBR.scene.setMetadata({ [SETTINGS_KEY]: runtime.settings });
}

function applyFontScale() {
  document.documentElement.style.setProperty("--ui-scale", String(runtime.fontScale));
}

function saveUiPreferences() {
  localStorage.setItem(UI_PREF_KEY, JSON.stringify({ fontScale: runtime.fontScale, width: runtime.windowWidth, height: runtime.windowHeight }));
}

async function resizeExtensionWindow(mode) {
  if (mode === "maximize") {
    runtime.windowWidth = 1100;
    runtime.windowHeight = 1000;
  } else {
    const direction = mode === "larger" ? 1 : -1;
    runtime.windowWidth = Math.max(420, Math.min(1100, runtime.windowWidth + direction * 120));
    runtime.windowHeight = Math.max(480, Math.min(1000, runtime.windowHeight + direction * 120));
  }
  saveUiPreferences();
  if (!runtime.inOwlbear) return;
  try {
    if (runtime.popoverId) {
      await OBR.popover.setWidth(runtime.popoverId, runtime.windowWidth);
      await OBR.popover.setHeight(runtime.popoverId, runtime.windowHeight);
    } else {
      await OBR.action.setWidth(runtime.windowWidth);
      await OBR.action.setHeight(runtime.windowHeight);
    }
  } catch (error) {
    console.warn("Não foi possível redimensionar a janela da extensão", error);
  }
}

async function saveCurrentRecord() {
  if (!runtime.inOwlbear || !runtime.selectedItemId || (!runtime.record?.linked && !runtime.record?.ownerPlayerId)) {
    runtime.record = { ...storeScenarioSheet(runtime.record, normalizeSheet(runtime.sheet)), linked: Boolean(runtime.record?.linked) };
    localStorage.setItem(LOCAL_KEY, JSON.stringify(runtime.record));
    return;
  }
  const selected = runtime.items.find((item) => item.id === runtime.selectedItemId);
  if (!selected) return;
  const sheet = normalizeSheet(runtime.sheet);
  const record = storeScenarioSheet(selected.metadata?.[META_KEY] || runtime.record, sheet);
  await OBR.scene.items.updateItems([selected], (items) => {
    for (const item of items) {
      item.metadata = item.metadata || {};
      item.metadata[META_KEY] = record;
    }
  });
  runtime.record = record;
  await refreshItems();
  await ensureCharacterLabel(runtime.items.find((item) => item.id === selected.id), sheet);
}

async function saveSheetForItem(itemId, sourceSheet, recordPatch = {}) {
  const selected = runtime.items.find((item) => item.id === itemId);
  if (!selected || !runtime.inOwlbear) return;
  const sheet = normalizeSheet(sourceSheet);
  const record = storeScenarioSheet({ ...(selected.metadata?.[META_KEY] || {}), ...recordPatch, linked: true }, sheet);
  await OBR.scene.items.updateItems([selected], (items) => {
    for (const item of items) {
      item.metadata = item.metadata || {};
      item.metadata[META_KEY] = record;
    }
  });
  if (itemId === runtime.selectedItemId) runtime.record = record;
  await refreshItems();
  await ensureCharacterLabel(runtime.items.find((item) => item.id === itemId), sheet);
}

function tokenLabelFontSize(item) {
  const imageWidth = Number(item.image?.width) || 0;
  const imageDpi = Number(item.grid?.dpi) || 0;
  const scaleX = Math.abs(Number(item.scale?.x) || 1);
  const widthInCells = imageWidth > 0 && imageDpi > 0 ? (imageWidth / imageDpi) * scaleX : 3;
  return Math.max(18, Math.min(120, Math.round(widthInCells * 20)));
}

function applyCharacterLabel(item, sheet) {
  if (item.layer !== "CHARACTER" || item.type !== "IMAGE") return;
  item.metadata = item.metadata || {};
  const previousLabel = item.metadata[LABEL_KEY] || {};
  const currentFontSize = Number(item.text?.style?.fontSize) || 0;
  const originalFontSize = Number(previousLabel.text?.style?.fontSize) || 0;
  let mode = previousLabel.mode;
  let fontSize = Number(previousLabel.fontSize) || 0;

  if (!mode) {
    if (originalFontSize > 12) {
      mode = "manual";
      fontSize = originalFontSize;
    } else if (currentFontSize > 12) {
      mode = "manual";
      fontSize = currentFontSize;
    } else {
      mode = "auto";
    }
  } else if (mode === "auto" && previousLabel.appliedFontSize && currentFontSize > 0 && currentFontSize !== Number(previousLabel.appliedFontSize)) {
    mode = "manual";
    fontSize = currentFontSize;
  } else if (mode === "manual" && previousLabel.appliedFontSize && currentFontSize > 0 && currentFontSize !== Number(previousLabel.appliedFontSize)) {
    fontSize = currentFontSize;
  }
  if (mode === "auto") fontSize = tokenLabelFontSize(item);
  fontSize = Math.max(18, Math.min(120, Math.round(fontSize || tokenLabelFontSize(item))));

  item.metadata[LABEL_KEY] = {
    ...previousLabel,
    text: Object.hasOwn(previousLabel, "text") ? previousLabel.text : item.text || null,
    textItemType: previousLabel.textItemType || item.textItemType || null,
    mode,
    fontSize,
    appliedFontSize: fontSize,
    scaleX: Number(item.scale?.x) || 1,
  };
  const label = characterLabelText(sheet, item.name);
  const labelImage = buildImage(item.image, item.grid)
    .plainText(label)
    .textItemType("LABEL")
    .textWidth("AUTO")
    .textHeight("AUTO")
    .textFillColor("#fff4df")
    .textFillOpacity(1)
    .textStrokeColor("#171515")
    .textStrokeOpacity(1)
    .textStrokeWidth(3)
    .textAlign("CENTER")
    .textAlignVertical("MIDDLE")
    .fontFamily("Arial")
    .fontSize(fontSize)
    .fontWeight(700)
    .textPadding(4)
    .build();
  item.text = labelImage.text;
  item.textItemType = labelImage.textItemType;
}

function scheduleConditionIconSync(sceneItems, publicBase) {
  if (runtime.role !== "GM" || !runtime.inOwlbear) return;
  runtime.conditionIconPendingItems = sceneItems;
  if (runtime.conditionIconSyncTimer) window.clearTimeout(runtime.conditionIconSyncTimer);
  runtime.conditionIconSyncTimer = window.setTimeout(() => {
    runtime.conditionIconSyncTimer = 0;
    const latestItems = runtime.conditionIconPendingItems;
    runtime.conditionIconPendingItems = null;
    if (latestItems) void syncConditionIcons(latestItems, publicBase);
  }, 120);
}

function conditionIconPosition(character, index, total, iconScale, iconGap) {
  const characterHeight = (Number(character.image?.height) || 1) / (Number(character.grid?.dpi) || 1) * Math.abs(Number(character.scale?.y) || 1);
  const fontSize = Number(character.text?.style?.fontSize) || tokenLabelFontSize(character);
  const labelHeight = Math.max(0.18, fontSize / (Number(character.grid?.dpi) || 70) * Math.abs(Number(character.scale?.y) || 1) * 1.8);
  const columns = Math.min(4, Math.max(1, total));
  const column = index % columns;
  const row = Math.floor(index / columns);
  const itemsInRow = Math.min(columns, total - row * columns);
  const topX = Number(character.position?.x || 0) - ((itemsInRow - 1) * (iconScale + iconGap)) / 2;
  const topY = Number(character.position?.y || 0) + characterHeight / 2 + labelHeight + iconGap + iconScale / 2;
  return {
    x: topX + column * (iconScale + iconGap),
    y: topY + row * (iconScale + iconGap),
  };
}

async function syncConditionIcons(sceneItems, publicBase) {
  if (runtime.role !== "GM" || !runtime.inOwlbear) return;
  if (!runtime.settings.activeScenarioId) return;
  if (runtime.conditionIconSyncBusy) {
    runtime.conditionIconSyncRequested = true;
    return;
  }
  runtime.conditionIconSyncBusy = true;
  try {
    const characters = sceneItems.filter((item) => item.layer === "CHARACTER" && item.type === "IMAGE" && getScenarioSheet(item.metadata?.[META_KEY]));
    const active = new Map();
    for (const character of characters) {
      const sheet = normalizeSheet(getScenarioSheet(character.metadata[META_KEY]));
      for (const condition of sheet.conditions) {
        if (CONDITION_ICON_FILES[condition]) active.set(`${character.id}:${condition}`, { character, condition });
      }
    }
    const existing = sceneItems.filter((item) => item.metadata?.[CONDITION_ICON_KEY]);
    const existingByKey = new Map();
    const remove = [];
    for (const item of existing) {
      const marker = item.metadata[CONDITION_ICON_KEY];
      const key = `${marker.tokenId}:${marker.condition}`;
      const activeEntry = active.get(key);
      const expectedUrl = activeEntry ? new URL(`conditions/${encodeURIComponent(CONDITION_ICON_FILES[activeEntry.condition])}`, publicBase) : null;
      expectedUrl?.searchParams.set("v", APP_VERSION);
      const current = marker.layoutVersion === 4 && item.layer === "CHARACTER" && expectedUrl && item.image?.url === expectedUrl.href && !existingByKey.has(key);
      if (current) existingByKey.set(key, item);
      else remove.push(item);
    }
    if (remove.length) await OBR.scene.items.deleteItems(remove.map((item) => item.id));
    const additions = [];
    const positionUpdates = [];
    for (const [key, { character, condition }] of active) {
      const iconScale = 0.32;
      const iconGap = 0.06;
      const tokenConditionKeys = [...active.keys()].filter((entry) => entry.startsWith(`${character.id}:`));
      const conditionIndex = tokenConditionKeys.indexOf(key);
      const position = conditionIconPosition(character, conditionIndex, tokenConditionKeys.length, iconScale, iconGap);
      const currentBadge = existingByKey.get(key);
      if (currentBadge) {
        if (Math.abs((Number(currentBadge.position?.x) || 0) - position.x) > 0.01 || Math.abs((Number(currentBadge.position?.y) || 0) - position.y) > 0.01) {
          positionUpdates.push({ item: currentBadge, position });
        }
        continue;
      }
      const file = CONDITION_ICON_FILES[condition];
      const imageUrl = new URL(`conditions/${encodeURIComponent(file)}`, publicBase);
      imageUrl.searchParams.set("v", APP_VERSION);
      const iconWidth = 64;
      const badge = buildImage({ url: imageUrl.href, width: iconWidth, height: iconWidth }, { dpi: iconWidth, offset: { x: iconWidth / 2, y: iconWidth / 2 } })
        .id(globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`)
        .position(position)
        .scale({ x: iconScale, y: iconScale })
        .layer("CHARACTER")
        .disableHit(true)
        .build();
      badge.metadata = { ...(badge.metadata || {}), [CONDITION_ICON_KEY]: { tokenId: character.id, condition, layoutVersion: 4 } };
      additions.push(badge);
    }
    if (positionUpdates.length) {
      const positionById = new Map(positionUpdates.map(({ item, position }) => [item.id, position]));
      await OBR.scene.items.updateItems(positionUpdates.map(({ item }) => item), (items) => {
        for (const item of items) item.position = positionById.get(item.id);
      });
    }
    if (additions.length) await OBR.scene.items.addItems(additions);
  } catch (error) {
    console.warn("Não foi possível atualizar os ícones de condição nos tokens", error);
  } finally {
    runtime.conditionIconSyncBusy = false;
    if (runtime.conditionIconSyncRequested) {
      runtime.conditionIconSyncRequested = false;
      void OBR.scene.items.getItems().then((items) => syncConditionIcons(items, publicBase)).catch((error) => console.warn("Não foi possível sincronizar os ícones de condição", error));
    }
  }
}

function characterLabelText(sheet, fallbackName = "") {
  const name = sheet.name || fallbackName || "Personagem";
  const vit = sheet.resources?.VIT;
  const san = sheet.actorType === "enemy" ? null : sheet.resources?.SAN;
  return [
    name,
    `VIT ${vit === "" || vit === undefined ? "—" : vit}`,
    ...(sheet.actorType === "enemy" ? [] : [`SAN ${san === "" || san === undefined ? "—" : san}`]),
  ].join(" · ");
}

async function ensureCharacterLabel(item, sheet) {
  const expectedLabel = characterLabelText(sheet, item?.name);
  const labelSettings = item?.metadata?.[LABEL_KEY] || {};
  const currentFontSize = Number(item?.text?.style?.fontSize) || 0;
  const labelTextMatches = item?.text?.plainText === expectedLabel && item.textItemType === "LABEL";
  const needsAutoResize = labelSettings.mode !== "manual"
    && Math.abs((Number(item?.scale?.x) || 1) - (Number(labelSettings.scaleX) || 1)) > 0.001;
  const needsFontRepair = currentFontSize > 0 && currentFontSize < 18;
  if (item?.type !== "IMAGE" || (labelTextMatches && !needsAutoResize && !needsFontRepair)) return;
  try {
    await OBR.scene.items.updateItems([item], (items) => {
      for (const character of items) applyCharacterLabel(character, sheet);
    });
    await refreshItems();
  } catch (error) {
    console.warn("A ficha foi salva, mas o Owlbear recusou a legenda VIT/SAN do token.", error);
    runtime.notice = "Ficha carregada. Não foi possível atualizar a legenda VIT/SAN do token; os demais dados foram preservados.";
  }
}

async function refreshItems() {
  if (!runtime.inOwlbear) return;
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const items = await OBR.scene.items.getItems();
      if (!Array.isArray(items)) throw new Error("O Owlbear ainda não disponibilizou os itens da cena.");
      runtime.items = items;
      return;
    } catch (error) {
      lastError = error;
      if (attempt < 2) await new Promise((resolve) => window.setTimeout(resolve, 250 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function waitForSceneReady() {
  const timeoutAt = Date.now() + 12000;
  while (Date.now() < timeoutAt) {
    if (await OBR.scene.isReady()) return;
    await new Promise((resolve) => window.setTimeout(resolve, 200));
  }
  throw new Error("A cena do Owlbear não ficou pronta a tempo. Tente abrir a extensão novamente.");
}

async function linkSelectedCharacter() {
  if (!runtime.inOwlbear) {
    runtime.notice = "O vínculo com personagem só fica disponível dentro de uma sala do Owlbear Rodeo.";
    render();
    return;
  }
  const selection = await OBR.player.getSelection();
  if (!selection?.length) {
    runtime.notice = "Selecione um personagem na cena antes de vincular a ficha.";
    render();
    return;
  }
  const item = runtime.items.find((candidate) => candidate.id === selection[0]);
  if (!item || item.layer !== "CHARACTER") {
    runtime.notice = "A seleção atual não é um personagem. Clique no token e tente novamente.";
    render();
    return;
  }
  if (!runtime.sheet.actorType) {
    runtime.notice = "Escolha Personagem, NPC ou Inimigo antes de criar ou vincular a ficha.";
    render();
    return;
  }
  if (runtime.role === "GM" && !getScenarioSheet(item.metadata?.[META_KEY])) {
    const sheet = normalizeSheet({ ...runtime.sheet, name: runtime.sheet.name || item.name || "" });
    const previousRecord = item.metadata?.[META_KEY] || {};
    const record = storeScenarioSheet({ ...previousRecord, linked: true, ownerPlayerId: previousRecord.ownerPlayerId || "", ownerName: previousRecord.ownerName || "" }, sheet);
    record.linked = true;
    await OBR.scene.items.updateItems([item], (items) => {
      for (const character of items) {
        character.metadata = character.metadata || {};
        character.metadata[META_KEY] = record;
      }
    });
    runtime.selectedItemId = item.id;
    runtime.record = record;
    runtime.sheet = sheet;
    await refreshItems();
    await ensureCharacterLabel(runtime.items.find((candidate) => candidate.id === item.id), sheet);
    runtime.notice = `${sheetTitle(sheet.actorType)} criada e vinculada a “${item.name || "personagem"}”.`;
    render();
    return;
  }
  await activateCharacter(item, true);
}

async function activateCharacter(item, forceLink = false) {
  if (!item || item.layer !== "CHARACTER") return;
  const previousItemName = runtime.items.find((candidate) => candidate.id === runtime.selectedItemId)?.name || "";
  const draftSheet = !runtime.record?.linked ? structuredClone(runtime.sheet) : null;
  await flushPendingSave();
  runtime.selectedItemId = item.id;
  const existing = item.metadata?.[META_KEY];
  const existingScenarioSheet = getScenarioSheet(existing);
  if (existing?.ownerPlayerId && existing.ownerPlayerId !== runtime.playerId && runtime.role !== "GM") {
    runtime.record = existingScenarioSheet ? recordForScenario(existing) : { ...existing, sheet: blankSheet(item.name), hasScenarioSheet: false };
    runtime.sheet = normalizeSheet(existingScenarioSheet || blankSheet(item.name));
    runtime.notice = existingScenarioSheet ? "Ficha de outro jogador aberta em modo de leitura." : "Este token ainda não tem uma ficha neste cenário. O Mestre pode criá-la sem alterar as fichas dos outros cenários.";
    render();
    return;
  }
  if (existingScenarioSheet) {
    runtime.record = recordForScenario(existing);
    runtime.sheet = normalizeSheet(existingScenarioSheet);
    runtime.notice = "";
    if (runtime.role !== "GM" && !existing.ownerPlayerId && forceLink) {
      runtime.record.ownerPlayerId = runtime.playerId;
      runtime.record.ownerName = runtime.playerName;
      await OBR.scene.items.updateItems([item], (items) => {
        for (const character of items) character.metadata[META_KEY] = runtime.record;
      });
      await refreshItems();
    }
    if (runtime.role === "GM" || runtime.record?.ownerPlayerId === runtime.playerId) {
      await ensureCharacterLabel(item, runtime.sheet);
    }
  } else {
    runtime.record = existing ? { ...existing, sheet: blankSheet(item.name || ""), hasScenarioSheet: false } : null;
    runtime.sheet = normalizeSheet(existing ? blankSheet(item.name || "") : draftSheet || blankSheet(item.name || ""));
    if (!runtime.sheet.name || runtime.sheet.name === previousItemName) runtime.sheet.name = item.name || runtime.sheet.name;
    runtime.sheetSection = "data";
    runtime.notice = existing?.sheet
      ? `Este token tem uma ficha em outro cenário. Uma ficha de ${getScenario()?.name || "este cenário"} será salva separadamente.`
      : runtime.role === "GM"
      ? "Escolha o tipo de ficha no início e use Criar/vincular ficha para associá-la a este token."
      : "Este personagem ainda não tem ficha. O Mestre pode selecioná-lo para criar e vincular uma ficha.";
  }
  render();
}

async function handlePlayerSelection(player) {
  if (runtime.cardMode || runtime.tokenInfoMode) return;
  const ids = Array.isArray(player?.selection) ? player.selection : await OBR.player.getSelection();
  const selectedId = ids?.[0];
  if (!selectedId || selectedId === runtime.selectedItemId) return;
  let item = runtime.items.find((candidate) => candidate.id === selectedId && candidate.layer === "CHARACTER");
  if (!item) {
    await refreshItems();
    item = runtime.items.find((candidate) => candidate.id === selectedId && candidate.layer === "CHARACTER");
  }
  if (item) await activateCharacter(item);
}

function randomD6() {
  if (globalThis.crypto?.getRandomValues) {
    const value = new Uint32Array(1);
    globalThis.crypto.getRandomValues(value);
    return (value[0] % 6) + 1;
  }
  return Math.floor(Math.random() * 6) + 1;
}

function rollDice(count, sides = 6) {
  const dice = Array.from({ length: Math.max(0, Math.min(50, Number(count) || 0)) }, () => sides === 6 ? randomD6() : Math.floor(Math.random() * sides) + 1);
  return { dice, total: dice.reduce((sum, die) => sum + die, 0) };
}

function rollDamageExpression(expression, context = {}) {
  const normalized = String(expression || "1D6").replace(/\s+/g, "").toUpperCase();
  const parts = normalized.match(/[+-]?[^+-]+/g) || [];
  let total = 0;
  const detail = [];
  const rolledDice = [];
  for (const part of parts) {
    const sign = part.startsWith("-") ? -1 : 1;
    const term = part.replace(/^[+-]/, "");
    const dice = term.match(/^(\d*)D(\d+)$/);
    if (dice) {
      const count = Number(dice[1] || 1);
      const rolled = rollDice(count, Number(dice[2]));
      total += sign * rolled.total;
      rolledDice.push(...rolled.dice);
      detail.push(`${sign < 0 ? "-" : ""}${count}D${dice[2]} (${rolled.dice.join("+")})`);
    } else if (/^\d+(\.\d+)?$/.test(term)) {
      total += sign * Number(term);
      detail.push(`${sign < 0 ? "-" : "+"}${term}`);
    } else {
      throw new Error(`Dano inválido: “${expression}”. Use, por exemplo, 1D6+9.`);
    }
  }
  const result = { total, detail: detail.join(" "), dice: rolledDice };
  const rollContext = { ...(runtime.activeRollContext || {}), ...context };
  void publishRollToast({
    rollType: "damage",
    action: rollContext.action || "Rolagem de dano",
    playerName: rollContext.playerName || runtime.playerName,
    characterName: rollContext.characterName || runtime.sheet.name || "Mesa",
    targetLabel: rollContext.targetName ? `Alvo: ${rollContext.targetName}` : "Dano",
    total,
    detail: `${normalized} → ${detail.join(" ")}`,
  });
  return result;
}

async function readCombatState() {
  if (!runtime.inOwlbear) return runtime.combatState;
  const metadata = await OBR.scene.getMetadata();
  runtime.combatState = normalizeCombatState({ round: 0, currentIndex: 0, order: [], log: [], history: [], historyArchives: [], keepDailyHistory: false, msValues: [], msCount: 1, customRollConfig: null, ...readScenarioCombatState(metadata?.[COMBAT_KEY]) });
  if (runtime.combatState.historyRolloverPending) {
    delete runtime.combatState.historyRolloverPending;
    await persistCombatState(runtime.combatState);
  }
  return runtime.combatState;
}

async function persistCombatState(state) {
  if (!runtime.inOwlbear || !runtime.settings.activeScenarioId) return;
  const metadata = await OBR.scene.getMetadata();
  const stored = storeScenarioCombatState(metadata?.[COMBAT_KEY], state);
  await OBR.scene.setMetadata({ [COMBAT_KEY]: stored });
}

function normalizeCombatState(state) {
  const normalized = {
    ...state,
    history: Array.isArray(state.history) ? state.history : [],
    historyArchives: Array.isArray(state.historyArchives) ? state.historyArchives.filter((archive) => archive && Array.isArray(archive.entries)) : [],
    keepDailyHistory: Boolean(state.keepDailyHistory),
    collectiveActionUsed: Boolean(state.collectiveActionUsed),
    historyTimeZone: state.historyTimeZone || DAILY_HISTORY_TIME_ZONE,
  };
  const today = historyDayKey(new Date(), normalized.historyTimeZone);
  const firstHistoryDate = normalized.history[0]?.timestamp ? historyDayKey(new Date(normalized.history[0].timestamp), normalized.historyTimeZone) : today;
  normalized.historyDay ||= normalized.history[0]?.day || firstHistoryDate;
  if (normalized.historyDay !== today) {
    if (normalized.keepDailyHistory && normalized.history.length) {
      archiveHistoryEntries(normalized, normalized.history, normalized.historyDay);
      normalized.history = [];
    }
    normalized.keepDailyHistory = false;
    normalized.historyDay = today;
    normalized.historyRolloverPending = true;
  }
  const limit = normalized.keepDailyHistory ? Number.MAX_SAFE_INTEGER : HISTORY_DEFAULT_LIMIT;
  normalized.history = normalized.history.slice(0, limit);
  return normalized;
}

function historyDayKey(date, timeZone = DAILY_HISTORY_TIME_ZONE) {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    return `${values.year}-${values.month}-${values.day}`;
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

function archiveHistoryEntries(state, entries, fallbackDay) {
  const grouped = new Map();
  for (const entry of entries || []) {
    const day = entry.day || (entry.timestamp ? historyDayKey(new Date(entry.timestamp), state.historyTimeZone || DAILY_HISTORY_TIME_ZONE) : fallbackDay);
    grouped.set(day, [...(grouped.get(day) || []), { ...entry, day }]);
  }
  state.historyArchives = Array.isArray(state.historyArchives) ? state.historyArchives : [];
  for (const [day, dayEntries] of grouped) {
    const existing = state.historyArchives.find((archive) => archive.day === day);
    if (existing) existing.entries = [...dayEntries, ...existing.entries];
    else state.historyArchives.unshift({ day, entries: dayEntries });
  }
  state.historyArchives.sort((a, b) => b.day.localeCompare(a.day));
}

async function writeCombatState(state) {
  runtime.combatState = state;
  if (runtime.inOwlbear) await persistCombatState(state);
  render();
}

function combatLog(state, message) {
  const time = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "medium" }).format(new Date());
  const timestamp = new Date().toISOString();
  const day = historyDayKey(new Date(timestamp), state.historyTimeZone || DAILY_HISTORY_TIME_ZONE);
  if (state.historyDay && state.historyDay !== day) {
    if (state.keepDailyHistory && state.history?.length) {
      archiveHistoryEntries(state, state.history, state.historyDay);
      state.history = [];
    }
    state.keepDailyHistory = false;
  }
  state.historyDay = day;
  const entry = { id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`, time, timestamp, day, message };
  const limit = state.keepDailyHistory ? Number.MAX_SAFE_INTEGER : HISTORY_DEFAULT_LIMIT;
  state.history = [entry, ...(state.history || [])].slice(0, limit);
  const recentLog = (state.log || []).length >= COMBAT_LOG_LIMIT ? [] : (state.log || []);
  state.log = [`${time} · ${message}`, ...recentLog];
}

function initiativeBonus(sheet) {
  return Number(sheet.actorType === "enemy" ? Number(sheet.combat.nd) * 3 : sheet.combat.hdc) || 0;
}

async function startCombatRound(automatic = false) {
  if ((!automatic && runtime.role !== "GM") || !runtime.inOwlbear) return;
  await flushPendingSave();
  const combatants = getCombatants();
  if (!combatants.length) {
    runtime.notice = "Vincule os personagens e preencha a Habilidade de Combate (HDC) ou o Nível de Dificuldade (ND) antes de rolar a iniciativa.";
    render();
    return;
  }
  const missingInitiative = combatants.filter(({ sheet }) => {
    const value = sheet.actorType === "enemy" ? sheet.combat.nd : sheet.combat.hdc;
    return value === "" || value === null || value === undefined || !Number.isFinite(Number(value));
  });
  if (missingInitiative.length) {
    runtime.notice = `Preencha ${missingInitiative.map(({ sheet, item }) => `${sheet.actorType === "enemy" ? "Nível de Dificuldade (ND)" : "Habilidade de Combate (HDC)"} de ${sheet.name || item.name}`).join(", ")} antes de rolar a iniciativa.`;
    render();
    return;
  }
  const state = await readCombatState();
  let order = combatants.map(({ item, sheet }) => {
    const die = randomD6();
    const bonus = initiativeBonus(sheet);
    return { itemId: item.id, die, bonus, total: die + bonus, skipped: false, actionsUsed: 0, attacksUsed: 0, abilitiesUsed: 0 };
  });
  let rerolls = 0;
  while (rerolls < 100) {
    const groups = new Map();
    for (const entry of order) groups.set(entry.total, [...(groups.get(entry.total) || []), entry]);
    const ties = [...groups.values()].filter((group) => group.length > 1);
    if (!ties.length) break;
    for (const group of ties) for (const entry of group) {
      entry.die = randomD6();
      entry.total = entry.die + entry.bonus;
    }
    rerolls += 1;
  }
  order.sort((a, b) => b.total - a.total || a.itemId.localeCompare(b.itemId));
  const nextRound = (Number(state.round) || 0) + 1;
  state.collectiveActionUsed = false;
  for (const entry of order) {
    const combatant = combatants.find((candidate) => candidate.item.id === entry.itemId);
    if (Number(combatant.sheet.combat.pendingSkip) > 0) {
      entry.skipped = true;
      combatant.sheet.combat.pendingSkip = Number(combatant.sheet.combat.pendingSkip) - 1;
      await saveSheetForItem(entry.itemId, combatant.sheet);
    }
  }
  const firstActive = order.findIndex((entry) => !entry.skipped);
  state.round = nextRound;
  state.currentIndex = firstActive < 0 ? 0 : firstActive;
  state.order = order;
  combatLog(state, `Rodada ${nextRound}: iniciativa rolada para ${order.length} combatente(s).${rerolls ? ` Empates rerrolados ${rerolls} vez(es).` : ""}`);
  for (const entry of order) {
    const combatant = combatants.find((candidate) => candidate.item.id === entry.itemId);
    combatLog(state, `${combatant?.sheet.name || combatant?.item.name}: ${entry.die} + ${entry.bonus} = ${entry.total}${entry.skipped ? " · perdeu este turno" : ""}`);
  }
  runtime.notice = "Iniciativa da rodada atualizada.";
  await writeCombatState(state);
}

async function advanceCombat(automatic = false) {
  if ((!automatic && runtime.role !== "GM") || !runtime.combatState.order?.length) return;
  const state = await readCombatState();
  const combatants = getCombatants();
  let nextIndex = Number(state.currentIndex) + 1;
  while (nextIndex < state.order.length) {
    const entry = state.order[nextIndex];
    const combatant = combatants.find((candidate) => candidate.item.id === entry.itemId);
    const actionLimit = combatant?.sheet.actorType === "enemy" ? 1 : 2;
    if (entry.skipped || Number(entry.actionsUsed) >= actionLimit) { nextIndex += 1; continue; }
    if (combatant && Number(combatant.sheet.combat.pendingSkip) > 0) {
      combatant.sheet.combat.pendingSkip = Number(combatant.sheet.combat.pendingSkip) - 1;
      entry.skipped = true;
      combatLog(state, `${combatant.sheet.name || combatant.item.name} perdeu o turno.`);
      await saveSheetForItem(entry.itemId, combatant.sheet);
      nextIndex += 1;
      continue;
    }
    state.currentIndex = nextIndex;
    await writeCombatState(state);
    return;
  }

  combatLog(state, `Rodada ${state.round} encerrada. EXE recuperada e nova iniciativa rolada.`);
  for (const combatant of combatants) {
    const maximum = Number(combatant.sheet.combat.exeMax);
    if (combatant.sheet.combat.exeMax !== "" && Number.isFinite(maximum) && maximum >= 0) {
      combatant.sheet.resources.EXE = String(maximum);
      await saveSheetForItem(combatant.item.id, combatant.sheet);
    }
  }
  runtime.combatState = state;
  await writeCombatState(state);
  await startCombatRound(automatic);
}

async function spendResourceCosts(combatant, costs, logState) {
  const normalizedCosts = costs.map(({ resource, amount }) => ({ resource, amount: Math.max(0, Number(amount) || 0) })).filter(({ amount }) => amount > 0);
  for (const { resource, amount } of normalizedCosts) {
    const current = Number(combatant.sheet.resources?.[resource]);
    if (!Number.isFinite(current) || current < amount) {
      runtime.notice = `${combatant.sheet.name || combatant.item.name} precisa de ${amount} ${resource} para usar esta ação; nenhum recurso foi gasto.`;
      render();
      return false;
    }
  }
  for (const { resource, amount } of normalizedCosts) {
    const current = Number(combatant.sheet.resources[resource]);
    combatant.sheet.resources[resource] = String(current - amount);
    combatLog(logState, `${combatant.sheet.name || combatant.item.name} gastou ${amount} ${resource}; restam ${combatant.sheet.resources[resource]}.`);
  }
  if (normalizedCosts.length) await saveSheetForItem(combatant.item.id, combatant.sheet);
  return true;
}

function configuredActionCost(combatant, key) {
  const cost = combatant.sheet.actionCosts?.[key] || { resource: "EXE", amount: "0" };
  return [{ resource: cost.resource || "EXE", amount: cost.amount || 0 }];
}

function actorName(combatant) {
  return combatant.sheet.name || combatant.item.name;
}

async function resolveCombatAction() {
  if (runtime.combatBusy) return;
  if (runtime.inOwlbear && runtime.role !== "GM") {
    runtime.notice = "O Mestre resolve as ações de combate. Faça seu teste na aba Rolagem Animadversio após a publicação da MS.";
    render();
    return;
  }
  if (!claimDiceRoll()) return;
  runtime.combatBusy = true;
  try {
    if (!runtime.inOwlbear) throw new Error("As ações de combate automáticas ficam disponíveis dentro da sala do Owlbear.");
    await flushPendingSave();
    const state = await readCombatState();
    const combatants = getCombatants();
    const actor = combatants.find((entry) => entry.item.id === document.querySelector("#combat-actor")?.value);
    const target = combatants.find((entry) => entry.item.id === document.querySelector("#combat-target")?.value);
    const actionType = document.querySelector("#combat-action")?.value || "attack";
    if (!actor || !target) throw new Error("Escolha quem age e qual será o alvo.");
    runtime.activeRollContext = { ...combatantIdentity(actor), actorItemId: actor.item.id, targetName: actorName(target) };
    if (!state.order?.length) throw new Error("O mestre precisa rolar a iniciativa antes de começar as ações de combate.");
    if (state.order[state.currentIndex]?.itemId !== actor.item.id) throw new Error("Só o personagem que está no turno atual pode agir. O mestre pode avançar a ordem dos turnos.");
    if (runtime.role !== "GM" && (actor.sheet.actorType === "enemy" || actor.record.ownerPlayerId !== runtime.playerId)) throw new Error("Você só pode resolver ações do seu próprio personagem. O mestre controla inimigos e NPCs sem jogador vinculado.");
    const turnEntry = state.order[state.currentIndex];
    const actionLimit = actor.sheet.actorType === "enemy" ? 1 : 2;
    const actionPoints = actionType === "spell" ? 2 : 1;
    if (actor.sheet.conditions.includes("Inconsciente") || actor.sheet.conditions.includes("Morto(a)")) throw new Error(`${actorName(actor)} não pode agir enquanto estiver ${actor.sheet.conditions.includes("Morto(a)") ? "morto(a)" : "inconsciente"}.`);
    if (["Doente", "Drogado(a)", "Viciado(a)"].some((condition) => actor.sheet.conditions.includes(condition))) throw new Error(`${actorName(actor)} perdeu os pontos de ação e de sobrevivência pela condição atual.`);
    if (["union", "critical"].includes(actionType)) {
      await resolveCollectiveAction(actor, target, combatants, state, actionType);
      return;
    }
    if ((Number(turnEntry.actionsUsed) || 0) + actionPoints > actionLimit) throw new Error(`Esta ação custa ${actionPoints} ponto(s) de ação e este combatente já usou ${turnEntry.actionsUsed || 0}/${actionLimit} neste turno.`);
    const usingExtraAttack = actionType === "attack" && Number(turnEntry.attacksUsed) > 0 && Number(actor.sheet.combat.pendingAttack) > 0 && Number(actor.sheet.combat.pendingAttackRound) <= Number(state.round);
    if (actionType === "attack" && Number(turnEntry.attacksUsed) > 0 && !usingExtraAttack) throw new Error("A ficha permite um ataque a um inimigo por turno. Use a outra ação para Autodefesa, Ajuda, uma Habilidade ou um Feitiço.");
    if (actionType === "ability" && Number(turnEntry.abilitiesUsed) > 0) throw new Error("A ficha permite usar apenas uma Habilidade situacional por turno.");
    const selectedSpell = actor.sheet.spells?.[Number(document.querySelector("#combat-spell")?.value)];
    const selectedAbility = actor.sheet.abilities?.[Number(document.querySelector("#combat-ability")?.value)];
    if (actionType === "ability" && (!selectedAbility || selectedAbility.type !== "Ativa" || selectedAbility.owned === false || !situationalActionMatchesRace(selectedAbility, actor.sheet.race))) throw new Error("Escolha uma Habilidade ativa adquirida disponível para a raça da ficha.");
    if (actionType === "spell" && !selectedSpell) throw new Error(`Cadastre e escolha um ${spellLabel()} antes de usá-lo.`);
    if (actionType === "enemy-attack" && actor.sheet.actorType !== "enemy") throw new Error("Escolha um inimigo para realizar o ataque.");
    if (actionType === "attack" && (target.sheet.actorType !== "enemy" || target.sheet.resources.VIT === "")) throw new Error("Ataques de Personagem ou NPC exigem um Inimigo com VIT preenchida como alvo.");
    if (actionType === "autodefense" && (actor.sheet.actorType === "enemy" || target.sheet.actorType !== "enemy")) throw new Error("Autodefesa exige um Personagem ou NPC e um Inimigo como alvo.");
    if (actionType === "enemy-attack" && (target.sheet.actorType === "enemy" || target.sheet.resources.VIT === "")) throw new Error("O ataque inimigo precisa de um Personagem ou NPC com VIT preenchida como alvo.");
    if (actionType === "help") {
      const effect = document.querySelector("#help-effect")?.value || "protect";
      if (effect === "support" && target.sheet.actorType !== "enemy") throw new Error("Para Apoio, escolha um Inimigo como alvo.");
      if (effect !== "support" && target.sheet.actorType === "enemy") throw new Error("Proteção e Cura devem ter um Personagem ou NPC como alvo.");
      if (effect === "heal" && target.sheet.resources.VIT === "") throw new Error("Preencha a VIT do aliado para aplicar a cura.");
    }
    let costs = [];
    if (["attack", "autodefense", "help"].includes(actionType)) costs = configuredActionCost(actor, actionType);
    else if (actionType === "ability") costs = [{ resource: selectedAbility.resource || "EXE", amount: selectedAbility.resource === "HAB" && selectedAbility.costsHab === false ? 0 : selectedAbility.resourceCost || 0 }];
    else if (actionType === "spell") costs = [
      { resource: "MAL", amount: selectedSpell.mal },
      { resource: "ENE", amount: selectedSpell.ene },
      { resource: "SAN", amount: selectedSpell.san },
    ];
    if (actionType !== "enemy-attack" && !await spendResourceCosts(actor, costs, state)) return;
    let result;
    if (actionType === "enemy-attack") result = await resolveEnemyAttack(actor, target, state, combatants);
    else if (actionType === "help") result = await resolveHelp(actor, target, state);
    else if (actionType === "autodefense") result = await resolveAutodefense(actor, target, state);
    else if (actionType === "ability") result = await resolveAbility(actor, target, selectedAbility, state);
    else if (actionType === "spell") result = await resolveSpell(actor, target, selectedSpell, state, combatants);
    else result = await resolvePlayerAttack(actor, target, state);
    if (result === false) return;
    if (usingExtraAttack) {
      actor.sheet.combat.pendingAttack -= 1;
      if (!actor.sheet.combat.pendingAttack) actor.sheet.combat.pendingAttackRound = 0;
      await saveSheetForItem(actor.item.id, actor.sheet);
    }
    turnEntry.actionsUsed = (Number(turnEntry.actionsUsed) || 0) + actionPoints;
    if (actionType === "attack") turnEntry.attacksUsed = (Number(turnEntry.attacksUsed) || 0) + 1;
    if (actionType === "ability") turnEntry.abilitiesUsed = (Number(turnEntry.abilitiesUsed) || 0) + 1;
    runtime.notice = "Ação resolvida; ficha e valores atuais foram atualizados.";
    await writeCombatState(state);
    if (turnEntry.actionsUsed >= actionLimit) await advanceCombat(true);
  } catch (error) {
    runtime.notice = error.message || "Não foi possível resolver esta ação.";
    render();
  } finally {
    runtime.activeRollContext = null;
    runtime.combatBusy = false;
  }
}

function rollEnemyMS(enemy) {
  const baseND = Number(enemy.sheet.combat.nd);
  const fixedMS = Number(enemy.sheet.combat.ms);
  if (enemy.sheet.combat.ms !== "" && Number.isFinite(fixedMS)) {
    const result = { die: null, nd: baseND, total: fixedMS, fixed: true, dice: { dice: [] } };
    void publishRollToast({ rollType: "ms", isTargetRoll: true, action: `MS de ${actorName(enemy)}`, playerName: runtime.activeRollContext?.playerName || runtime.playerName, characterName: actorName(enemy), dice: [], total: result.total, formula: `MS cadastrada na ficha = ${result.total}` });
    return result;
  }
  if (enemy.sheet.combat.nd === "" || !Number.isFinite(baseND) || baseND < 0) throw new Error("Preencha o Nível de Dificuldade (ND) do inimigo na aba Ficha para calcular sua HDC.");
  const reduction = Number(enemy.sheet.combat.pendingND) || 0;
  const nd = Math.max(0, baseND - reduction);
  const hdc = nd * 3;
  const die = randomD6();
  const result = { die, nd, hdc, total: die + hdc };
  void publishRollToast({
    rollType: "ms",
    isTargetRoll: true,
    action: `MS de ${actorName(enemy)}`,
    playerName: runtime.activeRollContext?.playerName || runtime.playerName,
    characterName: actorName(enemy),
    dice: [die],
    total: result.total,
    formula: `1D6 (${die}) + HDC ${hdc} (ND ${nd} × 3) = ${result.total}`,
  });
  return result;
}

function enemyMSDescription(ms) {
  return ms.fixed ? `MS cadastrada na ficha = ${ms.total}` : `MS 1D6 (${ms.die}) + HDC ${ms.hdc} (ND ${ms.nd} × 3) = ${ms.total}`;
}

async function resolveCollectiveAction(actor, target, combatants, state, actionType) {
  if (actor.sheet.actorType === "enemy" || target.sheet.actorType !== "enemy") throw new Error("Ação coletiva exige um Personagem ou NPC como líder e um Inimigo como alvo.");
  if (state.collectiveActionUsed) throw new Error("A mesa já realizou uma ação coletiva nesta rodada.");
  const ids = [...new Set([...document.querySelectorAll("[data-collective-participant]:checked")].map((input) => input.dataset.collectiveParticipant))];
  if (ids.length < 2 || !ids.includes(actor.item.id)) throw new Error("Selecione pelo menos dois participantes, incluindo quem está no turno atual.");
  const participants = ids.map((id) => combatants.find((entry) => entry.item.id === id));
  if (participants.some((entry) => !entry || entry.sheet.actorType === "enemy")) throw new Error("Ações coletivas só aceitam Personagens e NPCs.");
  const turnEntries = participants.map((participant) => ({ participant, index: state.order.findIndex((entry) => entry.itemId === participant.item.id), entry: state.order.find((turn) => turn.itemId === participant.item.id) }));
  if (turnEntries.some(({ index, entry }) => index < state.currentIndex || !entry || entry.skipped || Number(entry.actionsUsed) > 0)) throw new Error("Todos os participantes precisam ter um turno ainda não iniciado nesta rodada.");
  if (participants.some(({ sheet }) => ["Inconsciente", "Morto(a)", "Doente", "Drogado(a)", "Viciado(a)"].some((condition) => sheet.conditions.includes(condition)))) throw new Error("Um dos participantes não pode agir devido às condições atuais.");
  const mobCost = actionType === "union" ? 3 : 4;
  for (const participant of participants) {
    const mob = Number(participant.sheet.resources.MOB);
    if (!Number.isFinite(mob) || mob < mobCost) throw new Error(`${actorName(participant)} precisa de ${mobCost} MOB para participar; ninguém pagou ainda.`);
  }
  for (const { participant, entry } of turnEntries) {
    participant.sheet.resources.MOB = String(Number(participant.sheet.resources.MOB) - mobCost);
    entry.actionsUsed = 2;
    await saveSheetForItem(participant.item.id, participant.sheet);
  }
  state.collectiveActionUsed = true;
  const participantCount = participants.length;
  const ms = rollMSForAction(null, 1);
  const modifier = actionType === "union" ? Number(actor.sheet.modifiers?.conversation) || 0 : 0;
  const check = await rollActionCheck(actor, "INT", ms.total, "collective", modifier);
  const label = actionType === "union" ? "União" : "Ataque Crítico";
  const msDescription = `MS aleatória 1D6 (${ms.dice.dice.join("+")}) = ${ms.total}`;
  combatLog(state, `${label}: ${participants.map(actorName).join(", ")} gastaram ${mobCost} MOB cada e perderam o turno. ${check.dice.dice.length}D6 (${check.dice.dice.join("+")}) + INT ${check.attributeValue} + MOD ${check.modifier} = ${check.total} contra ${msDescription}: ${check.success ? "sucesso" : "fracasso"}.`);
  if (check.success && actionType === "union") {
    const reduction = participantCount === 2 ? 1 : participantCount === 3 ? 2 : 3;
    const previousND = Math.max(0, Number(target.sheet.combat.nd) || 0);
    target.sheet.combat.nd = String(Math.max(0, previousND - reduction));
    target.sheet.combat.hdc = String(Math.max(0, Number(target.sheet.combat.nd)) * 3);
    combatLog(state, `União bem-sucedida: ND de ${actorName(target)} foi reduzido de ${previousND} para ${target.sheet.combat.nd}; HDC agora é ${target.sheet.combat.hdc}.`);
    await saveSheetForItem(target.item.id, target.sheet);
  } else if (check.success) {
    const multiplier = participantCount === 2 ? 2 : participantCount === 3 ? 3 : 4;
    target.sheet.combat.pendingCriticalMultiplier = Math.max(multiplier, Number(target.sheet.combat.pendingCriticalMultiplier) || 0);
    combatLog(state, `Ataque Crítico bem-sucedido: o próximo dano final contra ${actorName(target)} será multiplicado por ${multiplier}.`);
    await saveSheetForItem(target.item.id, target.sheet);
  } else {
    combatLog(state, `${label} fracassou; os custos de MOB e turnos dos participantes foram consumidos.`);
  }
  await writeCombatState(state);
  await advanceCombat(true);
}

async function rollActionCheck(combatant, attribute, target, modifierKey, modifierOverride = null) {
  const bonusDice = Math.min(6, Math.max(0, Number(combatant.sheet.combat.pendingDdc) || 0));
  if (bonusDice) {
    combatant.sheet.combat.pendingDdc = 0;
    await saveSheetForItem(combatant.item.id, combatant.sheet);
  }
  const dice = rollDice(2 + bonusDice);
  const attributeValue = Number(combatant.sheet.attributes[attribute]) || 0;
  const modifier = modifierOverride === null ? Number(combatant.sheet.modifiers?.[modifierKey]) || 0 : Number(modifierOverride) || 0;
  const total = dice.total + attributeValue + modifier;
  const result = { dice, attributeValue, modifier, total, target, success: total >= target };
  const identity = combatantIdentity(combatant);
  void publishRollToast({
    rollType: "test",
    action: modifierKey === "attack" ? "Ataque" : modifierKey === "autodefense" ? "Autodefesa" : modifierKey === "help" ? "Ajuda" : modifierKey === "collective" ? "Ação coletiva" : "Teste de combate",
    playerName: identity.playerName,
    characterName: identity.characterName,
    dice: dice.dice,
    attributeName: attribute,
    attributeValue,
    modifier,
    total,
    target,
  });
  return result;
}

function combatantIdentity(combatant) {
  return {
    playerName: combatant?.record?.ownerName || combatant?.sheet?.playerName || (combatant?.sheet?.actorType === "enemy" ? runtime.playerName : "Jogador"),
    characterName: actorName(combatant),
  };
}

function modifierForAttribute(attribute) {
  return ({ VIG: "attack", DES: "autodefense", IND: "help", COG: "perception", INT: "conversation", SOR: "luck" })[attribute] || "luck";
}

function rollMSForAction(target, count = 1) {
  if (target?.sheet.actorType === "enemy") return rollEnemyMS(target);
  const dice = rollDice(Math.max(1, Math.min(6, Number(count) || 1)));
  void publishRollToast({ rollType: "ms", isTargetRoll: true, action: "MS aleatória", playerName: runtime.activeRollContext?.playerName || runtime.playerName, characterName: runtime.activeRollContext?.characterName || "Mesa", dice: dice.dice, total: dice.total, formula: `${dice.dice.length}D6 (${dice.dice.join(" + ")}) = ${dice.total}` });
  return { die: null, nd: 0, total: dice.total, dice };
}

function damageExpressionFromText(text) {
  const match = String(text || "").toUpperCase().match(/\d*D\d+(?:\s*[+-]\s*\d+)?(?:\s*[+-]\s*\d+)?|\d+/);
  return match?.[0]?.replace(/\s+/g, "") || "";
}

function maxDamageFromExpression(expression) {
  const normalized = String(expression || "1D6").replace(/\s+/g, "").toUpperCase();
  const parts = normalized.match(/[+-]?[^+-]+/g) || [];
  return parts.reduce((sum, part) => {
    const sign = part.startsWith("-") ? -1 : 1;
    const term = part.replace(/^[+-]/, "");
    const dice = term.match(/^(\d*)D(\d+)$/);
    if (dice) return sum + sign * Number(dice[1] || 1) * Number(dice[2]);
    return sum + sign * (Number(term) || 0);
  }, 0);
}

function weaponDamageGrade(expression, rolledDamage) {
  const maximum = maxDamageFromExpression(expression);
  if (rolledDamage >= maximum) return { grade: 3, maximum };
  if (rolledDamage >= maximum - 1) return { grade: 2, maximum };
  if (rolledDamage >= maximum - 2) return { grade: 1, maximum };
  return { grade: 0, maximum };
}

function weaponMSReduction(weapon) {
  const description = String(weapon?.description || "");
  const explicit = description.match(/(?:redu[cç][aã]o|reduz)[^\n]*?\(\s*-?(\d+)\s*\)\s*MS/i)
    || description.match(/\(\s*-(\d+)\s*\)\s*MS/i);
  return Math.max(0, Number(explicit?.[1]) || 0);
}

function weaponTriggerForRoll(weapon, total) {
  const description = String(weapon?.description || "");
  const triggers = [...description.matchAll(/Se\s*\(\s*(\d+)\s*\)\s*[-–:]\s*([\s\S]*?)(?=Se\s*\(\s*\d+\s*\)\s*[-–:]|$)/gi)]
    .map(([, threshold, effect]) => ({ threshold: Number(threshold), effect: effect.trim() }))
    .filter(({ threshold }) => Number(total) >= threshold)
    .sort((a, b) => b.threshold - a.threshold);
  return triggers[0] || null;
}

function applyWeaponTrigger(actor, target, trigger, rawDamage, state) {
  if (!trigger) return rawDamage;
  const effect = trigger.effect;
  let result = rawDamage;
  const multiplier = effect.match(/\(\s*(\d+)\s*[xX]\s*\)|\btriplica\b|\bdobra\b/i);
  if (multiplier) {
    const factor = Number(multiplier[1]) || (/triplica/i.test(effect) ? 3 : /dobra/i.test(effect) ? 2 : 1);
    if (factor > 1) result *= factor;
  }
  const bonus = effect.match(/\(\s*\+\s*(\d+)\s*\)\s*(?:de\s*)?dano|\+\s*(\d+)\s*(?:de\s*)?dano/i);
  if (bonus) result += Number(bonus[1] || bonus[2]) || 0;
  if (/perde\s+o\s+pr[oó]ximo\s+turno|perde\s+o\s+pr[oó]ximo\s+turno\s+de\s+ataque|incapacita/i.test(effect)) {
    target.sheet.combat.pendingSkip = Math.max(1, Number(target.sheet.combat.pendingSkip) || 0);
  }
  const convertedResource = effect.match(/(?:converta|concede|recupere|recupera)[^\n]*?\b(\d+)\s*(SAN|HAB|VIT|ENE|MAL|FOR|MOB|EXE)\b/i)
    || effect.match(/\bem\s+(\d+)\s*(SAN|HAB|VIT|ENE|MAL|FOR|MOB|EXE)\b/i);
  if (convertedResource) {
    const amount = Number(convertedResource[1]) || 0;
    const resource = convertedResource[2].toUpperCase();
    setResourceValue(actor.sheet, resource, (Number(actor.sheet.resources[resource]) || 0) + amount);
    combatLog(state, `${actorName(actor)} recuperou ${amount} ${resource} pelo efeito da arma.`);
  }
  combatLog(state, `Bônus de ${actorName(actor)} (${trigger.threshold}+): ${effect}${result !== rawDamage ? ` · dano ajustado para ${Math.floor(result)}` : ""}.`);
  return result;
}

function applyLocalizedEffect(target, location, state) {
  const labels = ["cabeça", "tórax", "braço esquerdo", "braço direito", "perna esquerda", "perna direita"];
  let bonusDamage = 0;
  let detail = `${labels[location - 1]} (${location})`;
  if (location === 1) detail += "; dobra o dano final";
  if (location === 2) {
    const extra = rollDice(2);
    bonusDamage += extra.total;
    detail += `; +${extra.total} de 2D6 (${extra.dice.join("+")})`;
  }
  if (location === 3 || location === 4) {
    if (target.sheet.actorType === "enemy") {
      const nd = Math.max(0, Number(target.sheet.combat.nd) || 0);
      target.sheet.combat.nd = String(Math.max(0, nd - 1));
      detail += "; ND do inimigo reduzido em 1";
    } else {
      const tdp = Number(target.sheet.resources.TDP) || 0;
      target.sheet.resources.TDP = String(tdp - 1);
      detail += "; TDP do alvo reduzido em 1";
    }
  }
  if (location === 5 || location === 6) {
    target.sheet.combat.pendingSkip = Math.max(1, Number(target.sheet.combat.pendingSkip) || 0);
    detail += "; alvo perde o próximo turno";
  }
  return { bonusDamage, multiplier: location === 1 ? 2 : 1, detail };
}

async function applyDamageToTarget(target, rawDamage, state, label = "Dano", multiplier = 1) {
  const vitBefore = Number(target.sheet.resources.VIT);
  const protection = (Number(target.sheet.resources.TDP) || 0) - (Number(target.sheet.combat.pendingTDP) || 0) + (Number(target.sheet.combat.bonusTDP) || 0) + (Number(target.sheet.combat.pendingReduction) || 0);
  const damageAfterProtection = Math.max(0, Math.floor(rawDamage) - protection);
  const finalDamage = damageAfterProtection * Math.max(1, Math.floor(Number(multiplier) || 1));
  target.sheet.combat.pendingTDP = 0;
  target.sheet.combat.bonusTDP = 0;
  target.sheet.combat.pendingReduction = 0;
  if (target.sheet.resources.VIT !== "") {
    target.sheet.resources.VIT = String(Math.max(0, Number(target.sheet.resources.VIT) - finalDamage));
    if (target.sheet.actorType !== "enemy" && vitBefore > 0 && Number(target.sheet.resources.VIT) === 0) {
      if (startSurvivalIfAtZero(target.sheet)) combatLog(state, `${actorName(target)} chegou a 0 VIT e iniciou as tentativas de Sobrevida.`);
    }
  }
  combatLog(state, `${label}: dano bruto ${Math.floor(rawDamage)} − TDP ${protection}${multiplier > 1 ? ` = ${damageAfterProtection} × ${multiplier}` : ""} = ${finalDamage}. VIT de ${actorName(target)}: ${target.sheet.resources.VIT || "—"}.`);
  const context = runtime.activeRollContext || {};
  void publishRollToast({
    rollType: "damage",
    action: `Dano final em ${actorName(target)}`,
    playerName: context.playerName || runtime.playerName,
    characterName: context.characterName || runtime.sheet.name || "Mesa",
    targetLabel: `VIT ${target.sheet.resources.VIT || "—"}`,
    total: finalDamage,
    finalDamage,
    formula: `${Math.floor(rawDamage)} de dano bruto − TDP ${protection}${multiplier > 1 ? ` = ${damageAfterProtection} × ${multiplier}` : ""} = ${finalDamage}`,
  });
  if (target.sheet.actorType === "enemy" && vitBefore > 0 && Number(target.sheet.resources.VIT) === 0 && !target.sheet.combat.rewardsClaimed) {
    await awardDefeatReward(target, context.actorItemId, state);
  }
  return finalDamage;
}

async function awardDefeatReward(enemy, killerItemId, state) {
  const rewardTable = normalizeRewards(enemy.sheet.rewards);
  if (!rewardTable.some((reward) => reward.name.trim())) return;
  const roll = randomD6();
  const reward = rewardTable[roll - 1];
  enemy.sheet.combat.rewardsClaimed = true;
  const killer = getCombatants().find((entry) => entry.item.id === killerItemId && entry.sheet.actorType !== "enemy");
  combatLog(state, `Recompensa de ${actorName(enemy)}: 1D6 (${roll}) → ${reward.name.trim() || "resultado sem recompensa cadastrada"}.`);
  if (killer && reward.name.trim()) {
    const inventory = normalizeInventoryItems(killer.sheet.inventory);
    const existing = inventory.find((item) => item.name.trim().toLocaleLowerCase("pt-BR") === reward.name.trim().toLocaleLowerCase("pt-BR"));
    if (existing) existing.quantity = String((Number(existing.quantity) || 0) + 1);
    else inventory.push({ name: reward.name.trim(), quantity: "1", weight: "0", description: reward.description.trim() });
    killer.sheet.inventory = inventory;
    await saveSheetForItem(killer.item.id, killer.sheet);
    combatLog(state, `${reward.name.trim()} foi adicionado ao inventário de ${actorName(killer)}.`);
    await publishRollToast({ rollType: "reward", action: `Drop de ${actorName(enemy)}`, playerName: killer.record?.ownerName || killer.sheet.playerName || runtime.playerName, characterName: actorName(killer), dice: [roll], total: roll, formula: `1D6 (${roll}) → ${reward.name.trim()}${reward.description.trim() ? ` · ${reward.description.trim()}` : ""}` });
  } else if (!killer) {
    combatLog(state, "O inimigo foi derrotado, mas não foi possível identificar uma ficha de jogador/NPC como responsável pelo último dano; o item não foi adicionado.");
  }
  await saveSheetForItem(enemy.item.id, enemy.sheet);
}

async function applyConfiguredEffect(actor, target, effectType, amount, state) {
  const expression = String(amount || "1").trim();
  if (effectType === "none") return;
  if (effectType === "damage") {
    if (target.sheet.resources.VIT === "") throw new Error("Preencha a VIT do alvo para aplicar dano.");
    const damage = rollDamageExpression(damageExpressionFromText(expression) || expression);
    const dealt = await applyDamageToTarget(target, damage.total, state, `Efeito de ${actorName(actor)}`);
    combatLog(state, `${damage.detail}: ${dealt} dano final em ${actorName(target)}.`);
  } else if (effectType === "heal") {
    if (target.sheet.resources.VIT === "") throw new Error("Preencha a VIT do alvo para aplicar cura.");
    const healingRoll = rollDamageExpression(damageExpressionFromText(expression) || expression);
    const healing = healingRoll.total;
    setResourceValue(target.sheet, "VIT", Number(target.sheet.resources.VIT) + healing);
    combatLog(state, `${actorName(target)} recuperou ${healing} VIT (${healingRoll.detail}).`);
  } else if (effectType === "protect") {
    const protectionRoll = rollDamageExpression(damageExpressionFromText(expression) || expression);
    const protection = protectionRoll.total;
    target.sheet.combat.pendingReduction = (Number(target.sheet.combat.pendingReduction) || 0) + protection;
    combatLog(state, `${actorName(target)} ganhou ${protection} de redução para o próximo dano (${protectionRoll.detail}).`);
  } else if (effectType === "reduceND") {
    if (target.sheet.actorType !== "enemy") throw new Error("Redução de ND exige um inimigo como alvo.");
    const reduction = Math.max(1, Number(expression) || 1);
    target.sheet.combat.nd = String(Math.max(0, (Number(target.sheet.combat.nd) || 0) - reduction));
    combatLog(state, `ND de ${actorName(target)} reduzido em ${reduction}.`);
  } else if (effectType === "reduceTDP") {
    const reduction = Math.max(1, Number(expression) || 1);
    target.sheet.resources.TDP = String((Number(target.sheet.resources.TDP) || 0) - reduction);
    combatLog(state, `TDP de ${actorName(target)} reduzido em ${reduction}.`);
  } else if (effectType === "skip") {
    target.sheet.combat.pendingSkip = Math.max(1, Number(target.sheet.combat.pendingSkip) || 0);
    combatLog(state, `${actorName(target)} perderá o próximo turno.`);
  }
  await saveSheetForItem(target.item.id, target.sheet);
}

async function resolveAutodefense(actor, target, state) {
  if (actor.sheet.actorType === "enemy" || target.sheet.actorType !== "enemy") throw new Error("Autodefesa usa Destreza contra a Margem de Sucesso (MS) de um inimigo.");
  const ms = rollEnemyMS(target);
  if (Number(target.sheet.combat.pendingND) > 0) {
    target.sheet.combat.pendingND = 0;
    await saveSheetForItem(target.item.id, target.sheet);
  }
  const check = await rollActionCheck(actor, "DES", ms.total, "autodefense");
  const story = document.querySelector("#defense-story")?.value || "Esquiva";
  combatLog(state, `${actorName(actor)} escolhe ${story} e faz ${actionLabel("autodefense")}: ${check.dice.dice.length}D6 (${check.dice.dice.join("+")}) + DES ${check.attributeValue} + Modificador (MOD) ${check.modifier} = ${check.total} contra ${enemyMSDescription(ms)}: ${check.success ? "sucesso" : "falha"}.`);
  if (check.success) {
    actor.sheet.combat.pendingEvasion = Math.max(1, Number(actor.sheet.combat.pendingEvasion) || 0);
    const readyRound = Number(state.round) + (state.order?.[state.currentIndex]?.itemId === actor.item.id ? 1 : 0);
    applyDefenseBonuses(actor, check, state, readyRound);
    combatLog(state, `${actorName(actor)} preparou ${actionLabel("autodefense")}; o próximo ataque recebido será evitado.`);
  }
  await saveSheetForItem(actor.item.id, actor.sheet);
}

function gradeForResult(total) {
  return Number(total) >= 18 ? 3 : Number(total) >= 15 ? 2 : Number(total) >= 12 ? 1 : 0;
}

function publishBonusRoll(combatant, action, grade, dice, total, effect) {
  const identity = combatantIdentity(combatant);
  void publishRollToast({
    rollType: "test",
    action: `${action} · Grau ${grade}`,
    ...identity,
    dice,
    total,
    formula: `${dice.length}D6 (${dice.join(" + ")}) = ${total} · ${effect}`,
  });
}

function applyDefenseBonuses(actor, check, state, readyRound) {
  const grade = gradeForResult(check.total);
  if (!grade) return;
  const bonus = actor.sheet.combat.defenseBonuses?.[`grade${grade}`] || "none";
  if (bonus === "extraAttack") {
    actor.sheet.combat.pendingAttack = Math.max(1, Number(actor.sheet.combat.pendingAttack) || 0);
    actor.sheet.combat.pendingAttackRound = Math.max(Number(actor.sheet.combat.pendingAttackRound) || 0, readyRound);
    combatLog(state, `Grau ${grade} de ${actionLabel("autodefense")}: ataque extra no próximo turno.`);
  } else if (bonus === "tdp") {
    const extra = rollDice(2);
    actor.sheet.combat.bonusTDP = Math.max(Number(actor.sheet.combat.bonusTDP) || 0, extra.total);
    combatLog(state, `Grau ${grade} de ${actionLabel("autodefense")}: ${extra.total} TDP temporário (${extra.dice.join("+")}) contra o próximo dano.`);
    void publishRollToast({ rollType: "test", action: `Bônus de ${actionLabel("autodefense")} · TDP`, ...combatantIdentity(actor), dice: extra.dice, total: extra.total, formula: `Grau ${grade}: 2D6 (${extra.dice.join(" + ")}) = ${extra.total} TDP temporário contra o próximo dano` });
  } else if (bonus === "ddc") {
    actor.sheet.combat.pendingDdc = Math.min(6, (Number(actor.sheet.combat.pendingDdc) || 0) + 1);
    combatLog(state, `Grau ${grade} de ${actionLabel("autodefense")}: +1D6 no próximo teste de combate.`);
  } else {
    combatLog(state, `Grau ${grade} de ${actionLabel("autodefense")} alcançado; nenhum bônus automático foi definido para este Grau.`);
  }
}

async function resolvePlayerAttack(actor, target, state) {
  if (target.sheet.actorType !== "enemy") throw new Error("Ataques de jogador ou aliado devem ter um inimigo como alvo.");
  if (target.sheet.resources.VIT === "") throw new Error("Preencha a VIT atual do alvo antes de aplicar dano.");
  const weaponIndex = Number(document.querySelector("#combat-weapon")?.value) || 0;
  const weapon = actor.sheet.weapons[weaponIndex] || { name: "Dano manual", damage: "1D6", description: "" };
  const ms = rollEnemyMS(target);
  const msReduction = weaponMSReduction(weapon);
  const finalMS = Math.max(0, ms.total - msReduction);
  if (Number(target.sheet.combat.pendingND) > 0) {
    target.sheet.combat.pendingND = 0;
    await saveSheetForItem(target.item.id, target.sheet);
  }
  const check = await rollActionCheck(actor, "VIG", finalMS, "attack");
  combatLog(state, `${actorName(actor)} usa ${actionLabel("attack")} contra ${actorName(target)}: ${check.dice.dice.length}D6 (${check.dice.dice.join("+")}) + VIG ${check.attributeValue} + Modificador (MOD) ${check.modifier} = ${check.total} contra ${enemyMSDescription(ms)}${msReduction ? ` − redução da arma ${msReduction} = ${finalMS}` : ""}: ${check.success ? "acerto" : "errou"}.`);
  if (!check.success) return;
  let damage = rollDamageExpression(weapon.damage);
  const modifier = Number(actor.sheet.modifiers?.attack) || 0;
  let rawDamage = damage.total + modifier;
  let description = `${weapon.name}: ${damage.detail} (${damage.total}) + Modificador (MOD) ${modifier}`;
  const pendingDamage = Number(actor.sheet.combat.pendingDamage) || 0;
  if (pendingDamage) {
    rawDamage += pendingDamage;
    actor.sheet.combat.pendingDamage = 0;
    description += `; bônus de Ajuda +${pendingDamage}`;
  }
  const location = randomD6();
  const firstLocation = applyLocalizedEffect(target, location, state);
  rawDamage = firstLocation.multiplier * (rawDamage + firstLocation.bonusDamage);
  description += `; SDL ${firstLocation.detail}`;
  const attackGrade = gradeForResult(check.total);
  if (attackGrade) {
    const gradeBonus = actor.sheet.combat.attackBonuses?.[`grade${attackGrade}`] || "none";
    if (gradeBonus === "extraVital") {
      const extraLocationNumber = randomD6();
      const extraDie = rollDice(1);
      const extraVital = extraDie.total;
      const extraLocation = applyLocalizedEffect(target, extraLocationNumber, state);
      rawDamage = extraLocation.multiplier * (rawDamage + extraVital + extraLocation.bonusDamage);
      description += `; Grau ${attackGrade}: +1D6 (${extraVital}) e SDL extra ${extraLocation.detail}`;
      publishBonusRoll(actor, "Ataque · Ponto Vital extra", attackGrade, extraDie.dice, extraVital, `SDL extra ${extraLocation.detail}`);
    } else if (gradeBonus === "tripleDamage") {
      rawDamage *= 3;
      description += `; Grau ${attackGrade}: dano triplicado`;
    } else if (gradeBonus === "skip") {
      target.sheet.combat.pendingSkip = Math.max(1, Number(target.sheet.combat.pendingSkip) || 0);
      description += `; Grau ${attackGrade}: alvo perde o próximo turno`;
    } else {
      description += `; Grau ${attackGrade}: sem bônus automático configurado`;
    }
    const bonusLabel = ({ extraVital: "Ponto Vital e SDL extra", tripleDamage: "dano triplicado", skip: "alvo perde o próximo turno", none: "nenhum bônus" })[gradeBonus] || "nenhum bônus";
    combatLog(state, `${actorName(actor)} aplicou o bônus de Ataque do Grau ${attackGrade}: ${bonusLabel}.`);
  }
  const weaponTrigger = weaponTriggerForRoll(weapon, check.total);
  rawDamage = applyWeaponTrigger(actor, target, weaponTrigger, rawDamage, state);
  const useExtraSdl = /ponto vital extra/i.test(weapon.description || "") && document.querySelector("#use-weapon-extra-sdl")?.checked;
  if (useExtraSdl) {
    const extraLocationNumber = randomD6();
    const extraVital = rollDice(1).total;
    const extraLocation = applyLocalizedEffect(target, extraLocationNumber, state);
    rawDamage = extraLocation.multiplier * (rawDamage + extraVital + extraLocation.bonusDamage);
    description += `; Ponto Vital extra da arma: +1D6 (${extraVital}), SDL ${extraLocation.detail}`;
  }
  const weaponGrade = weaponDamageGrade(`${weapon.damage}${modifier ? `${modifier > 0 ? "+" : ""}${modifier}` : ""}`, damage.total + modifier);
  if (weaponGrade.grade) description += `; Grau ${weaponGrade.grade} de dano da arma (máximo ${weaponGrade.maximum})`;
  const collectiveMultiplier = Math.max(1, Number(target.sheet.combat.pendingCriticalMultiplier) || 1);
  const finalDamage = await applyDamageToTarget(target, rawDamage, state, description, collectiveMultiplier);
  if (collectiveMultiplier > 1) {
    target.sheet.combat.pendingCriticalMultiplier = 0;
    combatLog(state, `Ataque Crítico coletivo aplicado: dano final ×${collectiveMultiplier}.`);
  }
  await saveSheetForItem(actor.item.id, actor.sheet);
  await saveSheetForItem(target.item.id, target.sheet);
  combatLog(state, `${actorName(actor)} acertou ${actorName(target)}. Dano final aplicado: ${finalDamage}.`);
}

async function resolveEnemyAttack(actor, target, state) {
  if (actor.sheet.actorType !== "enemy" || target.sheet.actorType === "enemy") throw new Error("Selecione um inimigo como quem age e um jogador ou aliado como alvo.");
  if (target.sheet.resources.VIT === "") throw new Error("Preencha a VIT atual do alvo antes de aplicar dano.");
  const attackIndex = Number(document.querySelector("#combat-weapon")?.value) || 0;
  const attack = actor.sheet.enemyAttacks[attackIndex] || { name: "Ataque", damage: "1D6", sanLoss: 0 };
  const ms = rollEnemyMS(actor);
  if (Number(actor.sheet.combat.pendingND) > 0) {
    actor.sheet.combat.pendingND = 0;
    await saveSheetForItem(actor.item.id, actor.sheet);
  }
  const evasionReady = Number(target.sheet.combat.pendingEvasion) > 0;
  let defense = null;
  if (evasionReady) {
    target.sheet.combat.pendingEvasion = Math.max(0, Number(target.sheet.combat.pendingEvasion) - 1);
    combatLog(state, `${actorName(target)} usa a esquiva preparada e evita ${attack.name}.`);
  } else {
    const canDefend = await spendResourceCosts(target, configuredActionCost(target, "autodefense"), state);
    if (canDefend) {
      defense = await rollActionCheck(target, "DES", ms.total, "autodefense");
      const story = document.querySelector("#defense-story")?.value || "Esquiva";
      combatLog(state, `${actorName(actor)} usa ${attack.name} (${attack.damage}). ${actorName(target)} escolhe ${story} e faz Autodefesa: ${defense.dice.dice.length}D6 (${defense.dice.dice.join("+")}) + DES ${defense.attributeValue} + Modificador (MOD) ${defense.modifier} = ${defense.total} contra ${enemyMSDescription(ms)}: ${defense.success ? "evitou o ataque" : "falhou"}.`);
    } else {
      combatLog(state, `${actorName(actor)} usa ${attack.name} (${attack.damage}); ${actorName(target)} não tinha recurso suficiente para pagar a Autodefesa.`);
    }
  }
  if (evasionReady || defense?.success) {
    if (defense?.success) applyDefenseBonuses(target, defense, state, Number(state.round));
    await saveSheetForItem(target.item.id, target.sheet);
    return;
  }
  const damage = rollDamageExpression(attack.damage);
  const modifier = Number(actor.sheet.modifiers?.attack) || 0;
  let rawDamage = damage.total + modifier;
  const location = randomD6();
  const localEffect = applyLocalizedEffect(target, location, state);
  rawDamage = localEffect.multiplier * (rawDamage + localEffect.bonusDamage);
  const finalDamage = await applyDamageToTarget(target, rawDamage, state, `${attack.name}: ${damage.detail} (${damage.total}) + Modificador (MOD) ${modifier}; SDL ${localEffect.detail}`);
  const sanLoss = Math.max(0, Number(attack.sanLoss) || 0);
  if (sanLoss && target.sheet.resources.SAN !== "") target.sheet.resources.SAN = String(Math.max(0, Number(target.sheet.resources.SAN) - sanLoss));
  await saveSheetForItem(target.item.id, target.sheet);
  combatLog(state, `SAN −${sanLoss}. VIT/SAN de ${actorName(target)}: ${target.sheet.resources.VIT}/${target.sheet.resources.SAN || "—"}.`);
}

async function resolveAbility(actor, target, ability, state) {
  if (!ability || ability.type !== "Ativa" || ability.owned === false) throw new Error("Escolha uma Habilidade ativa adquirida.");
  const attribute = ATTRIBUTES.some(([key]) => key === ability.attribute) ? ability.attribute : "VIG";
  const ms = target.sheet.actorType === "enemy" && /MS\s*(DO\s*)?INIMIGO/i.test(ability.test || "")
    ? rollEnemyMS(target)
    : rollMSForAction(null, ability.targetDice);
  const modifierKey = modifierForAttribute(attribute);
  const check = await rollActionCheck(actor, attribute, ms.total, modifierKey);
  const targetDescription = ms.fixed || ms.die ? enemyMSDescription(ms) : `MS aleatória (${ms.dice.dice.join("+")}) = ${ms.total}`;
  combatLog(state, `${actorName(actor)} usa Habilidade: ${ability.name || "Habilidade ativa"}. ${check.dice.dice.length}D6 (${check.dice.dice.join("+")}) + ${attribute} ${check.attributeValue} + Modificador (MOD) ${check.modifier} = ${check.total} contra ${targetDescription}: ${check.success ? "sucesso" : "falha"}. ${ability.effect || ability.description || ""}`);
  if (!check.success) return;
  await applyConfiguredEffect(actor, target, ability.effectType || "none", ability.effectAmount, state);
  await saveSheetForItem(actor.item.id, actor.sheet);
}

async function resolveSpell(actor, target, spell, state, combatants) {
  if (!spell) throw new Error(`Escolha um ${spellLabel()} cadastrado.`);
  const attribute = ATTRIBUTES.some(([key]) => key === spell.attribute) ? spell.attribute : "COG";
  const usesEnemyMS = target.sheet.actorType === "enemy" && /MS\s*(DO\s*)?INIMIGO/i.test(spell.description || "");
  const ms = usesEnemyMS ? rollEnemyMS(target) : rollMSForAction(null, spell.targetDice);
  const check = await rollActionCheck(actor, attribute, ms.total, modifierForAttribute(attribute));
  const targetDescription = ms.fixed || ms.die ? enemyMSDescription(ms) : `MS aleatória (${ms.dice.dice.join("+")}) = ${ms.total}`;
  combatLog(state, `${actorName(actor)} usa ${spellLabel().toLowerCase()} ${spell.name || spellLabel()} (${spell.category}): ${check.dice.dice.length}D6 (${check.dice.dice.join("+")}) + ${attribute} ${check.attributeValue} + Modificador (MOD) ${check.modifier} = ${check.total} contra ${targetDescription}: ${check.success ? "sucesso" : "falha"}.`);
  if (!check.success) return;
  const description = `${spell.description || ""} ${spell.damage || ""}`;
  const targets = /todos\s+os\s+alvos|todos\s+os\s+inimigos/i.test(description)
    ? combatants.filter((entry) => entry.item.id !== actor.item.id && entry.sheet.actorType === "enemy")
    : [target];
  for (const affected of targets) {
    if ((spell.effectType || "none") !== "none") {
      const amount = spell.effectAmount || spell.damage || "1";
      await applyConfiguredEffect(actor, affected, spell.effectType, amount, state);
      continue;
    }
    const expression = damageExpressionFromText(spell.damage);
    if (expression && affected.sheet.resources.VIT !== "") {
      const damage = rollDamageExpression(expression);
      const finalDamage = await applyDamageToTarget(affected, damage.total, state, `${spell.name || spellLabel()} · ${damage.detail}`);
      combatLog(state, `${actorName(affected)} sofreu ${finalDamage} de dano de ${spellLabel().toLowerCase()}.`);
      await saveSheetForItem(affected.item.id, affected.sheet);
    } else {
      combatLog(state, `Efeito de ${spell.name || spellLabel()}: ${spell.description || spell.damage || "sem efeito descrito"}. A descrição foi registrada; não há fórmula automática configurada.`);
    }
  }
  await saveSheetForItem(actor.item.id, actor.sheet);
}

async function resolveHelp(actor, target, state) {
  if (actor.sheet.actorType === "enemy") throw new Error("Ajuda é uma ação de jogador ou aliado.");
  const effect = document.querySelector("#help-effect")?.value || "protect";
  if (effect === "support" && target.sheet.actorType !== "enemy") throw new Error("Para Apoio, escolha um inimigo como alvo.");
  if (effect !== "support" && target.sheet.actorType === "enemy") throw new Error("Proteção e cura devem ter um jogador ou aliado como alvo.");
  if (effect === "heal" && target.sheet.resources.VIT === "") throw new Error("Preencha a VIT do aliado para aplicar a cura.");
  const count = Number(document.querySelector("#help-dice")?.value) || 1;
  const msRoll = rollDice(count);
  void publishRollToast({ rollType: "ms", isTargetRoll: true, action: `MS de ${actionLabel("help")}`, ...combatantIdentity(actor), dice: msRoll.dice, total: msRoll.total, formula: `${count}D6 (${msRoll.dice.join("+")}) = ${msRoll.total}` });
  const check = await rollActionCheck(actor, "IND", msRoll.total, "help");
  combatLog(state, `${actor.sheet.name || actor.item.name} tenta ${actionLabel("help")}: ${check.dice.dice.length}D6 (${check.dice.dice.join("+")}) + IND ${check.attributeValue} + Modificador (MOD) ${check.modifier} = ${check.total}; Margem de Sucesso (MS) aleatória ${count}D6 (${msRoll.dice.join("+")}) = ${msRoll.total}: ${check.success ? "sucesso" : "falhou"}.`);
  if (!check.success) return;
  if (effect === "heal") {
    const healing = rollDice(1);
    setResourceValue(target.sheet, "VIT", Number(target.sheet.resources.VIT) + healing.total);
    combatLog(state, `${target.sheet.name || target.item.name} recuperou ${healing.total} VIT (1D6: ${healing.dice.join("+")}).`);
  } else if (effect === "support") {
    target.sheet.combat.pendingND = Math.max(1, Number(target.sheet.combat.pendingND) || 0);
    combatLog(state, `${target.sheet.name || target.item.name} fica com o Nível de Dificuldade (ND) reduzido em 1 para o próximo ataque recebido.`);
  } else {
    const reduction = rollDice(1);
    target.sheet.combat.pendingReduction = (Number(target.sheet.combat.pendingReduction) || 0) + reduction.total;
    combatLog(state, `${target.sheet.name || target.item.name} recebe proteção de ${reduction.total} contra o próximo dano (1D6: ${reduction.dice.join("+")}).`);
  }
  const helpGrade = gradeForResult(check.total);
  if (helpGrade) {
    const gradeBonus = actor.sheet.combat.helpBonuses?.[`grade${helpGrade}`] || "none";
    const allyTarget = target.sheet.actorType !== "enemy";
    if (gradeBonus === "none") {
      combatLog(state, `Grau ${helpGrade} de Ajuda: nenhum bônus adicional foi aplicado.`);
    } else if (!allyTarget) {
      combatLog(state, `Grau ${helpGrade} de Ajuda não foi aplicado: o bônus escolhido requer um aliado como alvo.`);
    } else if (gradeBonus === "quickHeal" && target.sheet.resources.VIT !== "") {
      const healing = rollDice(1);
      setResourceValue(target.sheet, "VIT", Number(target.sheet.resources.VIT) + healing.total);
      combatLog(state, `Grau ${helpGrade} de Ajuda: ${target.sheet.name || target.item.name} recuperou ${healing.total} VIT (1D6: ${healing.dice.join("+")}).`);
      publishBonusRoll(actor, "Ajuda · Cura adicional", helpGrade, healing.dice, healing.total, `${target.sheet.name || target.item.name} recupera VIT`);
    } else if (gradeBonus === "damageBonus") {
      const bonus = rollDice(2);
      target.sheet.combat.pendingDamage = (Number(target.sheet.combat.pendingDamage) || 0) + bonus.total;
      combatLog(state, `Grau ${helpGrade} de Ajuda: +${bonus.total} de dano final (${bonus.dice.join("+")}) no próximo ataque de ${target.sheet.name || target.item.name}.`);
      publishBonusRoll(actor, "Ajuda · Dano adicional", helpGrade, bonus.dice, bonus.total, `bônus para o próximo ataque de ${target.sheet.name || target.item.name}`);
    } else if (gradeBonus === "protectionBonus") {
      const reduction = rollDice(1);
      target.sheet.combat.pendingReduction = (Number(target.sheet.combat.pendingReduction) || 0) + reduction.total;
      combatLog(state, `Grau ${helpGrade} de Ajuda: proteção adicional de ${reduction.total} (1D6: ${reduction.dice.join("+")}) contra o próximo dano.`);
      publishBonusRoll(actor, "Ajuda · Proteção adicional", helpGrade, reduction.dice, reduction.total, `reduz o próximo dano de ${target.sheet.name || target.item.name}`);
    }
  }
  await saveSheetForItem(target.item.id, target.sheet);
}

async function performRoll(actionIndex) {
  const action = ACTIONS[actionIndex];
  if (!action) return;
  const modifier = Number(runtime.sheet.modifiers?.[action.key]) || 0;
  await performConfiguredTest({ name: actionLabel(action.key), diceCount: 2, attribute: action.attribute, modifier, key: action.key });
}

async function performCustomRoll() {
  const config = runtime.combatState.customRollConfig;
  if (!config) return;
  await performConfiguredTest({ name: config.name || "Rolamento Personalizado", diceCount: config.dice, attribute: config.attribute, modifier: config.modifier, key: "custom" });
}

async function performConfiguredTest({ name, diceCount, attribute, modifier, key }) {
  if (!claimDiceRoll()) return;
  const count = Math.max(1, Math.min(6, Number(diceCount) || 2));
  const dice = rollDice(count);
  const attributeValue = Number(runtime.sheet.attributes[attribute]) || 0;
  const adjustedModifier = Number(modifier) || 0;
  const targetEntry = getPublishedMs()[Math.min(getPublishedMs().length - 1, Math.max(0, Number(runtime.targetMsIndex) || 0))];
  const target = targetEntry ? Number(targetEntry.value) : null;
  const total = dice.total + attributeValue + adjustedModifier;
  const roll = {
    dice: dice.dice,
    attributeValue,
    attributeName: attribute,
    modifier: adjustedModifier,
    total,
    ...(target === null ? {} : { target, success: total >= target }),
    action: name,
    characterName: runtime.sheet.name || "Personagem sem nome",
    playerName: runtime.playerName,
    rollType: "test",
    time: new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(new Date()),
    rollId: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,
  };
  addRecentRoll(roll);
  await appendRollHistory(roll);
  const resultNode = document.querySelector("#roll-results");
  if (resultNode) resultNode.innerHTML = renderRollList();
  await publishRollToast({ ...roll, formula: `${count}D6 (${dice.dice.join(" + ")}) + ${attribute} ${attributeValue} ${adjustedModifier >= 0 ? "+" : "−"} MOD ${Math.abs(adjustedModifier)} = ${total}` });
}

function claimDiceRoll() {
  if (!runtime.inOwlbear || runtime.role === "GM") return true;
  if (!runtime.record || runtime.record.ownerPlayerId !== runtime.playerId) {
    runtime.notice = "Vincule uma ficha ao seu usuário antes de fazer rolagens como personagem.";
    render();
    return false;
  }
  if (runtime.openTab !== "rolls") {
    runtime.notice = "Jogadores só podem fazer testes na aba Rolagem Animadversio.";
    render();
    return false;
  }
  if (!getPublishedMs().length) {
    runtime.notice = "Aguarde o Mestre publicar a Margem de Sucesso antes de rolar.";
    render();
    return false;
  }
  const now = Date.now();
  const cooldownKey = `${EXTENSION_ID}/roll-cooldown/${runtime.playerId || "player"}`;
  let lastRoll = Number(runtime.rollCooldownUntil) > 0 ? Number(runtime.rollCooldownUntil) - PLAYER_ROLL_COOLDOWN_MS : 0;
  try { lastRoll = Math.max(lastRoll, Number(localStorage.getItem(cooldownKey)) || 0); } catch { /* armazenamento indisponível */ }
  const remaining = PLAYER_ROLL_COOLDOWN_MS - (now - lastRoll);
  if (remaining > 0) {
    runtime.notice = `Aguarde ${Math.ceil(remaining / 1000)} segundo antes de fazer outra rolagem.`;
    render();
    return false;
  }
    runtime.rollCooldownUntil = now + PLAYER_ROLL_COOLDOWN_MS;
  try { localStorage.setItem(cooldownKey, String(now)); } catch { /* armazenamento indisponível */ }
  return true;
}

async function rollSurvivalAttempt() {
  if (!canManageOwnedRule()) { runtime.notice = "Só o Mestre ou o dono da ficha pode resolver a Sobrevida."; render(); return; }
  if (!runtime.sheet.conditions.includes("Morto(a)")) return;
  const survival = runtime.sheet.survival || { attempts: 0, failures: 0, finished: false };
  if (survival.finished || survival.attempts >= 3) return;
  runtime.activeRollContext = { playerName: runtime.playerName || "Mestre", characterName: runtime.sheet.name || "Personagem", actorItemId: runtime.selectedItemId || "" };
  const attempt = (Number(survival.attempts) || 0) + 1;
  const die = randomD6();
  const succeeded = die >= 3;
  const failures = (Number(survival.failures) || 0) + (succeeded ? 0 : 1);
  const survived = succeeded;
  const died = !succeeded && failures >= 3;
  runtime.sheet.survival = { attempts: attempt, failures, finished: survived || died };
  if (survived) {
    runtime.sheet.conditions = runtime.sheet.conditions.filter((condition) => condition !== "Morto(a)");
    runtime.sheet.conditions = [...new Set([...runtime.sheet.conditions, "Inconsciente"])];
    runtime.sheet.resources.VIT = "0";
    runtime.notice = `${runtime.sheet.name || "Personagem"} sobreviveu, mas permanece inconsciente e precisa de cuidados.`;
  } else if (died) {
    runtime.sheet.conditions = [...new Set([...runtime.sheet.conditions, "Morto(a)"])];
    runtime.sheet.resources.VIT = "0";
    runtime.notice = `${runtime.sheet.name || "Personagem"} falhou nas três tentativas de Sobrevida e morreu.`;
  } else {
    runtime.notice = `${runtime.sheet.name || "Personagem"} falhou na tentativa ${attempt}/3 de Sobrevida; ainda pode tentar ${3 - attempt} vez(es).`;
  }
  const identity = { playerName: runtime.activeRollContext.playerName, characterName: runtime.activeRollContext.characterName };
  const finalResult = survived ? "sobreviveu e ficou inconsciente" : died ? "3 fracassos · morreu" : `fracassos acumulados: ${failures}/3 · restam ${3 - attempt} tentativa(s)`;
  const result = { rollType: "survival", action: `Sobrevida · tentativa ${attempt}/3`, ...identity, dice: [die], total: die, target: 3, success: succeeded, ...(died ? { survivalOutcome: "death" } : {}), formula: `Tentativa ${attempt}/3: 1D6 (${die}) ${succeeded ? "≥ 3 · sucesso" : "< 3 · fracasso"}. ${finalResult}.` };
  try {
    scheduleSave();
    await flushPendingSave();
    await appendRollHistory(result);
    await publishRollToast(result);
  } finally {
    runtime.activeRollContext = null;
  }
  render();
}

async function appendRollHistory(roll) {
  if (roll.rollId && runtime.historyRollIds.has(roll.rollId)) return;
  if (roll.rollId) runtime.historyRollIds.add(roll.rollId);
  const dice = Array.isArray(roll.dice) ? roll.dice : [roll.die1, roll.die2].filter((value) => value !== undefined);
  const diceFormula = `${dice.length}D6 (${dice.join(" + ")})`;
  const modifier = Number(roll.modifier) || 0;
  const formula = roll.rollType === "survival" ? roll.formula : roll.isTargetRoll
    ? `${diceFormula} ${modifier >= 0 ? "+" : "−"} Modificador (MOD) ${Math.abs(modifier)}`
    : `${diceFormula} + ${roll.attributeName || "Atributo"} ${Number(roll.attributeValue) || 0} ${modifier >= 0 ? "+" : "−"} Modificador (MOD) ${Math.abs(modifier)}`;
  const outcome = roll.rollType === "survival" ? rollOutcome(roll) : roll.isTargetRoll ? "Margem de Sucesso (MS) sorteada" : roll.target === undefined ? "Rolagem sem MS" : `${rollOutcome(roll)} contra MS ${roll.target}`;
  const message = `${roll.playerName || "Jogador"} · ${roll.characterName || "Personagem"} · ${roll.action || "Rolagem"}: ${formula} = ${roll.total}. ${outcome}.`;
  const state = await readCombatState();
  combatLog(state, message);
  await writeCombatState(state);
}

async function setupOwlbear() {
  readUiPreferences();
  const query = new URLSearchParams(window.location.search);
  runtime.cardMode = query.get("mode") === "card";
  runtime.backgroundMode = query.get("mode") === "background";
  runtime.tokenInfoMode = query.get("mode") === "token-info";
  runtime.rollToastMode = query.get("mode") === "roll-toast";
  if (!OBR.isAvailable) {
    runtime.startupStep = "abrindo a prévia local";
    try { runtime.settings = normalizeSettings(JSON.parse(localStorage.getItem(`${SETTINGS_KEY}:local`) || "{}")); } catch { runtime.settings = normalizeSettings(); }
    runtime.navigationPage = runtime.settings.activeAdventureId ? "" : runtime.settings.activeScenarioId ? "adventures" : "scenarios";
    readLocalViewPreferences("local");
    runtime.record = readLocalRecord();
    runtime.sheet = normalizeSheet(runtime.record?.sheet || blankSheet());
    render();
    return;
  }
  runtime.inOwlbear = true;
  runtime.startupStep = "aguardando a cena terminar de carregar";
  await waitForSceneReady();
  runtime.startupStep = "lendo seu perfil no Owlbear";
  runtime.role = await OBR.player.getRole();
  runtime.playerId = OBR.player.id;
  readLocalViewPreferences(runtime.playerId);
  runtime.playerName = (await OBR.player.getName()) || "Jogador";
  const publicBase = new URL(import.meta.env.BASE_URL, window.location.href);
  if (runtime.rollToastMode) {
    runtime.popoverId = query.get("popoverId") || "";
    try { runtime.rollToastPayload = JSON.parse(query.get("payload") || "{}"); }
    catch { runtime.rollToastPayload = {}; }
    runtime.rollToastPayload = normalizeRollToast(runtime.rollToastPayload) || {};
    render();
    window.setTimeout(() => { if (runtime.popoverId) void OBR.popover.close(runtime.popoverId); }, 5000);
    return;
  }
  if (runtime.backgroundMode) {
    runtime.settings = normalizeSettings(await OBR.scene.getMetadata().then((metadata) => metadata?.[SETTINGS_KEY] || DEFAULT_SETTINGS));
    OBR.broadcast.onMessage(BROADCAST_CHANNEL, ({ data }) => {
      const roll = acceptIncomingRollToast(data);
      if (roll) void openBackgroundRollToast(roll, publicBase);
    });
    try { await setupHoverInspector(publicBase); }
    catch (error) { console.warn("Não foi possível registrar a ferramenta Examinar token", error); }
    if (runtime.role === "GM") {
      try { await setupCombatLinkTool(publicBase); }
      catch (error) { console.warn("Não foi possível registrar a ferramenta de ligação entre tokens", error); }
      OBR.scene.items.onChange((items) => {
        scheduleConditionIconSync(items, publicBase);
        scheduleCombatLinkSync(items);
      });
      OBR.scene.onMetadataChange((metadata) => {
        runtime.settings = normalizeSettings(metadata?.[SETTINGS_KEY] || DEFAULT_SETTINGS);
        void OBR.scene.items.getItems().then((items) => syncConditionIcons(items, publicBase));
      });
      try { await syncConditionIcons(await OBR.scene.items.getItems(), publicBase); }
      catch (error) { console.warn("Não foi possível carregar os ícones de condição da cena", error); }
      try { await syncCombatLinks(await OBR.scene.items.getItems()); }
      catch (error) { console.warn("Não foi possível carregar as ligações entre tokens", error); }
    }
    runtime.startupStep = "ferramenta Examinar token registrada";
    render();
    return;
  }
  try {
    await OBR.player.setMetadata({ [PLAYER_PROFILE_KEY]: { name: runtime.playerName } });
  } catch (error) {
    console.warn("Não foi possível compartilhar o nome do jogador com o grupo", error);
  }
  runtime.startupStep = "lendo os jogadores da sala";
  runtime.players = normalizePartyPlayers(await OBR.party.getPlayers());
  runtime.startupStep = "lendo os personagens da cena";
  await refreshItems();

  const cardId = query.get("itemId");
  runtime.popoverId = query.get("popoverId") || (runtime.tokenInfoMode ? "token-info" : "");
  const requestedAction = query.get("action");
  const requestedTab = query.get("tab");
  runtime.openTab = requestedAction === "roll" ? "rolls"
    : ["attack", "initiative"].includes(requestedAction) ? "combat"
      : ["sheet", "inventory", "rolls", "combat", "history"].includes(requestedTab) ? requestedTab : "sheet";
  const sceneMetadata = await OBR.scene.getMetadata();
  runtime.settings = normalizeSettings(sceneMetadata?.[SETTINGS_KEY] || DEFAULT_SETTINGS);
  const hasLegacyCharacterSheets = runtime.items.some((item) => item.layer === "CHARACTER" && item.metadata?.[META_KEY]?.sheet && !item.metadata[META_KEY].sheetsByScenario);
  const hasLegacyCombatData = Boolean(sceneMetadata?.[COMBAT_KEY] && !sceneMetadata[COMBAT_KEY].scenarioStates);
  const hasExistingCampaignData = runtime.items.some((item) => item.layer === "CHARACTER" && (item.metadata?.[META_KEY]?.sheet || item.metadata?.[META_KEY]?.sheetsByScenario)) || Boolean(sceneMetadata?.[COMBAT_KEY]);
  let settingsNeedsMigration = false;
  if (!runtime.settings.activeScenarioId && runtime.role === "GM" && (hasLegacyCharacterSheets || hasLegacyCombatData)) {
    runtime.settings.activeScenarioId = "pernopola";
    settingsNeedsMigration = true;
  }
  if (runtime.role === "GM" && hasExistingCampaignData && !runtime.settings.adventures.length) {
    runtime.settings.adventures = [
      { id: "adventure-convocacao", scenarioId: "pernopola", name: "Convocação de Outro Mundo", logo: "./scenarios/adventures/convocacao-de-outro-mundo.svg" },
      { id: "adventure-ilha-nokma", scenarioId: "nokma", name: "Ilha de Nokmä", logo: "./scenarios/adventures/ilha-de-nokma.svg" },
    ];
    runtime.settings.lastAdventureByScenario = { ...runtime.settings.lastAdventureByScenario, pernopola: "adventure-convocacao", nokma: "adventure-ilha-nokma" };
    settingsNeedsMigration = true;
  }
  if (runtime.role === "GM" && runtime.settings.activeScenarioId && !runtime.settings.activeAdventureId) {
    runtime.settings.activeAdventureId = runtime.settings.lastAdventureByScenario[runtime.settings.activeScenarioId] || "";
    settingsNeedsMigration = true;
  }
  runtime.navigationPage = runtime.settings.activeAdventureId ? "" : runtime.settings.activeScenarioId ? "adventures" : "scenarios";
  if (settingsNeedsMigration) await saveSettings();
  const scenarioCombat = readScenarioCombatState(sceneMetadata?.[COMBAT_KEY]);
  runtime.combatState = normalizeCombatState({ round: 0, currentIndex: 0, order: [], log: [], history: [], historyArchives: [], keepDailyHistory: false, msValues: [], msCount: 1, customRollConfig: null, ...scenarioCombat });
  if (runtime.role === "GM" && (runtime.combatState.historyRolloverPending || (scenarioCombat?.history || []).length !== runtime.combatState.history.length)) {
    delete runtime.combatState.historyRolloverPending;
    await persistCombatState(runtime.combatState);
  }

  const owned = runtime.items.find((item) => item.layer === "CHARACTER" && item.metadata?.[META_KEY]?.ownerPlayerId === runtime.playerId && getScenarioSheet(item.metadata[META_KEY]));
  const selection = await OBR.player.getSelection();
  const selected = runtime.items.find((item) => item.id === selection?.[0] && item.layer === "CHARACTER");
  const current = runtime.items.find((item) => item.id === cardId && item.layer === "CHARACTER") || selected || owned;
  if (current) {
    runtime.selectedItemId = current.id;
    runtime.combatActorId = requestedAction === "initiative" ? runtime.combatActorId : runtime.combatActorId || current.id;
    if (runtime.cardMode || runtime.tokenInfoMode) {
      const storedRecord = current.metadata?.[META_KEY] || null;
      runtime.record = recordForScenario(storedRecord);
      runtime.sheet = normalizeSheet(getScenarioSheet(storedRecord) || blankSheet(current.name || ""));
    } else {
      await activateCharacter(current);
    }
  } else {
    runtime.record = null;
    runtime.sheet = normalizeSheet(blankSheet());
    runtime.sheet.actorType = "";
  }

  if (!runtime.popoverId) {
    try {
      await OBR.action.setWidth(runtime.windowWidth);
      await OBR.action.setHeight(runtime.windowHeight);
    } catch { /* a janela de ação pode não estar aberta neste instante */ }
  }

  const iconUrl = new URL("Animadversio.webp", publicBase).href;
  if (!runtime.cardMode && !runtime.tokenInfoMode && !runtime.popoverId) {
    runtime.startupStep = "preparando as opções dos personagens";
    try {
      try { await OBR.contextMenu.remove(`${EXTENSION_ID}/character-menu`); } catch { /* remove o menu da versão anterior */ }
      try { await OBR.contextMenu.remove(`${EXTENSION_ID}/menu/roll`); } catch { /* remove o atalho anterior de rolagens */ }
      const menuEntries = [
        { key: "sheet", label: "Abrir ficha", tab: "sheet", role: ["GM", "PLAYER"] },
        { key: "rolls", label: "Abrir Rolagens", tab: "rolls", role: ["GM", "PLAYER"] },
        { key: "combat", label: "Abrir Combate", tab: "combat", role: ["GM", "PLAYER"] },
        { key: "card", label: "Abrir carta", mode: "card", role: ["GM", "PLAYER"] },
        { key: "initiative", label: "Rolar Iniciativa", action: "initiative", role: ["GM"] },
        { key: "attack", label: "Efetuar ataque", action: "attack", role: ["GM", "PLAYER"] },
      ];
      for (const entry of menuEntries) {
        const id = `${EXTENSION_ID}/menu/${entry.key}`;
        try { await OBR.contextMenu.remove(id); } catch { /* primeiro registro */ }
        await OBR.contextMenu.create({
          id,
          icons: [{ icon: iconUrl, label: entry.label, filter: { roles: entry.role, every: [{ key: "layer", value: "CHARACTER" }] } }],
          async onClick(context, elementId) {
            const character = context.items.find((item) => item.layer === "CHARACTER");
            if (!character) return;
            if (entry.action === "initiative") void startCombatRound();
            const popoverKey = `${entry.key}/${character.id}`;
            const previousPopoverId = runtime.menuPopovers[popoverKey];
            if (previousPopoverId) {
              try { await OBR.popover.close(previousPopoverId); } catch { /* a janela anterior já foi fechada */ }
            }
            const instanceId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
            const popoverId = `${EXTENSION_ID}/menu/${entry.key}/${character.id}/${runtime.playerId || "local"}/${instanceId}`;
            runtime.menuPopovers[popoverKey] = popoverId;
            const params = new URLSearchParams({ itemId: character.id, popoverId });
            if (entry.mode === "card") params.set("mode", "card");
            if (entry.action) params.set("action", entry.action);
            if (entry.tab) params.set("tab", entry.tab);
            try {
              await OBR.popover.open({
                id: popoverId,
                url: new URL(`index.html?${params.toString()}`, publicBase).href,
                width: entry.mode === "card" ? Math.min(runtime.windowWidth, 480) : runtime.windowWidth,
                height: entry.mode === "card" ? Math.min(runtime.windowHeight, 720) : runtime.windowHeight,
                anchorElementId: elementId,
              });
            } catch (error) {
              console.warn(`Não foi possível abrir ${entry.label}`, error);
            }
          },
        });
      }
    } catch (error) {
      console.warn("O menu das cartas não pôde ser preparado", error);
      runtime.notice = "A ficha abriu, mas as opções do menu do personagem não puderam ser preparadas.";
    }
  }

  runtime.startupStep = "finalizando a tela da ficha";
  OBR.scene.items.onChange((items) => {
    runtime.items = items;
    if (!runtime.dirty) {
      for (const candidate of items) {
        const linkedRecord = candidate.layer === "CHARACTER" ? candidate.metadata?.[META_KEY] : null;
        const linkedSheet = getScenarioSheet(linkedRecord);
        if (!linkedSheet || (runtime.role !== "GM" && linkedRecord.ownerPlayerId !== runtime.playerId)) continue;
        const labelSettings = candidate.metadata?.[LABEL_KEY] || {};
        const scaleChanged = labelSettings.mode !== "manual"
          && Math.abs((Number(candidate.scale?.x) || 1) - (Number(labelSettings.scaleX) || 1)) > 0.001;
        const fontTooSmall = Number(candidate.text?.style?.fontSize) > 0 && Number(candidate.text.style.fontSize) < 18;
        if (scaleChanged || fontTooSmall) {
          void ensureCharacterLabel(candidate, normalizeSheet(linkedSheet));
        }
      }
    }
    const item = items.find((candidate) => candidate.id === runtime.selectedItemId);
    const storedRecord = item?.metadata?.[META_KEY];
    const scenarioSheet = getScenarioSheet(storedRecord);
    if (scenarioSheet && !runtime.dirty) {
      runtime.record = recordForScenario(storedRecord);
      runtime.sheet = normalizeSheet(scenarioSheet);
      render();
    }
  });
  OBR.player.onChange((player) => { void handlePlayerSelection(player); });
  OBR.party.onChange((players) => {
    const nextPlayers = normalizePartyPlayers(players);
    const previousRoster = JSON.stringify(runtime.players.map(({ id, name }) => [id, name]));
    const nextRoster = JSON.stringify(nextPlayers.map(({ id, name }) => [id, name]));
    runtime.players = nextPlayers;
    if (runtime.role === "GM" && !runtime.cardMode && previousRoster !== nextRoster) render();
  });
  OBR.scene.onMetadataChange((metadata) => { void handleSceneMetadataChange(metadata); });
  OBR.broadcast.onMessage(BROADCAST_CHANNEL, ({ data }) => {
    const accepted = acceptIncomingRollToast(data);
    if (!accepted) return;
    const roll = { ...accepted, time: "na mesa" };
    addRecentRoll(roll);
    const resultNode = document.querySelector("#roll-results");
    if (resultNode) resultNode.innerHTML = renderRollList();
  });
  render();
}

renderStartupLoading();

let startupStarted = false;
let startupFinished = false;

async function handleSceneMetadataChange(metadata) {
  const previousScenarioId = runtime.settings.activeScenarioId;
  const previousAdventureId = runtime.settings.activeAdventureId;
  const nextSettings = normalizeSettings(metadata?.[SETTINGS_KEY] || DEFAULT_SETTINGS);
  const scenarioChanged = previousScenarioId !== nextSettings.activeScenarioId;
  const adventureChanged = previousAdventureId !== nextSettings.activeAdventureId;
  if ((scenarioChanged || adventureChanged) && runtime.dirty) await flushPendingSave();
  runtime.settings = nextSettings;
  runtime.navigationPage = runtime.settings.activeAdventureId ? "" : runtime.settings.activeScenarioId ? "adventures" : "scenarios";
  if (scenarioChanged || adventureChanged || metadata?.[COMBAT_KEY]) {
    runtime.combatState = normalizeCombatState({
      round: 0, currentIndex: 0, order: [], log: [], history: [], historyArchives: [], keepDailyHistory: false, msValues: [], msCount: 1, customRollConfig: null,
      ...readScenarioCombatState(metadata?.[COMBAT_KEY]),
    });
    if (runtime.role === "GM" && runtime.combatState.historyRolloverPending) {
      delete runtime.combatState.historyRolloverPending;
      await persistCombatState(runtime.combatState);
    }
  }
  if (scenarioChanged || adventureChanged) {
    runtime.combatActorId = "";
    runtime.combatTargetId = "";
    runtime.combatParticipantIds = [];
    const selected = runtime.items.find((item) => item.id === runtime.selectedItemId && item.layer === "CHARACTER");
    if (selected && !runtime.cardMode && !runtime.tokenInfoMode) await activateCharacter(selected);
  }
  render();
}

async function startExtension() {
  startupStarted = true;
  try {
    await setupOwlbear();
    startupFinished = true;
  } catch (error) {
    startupFinished = true;
    renderStartupError(error);
  }
}

if (OBR.isAvailable) {
  OBR.onReady(() => { void startExtension(); });
  window.setTimeout(() => {
    if (!startupFinished) {
      if (!startupStarted) runtime.startupStep = "aguardando o Owlbear liberar a extensão";
      renderStartupError(new Error(`A etapa “${runtime.startupStep}” não terminou em 15 segundos.`));
    }
  }, 25000);
} else {
  void startExtension();
}
