import OBR from "@owlbear-rodeo/sdk";
import "./style.css";

const EXTENSION_ID = "com.animadversio.owlbear";
const META_KEY = `${EXTENSION_ID}/character`;
const COMBAT_KEY = `${EXTENSION_ID}/combat`;
const LABEL_KEY = `${EXTENSION_ID}/label`;
const BROADCAST_CHANNEL = `${EXTENSION_ID}/rolls`;
const LOCAL_KEY = `${EXTENSION_ID}/local-sheet`;

const ATTRIBUTES = [
  ["COG", "Cognição"],
  ["DES", "Destreza"],
  ["IND", "Índole"],
  ["INT", "Interação"],
  ["VIG", "Vigor"],
  ["SOR", "Sorte"],
];

const RESOURCES = [
  ["PDA", "Pontos de ação"],
  ["PDS", "Pontos de sobrevivência"],
  ["VIT", "Vitalidade"],
  ["SAN", "Sanidade"],
  ["EXE", "Execução (EXE)"],
  ["ENE", "Energia"],
  ["MOB", "Mobilidade"],
  ["TDP", "Taxa de proteção"],
];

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

const VISIBLE_FIELDS = [
  ["attributes", "Atributos"],
  ["PDA", "Pontos de ação"],
  ["PDS", "Pontos de sobrevivência"],
  ["VIT", "Vitalidade"],
  ["SAN", "Sanidade"],
  ["EXE", "Execução (EXE)"],
  ["ENE", "Energia"],
  ["MOB", "Mobilidade"],
  ["TDP", "Taxa de proteção"],
  ["conditions", "Condições"],
];

const ACTIONS = [
  { name: "Ataque", attribute: "VIG", note: "Regra da ficha: 2D6 + VIG + MOD" },
  { name: "Autodefesa", attribute: "DES", note: "Regra da ficha: 2D6 + DES + MOD" },
  { name: "Ajuda", attribute: "IND", note: "Regra da ficha: 2D6 + IND + MOD" },
  { name: "Percepção", attribute: "COG", note: "Regra da ficha: 2D6 + COG + MOD" },
  { name: "Conversação", attribute: "INT", note: "Regra da ficha: 2D6 + INT + MOD" },
  { name: "Sorte", attribute: "SOR", note: "Regra da ficha: 2D6 + SOR + MOD" },
];

const blankSheet = () => ({
  name: "",
  playerName: "",
  archetype: "Guardiã(o)",
  race: "",
  level: "1",
  actorType: "player",
  attributes: Object.fromEntries(ATTRIBUTES.map(([key]) => [key, ""])),
  resources: Object.fromEntries(RESOURCES.map(([key]) => [key, ""])),
  combat: { hdc: "", nd: "", exeMax: "", pendingSkip: 0, pendingND: 0, pendingTDP: 0, bonusTDP: 0, pendingReduction: 0, pendingAttack: 0, pendingAttackRound: 0, pendingDamage: 0, pendingDdc: 0 },
  weapons: [],
  enemyAttacks: [],
  modifier: "0",
  conditions: [],
  visible: ["attributes", "PDA", "PDS", "VIT", "SAN", "conditions"],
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
  target: "12",
  localMode: true,
  dirtyTimer: 0,
  rolls: [],
  combatState: { round: 0, currentIndex: 0, order: [] },
  combatActorId: "",
  combatTargetId: "",
  openTab: "sheet",
  notice: "",
  startupStep: "preparando a extensão",
};

function normalizeSheet(sheet = {}) {
  const base = blankSheet();
  const normalized = {
    ...base,
    ...sheet,
    attributes: { ...base.attributes, ...(sheet.attributes || {}) },
    resources: { ...base.resources, ...(sheet.resources || {}) },
    combat: { ...base.combat, ...(sheet.combat || {}) },
    conditions: Array.isArray(sheet.conditions) ? sheet.conditions : [],
    visible: Array.isArray(sheet.visible) ? sheet.visible : base.visible,
    weapons: Array.isArray(sheet.weapons) ? sheet.weapons : [],
    enemyAttacks: Array.isArray(sheet.enemyAttacks) ? sheet.enemyAttacks : [],
  };
  if (normalized.combat.exeMax === "" && normalized.resources.EXE !== "") normalized.combat.exeMax = normalized.resources.EXE;
  return normalized;
}

const app = document.querySelector("#app");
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

function inputField(label, name, value, options = {}) {
  const { type = "text", step, min, max, className = "" } = options;
  const numeric = type === "number" ? "inputmode=\"decimal\"" : "";
  return `<label class="field ${className}"><span>${label}</span><input data-field="${name}" type="${type}" value="${htmlEscape(value)}" ${step ? `step="${step}"` : ""} ${min !== undefined ? `min="${min}"` : ""} ${max !== undefined ? `max="${max}"` : ""} ${numeric} /></label>`;
}

function playerOptions(record) {
  const people = [
    { id: runtime.playerId, name: `${runtime.playerName} (você)` },
    ...runtime.players.filter((player) => player.id !== runtime.playerId).map((player) => ({ id: player.id, name: player.name || "Jogador" })),
  ];
  const unique = [...new Map(people.map((person) => [person.id, person])).values()];
  return unique.map((person) => `<option value="${htmlEscape(person.id)}" ${record.ownerPlayerId === person.id ? "selected" : ""}>${htmlEscape(person.name)}</option>`).join("");
}

function actorTypeLabel(type) {
  return type === "enemy" ? "Inimigo" : type === "ally" ? "Aliado / NPC" : "Jogador";
}

function getCombatants() {
  return runtime.items
    .filter((item) => item.layer === "CHARACTER" && item.metadata?.[META_KEY]?.sheet)
    .map((item) => ({ item, record: item.metadata[META_KEY], sheet: normalizeSheet(item.metadata[META_KEY].sheet) }));
}

function parseWeapons(value) {
  return String(value || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const [name, damage] = line.split("|").map((part) => part.trim());
    return { name: name || "Arma", damage: damage || "1D6" };
  });
}

function parseEnemyAttacks(value) {
  return String(value || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const [name, damage, sanLoss] = line.split("|").map((part) => part.trim());
    return { name: name || "Ataque", damage: damage || "1D6", sanLoss: Number(sanLoss) || 0 };
  });
}

function renderWeaponOptions(sheet) {
  const entries = sheet?.actorType === "enemy" ? sheet.enemyAttacks || [] : sheet?.weapons || [];
  if (!entries.length) return `<option value="0">Dano manual · 1D6</option>`;
  return entries.map((entry, index) => `<option value="${index}">${htmlEscape(entry.name)} · ${htmlEscape(entry.damage)}</option>`).join("");
}

function renderCombatOrder(combatants = getCombatants()) {
  const order = runtime.combatState.order || [];
  if (!order.length) return `<div class="empty-state"><span>Sem iniciativa</span><p>O mestre pode rolar a iniciativa para todos os Characters vinculados.</p></div>`;
  return `<ol class="initiative-list">${order.map((entry, index) => {
    const combatant = combatants.find((candidate) => candidate.item.id === entry.itemId);
    const name = combatant?.sheet.name || combatant?.item.name || "Personagem removido";
    return `<li class="${index === runtime.combatState.currentIndex ? "current-turn" : ""} ${entry.skipped ? "skipped-turn" : ""}"><span class="initiative-score">${entry.total}</span><span><strong>${htmlEscape(name)}</strong><small>${actorTypeLabel(combatant?.sheet.actorType)}${entry.skipped ? " · turno perdido" : ""}</small></span>${index === runtime.combatState.currentIndex ? `<b>Agora</b>` : ""}</li>`;
  }).join("")}</ol>`;
}

function renderCombatLog() {
  const log = runtime.combatState.log || [];
  if (!log.length) return `<div class="empty-state"><span>Combate</span><p>Iniciativa, ações, danos e recursos aparecerão aqui.</p></div>`;
  return log.slice(0, 30).map((line) => `<div class="combat-log-entry">${htmlEscape(line)}</div>`).join("");
}

function getCardStats(sheet, visibleOnly = false) {
  const visible = new Set(sheet.visible || []);
  const sections = [];
  if (!visibleOnly || visible.has("attributes")) {
    sections.push(`<section class="card-section"><h3>Atributos</h3><div class="mini-grid">${ATTRIBUTES.map(([key, label]) => `<div><span>${label}</span><strong>${htmlEscape(sheet.attributes?.[key] || "—")}</strong></div>`).join("")}</div></section>`);
  }
  const resourceSections = RESOURCES.filter(([key]) => !(sheet.actorType === "enemy" && key === "SAN") && (!visibleOnly || visible.has(key)) && sheet.resources?.[key] !== "");
  if (resourceSections.length) {
    sections.push(`<section class="card-section"><h3>Recursos</h3><div class="resource-list">${resourceSections.map(([key, label]) => `<div><span>${label}</span><strong>${htmlEscape(sheet.resources[key])}</strong></div>`).join("")}</div></section>`);
  }
  if ((!visibleOnly || visible.has("conditions")) && sheet.conditions?.length) {
    sections.push(`<section class="card-section"><h3>Condições</h3><div class="chips">${sheet.conditions.map((condition) => `<span class="chip condition">${htmlEscape(condition)}</span>`).join("")}</div></section>`);
  }
  return sections.join("");
}

function renderCard() {
  const params = new URLSearchParams(window.location.search);
  const itemId = params.get("itemId");
  const item = runtime.items.find((candidate) => candidate.id === itemId);
  const record = item?.metadata?.[META_KEY];
  if (!record?.sheet) {
    app.innerHTML = `<section class="card-empty"><div class="system-logo-frame"><img class="system-logo" src="./logo-animadversio.svg" alt="Logo de Animadversio" /></div><h1>Personagem sem ficha vinculada</h1><p>Vincule uma ficha Animadversio a este Character pelo painel da extensão.</p></section>`;
    return;
  }
  const sheet = record.sheet;
  app.innerHTML = `<article class="character-card"><header class="card-header"><div class="system-logo-frame card-logo-frame"><img class="system-logo" src="./logo-animadversio.svg" alt="Logo de Animadversio" /></div><div><p class="eyebrow">ANIMADVERSIO · ${htmlEscape(sheet.archetype || "PERSONAGEM")}</p><h1>${htmlEscape(sheet.name || item.name || "Sem nome")}</h1><p>${htmlEscape(sheet.playerName || record.ownerName || "")}</p></div></header><div class="card-tags">${sheet.race ? `<span class="chip">${htmlEscape(sheet.race)}</span>` : ""}${sheet.level ? `<span class="chip">Nível ${htmlEscape(sheet.level)}</span>` : ""}</div>${getCardStats(sheet, true)}<footer>Ficha ligada ao Character nesta cena</footer></article>`;
}

function render() {
  if (new URLSearchParams(window.location.search).get("mode") === "card") {
    renderCard();
    return;
  }

  const record = activeRecord();
  const editable = canEdit(record);
  const characters = runtime.items.filter((item) => item.layer === "CHARACTER");
  const selected = characters.find((item) => item.id === runtime.selectedItemId);
  const activeName = selected?.name || runtime.sheet.name || "Nenhum Character selecionado";
  const combatants = getCombatants();
  if (!runtime.combatActorId || !combatants.some((entry) => entry.item.id === runtime.combatActorId)) {
    runtime.combatActorId = runtime.combatState.order?.[runtime.combatState.currentIndex]?.itemId || selected?.id || combatants[0]?.item.id || "";
  }
  const combatActor = combatants.find((entry) => entry.item.id === runtime.combatActorId);
  const targets = combatants.filter((entry) => entry.item.id !== runtime.combatActorId);
  if (!targets.some((entry) => entry.item.id === runtime.combatTargetId)) runtime.combatTargetId = targets[0]?.item.id || "";
  const disabled = editable ? "" : "disabled";
  const status = runtime.inOwlbear
    ? `${runtime.role === "GM" ? "Mestre" : "Jogador"} · ${htmlEscape(runtime.playerName)}`
    : "Prévia local · abra no Owlbear para sincronizar com a mesa";

  app.innerHTML = `
    <div class="shell">
      <header class="topbar"><div class="brand"><div class="system-logo-frame"><img class="system-logo" src="./logo-animadversio.svg" alt="Logo de Animadversio" /></div><div><p class="eyebrow">SISTEMA DE RPG</p><h1>Animadversio</h1></div><div class="publisher-mark"><img src="./logo-bubo.svg" alt="Logo da Bubô" /><span>Bubô</span></div></div><div class="profile-pill">${status}</div></header>
      <div class="tabs" role="tablist"><button class="tab ${runtime.openTab === "sheet" ? "active" : ""}" data-tab="sheet">Ficha</button><button class="tab ${runtime.openTab === "rolls" ? "active" : ""}" data-tab="rolls">Rolagens</button><button class="tab ${runtime.openTab === "combat" ? "active" : ""}" data-tab="combat">Combate</button><button class="tab ${runtime.openTab === "card" ? "active" : ""}" data-tab="card">Carta</button></div>
      ${runtime.notice ? `<p class="notice">${htmlEscape(runtime.notice)}</p>` : ""}
      <section class="tab-panel ${runtime.openTab === "sheet" ? "active" : ""}" data-panel="sheet">
        <div class="link-row"><div><span class="section-kicker">VÍNCULO COM A MESA</span><strong>${htmlEscape(activeName)}</strong></div><button class="button secondary" id="link-character" ${runtime.inOwlbear ? "" : "disabled"}>Vincular selecionado</button></div>
        ${runtime.inOwlbear && runtime.role === "GM" ? `<label class="field owner-field"><span>Jogador responsável</span><select id="owner-select"><option value="">Sem jogador vinculado</option>${playerOptions(record)}</select></label>` : ""}
        ${!editable ? `<p class="readonly-note">Esta ficha está vinculada a outro jogador. O mestre pode editar e trocar o vínculo.</p>` : ""}
        <div class="section-heading"><div><span class="section-kicker">IDENTIFICAÇÃO</span><h2>Personagem</h2></div><span class="tiny-note">Salvamento automático</span></div>
        <div class="form-grid identity-grid">${inputField("Nome do personagem", "name", runtime.sheet.name, { className: "wide" })}${inputField("Jogador(a)", "playerName", runtime.sheet.playerName)}${inputField("Arquétipo", "archetype", runtime.sheet.archetype)}${inputField("Raça", "race", runtime.sheet.race)}${inputField("Nível", "level", runtime.sheet.level, { type: "number", min: 1 })}</div>
        <div class="section-heading"><div><span class="section-kicker">COMBATE</span><h2>Perfil e equipamentos</h2></div></div>
        <div class="form-grid identity-grid"><label class="field"><span>Tipo de personagem</span><select data-field="actorType" ${disabled}><option value="player" ${runtime.sheet.actorType === "player" ? "selected" : ""}>Jogador</option><option value="ally" ${runtime.sheet.actorType === "ally" ? "selected" : ""}>Aliado / NPC</option><option value="enemy" ${runtime.sheet.actorType === "enemy" ? "selected" : ""}>Inimigo</option></select></label>${inputField("HDC (jogador / aliado)", "combat.hdc", runtime.sheet.combat.hdc, { type: "number", min: 0 })}${inputField("ND (inimigo)", "combat.nd", runtime.sheet.combat.nd, { type: "number", min: 0 })}${inputField("Reserva máxima de EXE", "combat.exeMax", runtime.sheet.combat.exeMax, { type: "number", min: 0 })}</div>
        <label class="field equipment-field"><span>Armas (uma por linha: nome | dano, por exemplo Colt | 1D6+9)</span><textarea data-field="weaponsText" ${disabled}>${htmlEscape((runtime.sheet.weapons || []).map((weapon) => `${weapon.name}|${weapon.damage}`).join("\n"))}</textarea></label>
        <label class="field equipment-field"><span>Ataques inimigos (uma por linha: nome | dano | perda de SAN; exemplo Ferocidade | 1D6+1 | 1)</span><textarea data-field="attacksText" ${disabled}>${htmlEscape((runtime.sheet.enemyAttacks || []).map((attack) => `${attack.name}|${attack.damage}|${attack.sanLoss || 0}`).join("\n"))}</textarea></label>
        <div class="section-heading"><div><span class="section-kicker">VALORES DA FICHA</span><h2>Atributos</h2></div></div>
        <div class="form-grid attribute-grid">${ATTRIBUTES.map(([key, label]) => inputField(`${label} (${key})`, `attributes.${key}`, runtime.sheet.attributes[key], { type: "number" })).join("")}</div>
        <div class="section-heading"><div><span class="section-kicker">VALORES ATUAIS</span><h2>Recursos</h2></div></div>
        <div class="form-grid resource-grid">${RESOURCES.map(([key, label]) => inputField(`${label} (${key})`, `resources.${key}`, runtime.sheet.resources[key], { type: "number" })).join("")}</div>
        <div class="section-heading"><div><span class="section-kicker">ESTADO DO PERSONAGEM</span><h2>Condições</h2></div></div>
        <div class="condition-grid">${CONDITIONS.map((condition) => `<label class="check-chip"><input type="checkbox" data-condition="${htmlEscape(condition)}" ${runtime.sheet.conditions.includes(condition) ? "checked" : ""} ${disabled} /><span>${htmlEscape(condition)}</span></label>`).join("")}</div>
        <div class="section-heading"><div><span class="section-kicker">CARTA DO PERSONAGEM</span><h2>O que aparece</h2></div><span class="tiny-note">Visível para quem abrir a carta</span></div>
        <div class="visibility-grid">${VISIBLE_FIELDS.map(([key, label]) => `<label class="check-line"><input type="checkbox" data-visible="${key}" ${runtime.sheet.visible.includes(key) ? "checked" : ""} ${disabled} /><span>${label}</span></label>`).join("")}</div>
        <div class="bottom-pad"></div>
      </section>
      <section class="tab-panel ${runtime.openTab === "rolls" ? "active" : ""}" data-panel="rolls">
        <div class="section-heading roll-heading"><div><span class="section-kicker">ROLAGEM ANIMADVERSIO</span><h2>Ações rápidas</h2></div><div class="target-control"><label for="target">MS / alvo</label><input id="target" type="number" value="${htmlEscape(runtime.target)}" /></div></div>
        <label class="field modifier-field"><span>MOD aplicado às rolagens</span><input id="modifier" type="number" value="${htmlEscape(runtime.sheet.modifier)}" ${disabled} /></label>
        <p class="subtle">Cada botão rola 2D6 + atributo da ficha + MOD e compara com o MS informado.</p>
        <div class="roll-grid">${ACTIONS.map((action, index) => `<button class="roll-button" data-roll="${index}" ${disabled}><span class="roll-icon">2D6</span><span><strong>${action.name}</strong><small>${action.attribute} · ${action.note}</small></span><span class="arrow">↗</span></button>`).join("")}</div>
        <div class="section-heading result-heading"><div><span class="section-kicker">MESA</span><h2>Resultados recentes</h2></div><button class="text-button" id="clear-rolls">Limpar</button></div>
        <div class="roll-results" id="roll-results">${renderRollList()}</div>
      </section>
      <section class="tab-panel ${runtime.openTab === "combat" ? "active" : ""}" data-panel="combat">
        <div class="section-heading"><div><span class="section-kicker">ORDEM DOS TURNOS</span><h2>Rodada ${runtime.combatState.round || 0}</h2></div><span class="tiny-note">Empates: nova rolagem automática</span></div>
        <div class="combat-order">${renderCombatOrder(combatants)}</div>
        <div class="combat-controls"><button class="button secondary" id="start-combat" ${runtime.role === "GM" ? "" : "disabled"}>Rolar iniciativa de todos</button><button class="button secondary" id="next-turn" ${runtime.role === "GM" ? "" : "disabled"}>Encerrar turno / próxima rodada</button></div>
        ${runtime.role !== "GM" ? `<p class="subtle">O mestre controla a iniciativa e avança os turnos. Ações individuais podem ser roladas abaixo.</p>` : ""}
        <div class="section-heading"><div><span class="section-kicker">AÇÃO DO TURNO</span><h2>Resolver ação</h2></div></div>
        ${combatants.length < 2 ? `<div class="empty-state"><span>Vínculo necessário</span><p>Vincule ao menos dois Characters e preencha seus perfis de combate na aba Ficha.</p></div>` : `<div class="form-grid combat-form"><label class="field"><span>Quem age</span><select id="combat-actor">${combatants.map((entry) => `<option value="${htmlEscape(entry.item.id)}" ${entry.item.id === runtime.combatActorId ? "selected" : ""}>${htmlEscape(entry.sheet.name || entry.item.name)} · ${actorTypeLabel(entry.sheet.actorType)}</option>`).join("")}</select></label><label class="field"><span>Alvo</span><select id="combat-target">${targets.map((entry) => `<option value="${htmlEscape(entry.item.id)}" ${entry.item.id === runtime.combatTargetId ? "selected" : ""}>${htmlEscape(entry.sheet.name || entry.item.name)} · ${actorTypeLabel(entry.sheet.actorType)}</option>`).join("")}</select></label><label class="field"><span>Ação</span><select id="combat-action"><option value="attack">Ataque</option><option value="help">Ajuda</option>${combatActor?.sheet.actorType === "enemy" ? `<option value="enemy-attack">Ataque inimigo (alvo tenta Autodefesa)</option>` : ""}</select></label><label class="field"><span>Arma / ataque</span><select id="combat-weapon">${renderWeaponOptions(combatActor?.sheet)}</select></label><label class="field"><span>MS aleatório: quantidade de D6 para Ajuda</span><select id="help-dice">${[1,2,3,4,5,6].map((count) => `<option value="${count}">${count}D6</option>`).join("")}</select></label><label class="field"><span>Efeito da Ajuda</span><select id="help-effect"><option value="protect">Proteção: reduz próximo dano em 1D6</option><option value="heal">Cura: recupera 1D6 VIT</option><option value="support">Apoio: reduz ND do inimigo em 1</option></select></label></div><div class="combat-controls"><button class="button primary" id="resolve-action">Rolar e resolver ação</button></div>`}
        <div class="section-heading result-heading"><div><span class="section-kicker">MESA</span><h2>Registro do combate</h2></div></div>
        <div class="combat-log">${renderCombatLog()}</div>
      </section>
      <section class="tab-panel ${runtime.openTab === "card" ? "active" : ""}" data-panel="card">
        <div class="section-heading"><div><span class="section-kicker">PRÉVIA</span><h2>Carta no Character</h2></div></div>
        <p class="subtle">Selecione um Character na cena e use o botão “Vincular selecionado”. Depois, o menu do próprio Character abre esta carta durante o jogo.</p>
        <div class="card-preview"><article class="character-card">${cardMarkup(runtime.sheet, record, selected)}</article></div>
      </section>
      <footer class="footer-note">Animadversio · Bubô · Criação de SrBubolisco · v0.2.0</footer>
    </div>`;

  if (runtime.sheet.actorType === "enemy") {
    document.querySelector('[data-field="resources.SAN"]')?.closest("label")?.remove();
    document.querySelector('[data-visible="SAN"]')?.closest("label")?.remove();
  }
  bindEvents();
}

function cardMarkup(sheet, record, item) {
  return `<header class="card-header"><div class="system-logo-frame card-logo-frame"><img class="system-logo" src="./logo-animadversio.svg" alt="Logo de Animadversio" /></div><div><p class="eyebrow">ANIMADVERSIO · ${htmlEscape(sheet.archetype || "PERSONAGEM")}</p><h1>${htmlEscape(sheet.name || item?.name || "Novo personagem")}</h1><p>${htmlEscape(sheet.playerName || record.ownerName || "")}</p></div></header><div class="card-tags">${sheet.race ? `<span class="chip">${htmlEscape(sheet.race)}</span>` : ""}${sheet.level ? `<span class="chip">Nível ${htmlEscape(sheet.level)}</span>` : ""}</div>${getCardStats(sheet, true)}<footer>Resumo público da ficha</footer>`;
}

function renderRollList() {
  if (!runtime.rolls.length) return `<div class="empty-state"><span>2D6</span><p>As rolagens feitas aqui aparecem neste painel.</p></div>`;
  return runtime.rolls.slice(0, 12).map((roll) => `<article class="roll-result ${roll.success ? "success" : "failure"}"><div><strong>${htmlEscape(roll.characterName)} · ${htmlEscape(roll.action)}</strong><small>${htmlEscape(roll.playerName)} · ${htmlEscape(roll.time)}</small></div><div class="roll-total"><span>${roll.die1} + ${roll.die2} + ${roll.attributeValue} + ${roll.modifier}</span><strong>${roll.total}</strong><small>${roll.success ? `Sucesso · MS ${roll.target}` : `Abaixo do MS ${roll.target}`}</small></div></article>`).join("");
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

function bindEvents() {
  document.querySelectorAll("[data-tab]").forEach((button) => button.addEventListener("click", () => {
    runtime.openTab = button.dataset.tab;
    document.querySelectorAll("[data-tab]").forEach((tab) => tab.classList.toggle("active", tab === button));
    document.querySelectorAll("[data-panel]").forEach((panel) => panel.classList.toggle("active", panel.dataset.panel === button.dataset.tab));
  }));

  document.querySelectorAll("[data-field]").forEach((input) => input.addEventListener("input", () => {
    if (runtime.record?.ownerPlayerId && !canEdit()) { render(); return; }
    const [group, key] = input.dataset.field.split(".");
    if (input.dataset.field === "weaponsText") runtime.sheet.weapons = parseWeapons(input.value);
    else if (input.dataset.field === "attacksText") runtime.sheet.enemyAttacks = parseEnemyAttacks(input.value);
    else if (key) runtime.sheet[group][key] = input.value;
    else runtime.sheet[group] = input.value;
    scheduleSave();
  }));

  document.querySelectorAll("[data-condition]").forEach((input) => input.addEventListener("change", () => {
    if (runtime.record?.ownerPlayerId && !canEdit()) { render(); return; }
    const condition = input.dataset.condition;
    runtime.sheet.conditions = input.checked
      ? [...new Set([...runtime.sheet.conditions, condition])]
      : runtime.sheet.conditions.filter((entry) => entry !== condition);
    scheduleSave();
  }));

  document.querySelectorAll("[data-visible]").forEach((input) => input.addEventListener("change", () => {
    if (runtime.record?.ownerPlayerId && !canEdit()) { render(); return; }
    const key = input.dataset.visible;
    runtime.sheet.visible = input.checked
      ? [...new Set([...runtime.sheet.visible, key])]
      : runtime.sheet.visible.filter((entry) => entry !== key);
    scheduleSave();
  }));

  document.querySelector("#target")?.addEventListener("input", (event) => { runtime.target = event.target.value; });
  document.querySelector("#modifier")?.addEventListener("input", (event) => {
    if (runtime.record?.ownerPlayerId && !canEdit()) { render(); return; }
    runtime.sheet.modifier = event.target.value;
    scheduleSave();
  });
  document.querySelector("#owner-select")?.addEventListener("change", async (event) => {
    if (runtime.record) {
      runtime.record.ownerPlayerId = event.target.value;
      const owner = runtime.players.find((person) => person.id === event.target.value) || (event.target.value === runtime.playerId ? { name: runtime.playerName } : null);
      runtime.record.ownerName = owner?.name || "";
      await saveCurrentRecord();
      render();
    }
  });
  document.querySelector("#link-character")?.addEventListener("click", linkSelectedCharacter);
  document.querySelectorAll("[data-roll]").forEach((button) => button.addEventListener("click", () => performRoll(Number(button.dataset.roll))));
  document.querySelector("#clear-rolls")?.addEventListener("click", () => { runtime.rolls = []; render(); });
  document.querySelector("#start-combat")?.addEventListener("click", startCombatRound);
  document.querySelector("#next-turn")?.addEventListener("click", advanceCombat);
  document.querySelector("#combat-actor")?.addEventListener("change", (event) => { runtime.combatActorId = event.target.value; render(); });
  document.querySelector("#combat-target")?.addEventListener("change", (event) => { runtime.combatTargetId = event.target.value; });
  const combatActionSelect = document.querySelector("#combat-action");
  if (combatActionSelect && combatActionSelect.querySelector('option[value="enemy-attack"]') === null) {
    const defenseOption = document.createElement("option");
    defenseOption.value = "autodefense";
    defenseOption.textContent = "Autodefesa";
    combatActionSelect.insertBefore(defenseOption, combatActionSelect.querySelector('option[value="help"]'));
  }
  const selectedActorId = document.querySelector("#combat-actor")?.value;
  const selectedCombatant = getCombatants().find((entry) => entry.item.id === selectedActorId);
  if (combatActionSelect && selectedCombatant?.sheet.actorType === "enemy") {
    combatActionSelect.value = "enemy-attack";
    combatActionSelect.querySelector('option[value="help"]')?.remove();
    combatActionSelect.querySelector('option[value="attack"]')?.remove();
  }
  if (combatActionSelect && !document.querySelector("#defense-story")) {
    const story = document.createElement("select");
    story.id = "defense-story";
    story.innerHTML = "<option>Esquiva</option><option>Defesa</option><option>Fuga</option>";
    const label = document.createElement("label");
    label.className = "field";
    label.innerHTML = "<span>Narração da Autodefesa</span>";
    label.append(story);
    combatActionSelect.parentElement.parentElement.append(label);
  }
  document.querySelector("#resolve-action")?.addEventListener("click", resolveCombatAction);
}

function scheduleSave() {
  window.clearTimeout(runtime.dirtyTimer);
  runtime.dirtyTimer = window.setTimeout(async () => {
    await saveCurrentRecord();
    const preview = document.querySelector(".card-preview .character-card");
    if (preview) preview.innerHTML = cardMarkup(runtime.sheet, activeRecord(), runtime.items.find((item) => item.id === runtime.selectedItemId));
  }, 450);
}

async function saveCurrentRecord() {
  if (!runtime.inOwlbear || !runtime.selectedItemId || (!runtime.record?.linked && !runtime.record?.ownerPlayerId)) {
    runtime.record = { ...(runtime.record || {}), sheet: structuredClone(runtime.sheet) };
    localStorage.setItem(LOCAL_KEY, JSON.stringify(runtime.record));
    return;
  }
  const selected = runtime.items.find((item) => item.id === runtime.selectedItemId);
  if (!selected) return;
  const sheet = normalizeSheet(runtime.sheet);
  const record = {
    ...(selected.metadata?.[META_KEY] || runtime.record || {}),
    sheet: structuredClone(sheet),
  };
  await OBR.scene.items.updateItems([selected], (items) => {
    for (const item of items) {
      item.metadata = item.metadata || {};
      item.metadata[META_KEY] = record;
      applyCharacterLabel(item, sheet);
    }
  });
  runtime.record = record;
  await refreshItems();
}

async function saveSheetForItem(itemId, sourceSheet, recordPatch = {}) {
  const selected = runtime.items.find((item) => item.id === itemId);
  if (!selected || !runtime.inOwlbear) return;
  const sheet = normalizeSheet(sourceSheet);
  const record = { ...(selected.metadata?.[META_KEY] || {}), ...recordPatch, linked: true, sheet: structuredClone(sheet) };
  await OBR.scene.items.updateItems([selected], (items) => {
    for (const item of items) {
      item.metadata = item.metadata || {};
      item.metadata[META_KEY] = record;
      applyCharacterLabel(item, sheet);
    }
  });
  if (itemId === runtime.selectedItemId) runtime.record = record;
  await refreshItems();
}

function applyCharacterLabel(item, sheet) {
  if (item.layer !== "CHARACTER" || item.type !== "IMAGE") return;
  item.metadata = item.metadata || {};
  if (!item.metadata[LABEL_KEY]) {
    item.metadata[LABEL_KEY] = { text: item.text || null, textItemType: item.textItemType || null };
  }
  const vit = sheet.resources?.VIT;
  const san = sheet.actorType === "enemy" ? "" : sheet.resources?.SAN;
  const label = [`VIT ${vit === "" || vit === undefined ? "—" : vit}`, ...(san === "" || san === undefined ? [] : [`SAN ${san}`])].join(" · ");
  item.text = {
    type: "PLAIN",
    plainText: label,
    width: "AUTO",
    height: "AUTO",
    style: {
      fillColor: "#fff4df",
      fillOpacity: 1,
      strokeColor: "#171515",
      strokeOpacity: 1,
      strokeWidth: 3,
      textAlign: "CENTER",
      textAlignVertical: "MIDDLE",
      fontFamily: "Arial",
      fontSize: 12,
      fontWeight: 700,
      padding: 4,
    },
  };
  item.textItemType = "LABEL";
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
    runtime.notice = "O vínculo com Character só fica disponível dentro de uma sala do Owlbear Rodeo.";
    render();
    return;
  }
  const selection = await OBR.player.getSelection();
  if (!selection?.length) {
    runtime.notice = "Selecione um Character na cena antes de vincular a ficha.";
    render();
    return;
  }
  const item = runtime.items.find((candidate) => candidate.id === selection[0]);
  if (!item || item.layer !== "CHARACTER") {
    runtime.notice = "A seleção atual não é um Character. Clique no token de personagem e tente novamente.";
    render();
    return;
  }
  const existing = item.metadata?.[META_KEY];
  if (existing?.ownerPlayerId && existing.ownerPlayerId !== runtime.playerId && runtime.role !== "GM") {
    runtime.notice = "Este Character já pertence a outro jogador. Peça ao mestre para alterar o vínculo.";
    render();
    return;
  }
  runtime.selectedItemId = item.id;
  runtime.sheet = structuredClone(existing?.sheet || runtime.sheet);
  const ownerId = runtime.role === "GM" ? document.querySelector("#owner-select")?.value || "" : runtime.playerId;
  const owner = runtime.players.find((person) => person.id === ownerId) || (ownerId === runtime.playerId ? { name: runtime.playerName } : null);
  runtime.record = {
    ...(existing || {}),
    linked: true,
    ownerPlayerId: ownerId,
    ownerName: owner?.name || "",
    sheet: structuredClone(runtime.sheet),
  };
  await OBR.scene.items.updateItems([item], (items) => {
    for (const character of items) {
      character.metadata = character.metadata || {};
      character.metadata[META_KEY] = runtime.record;
      applyCharacterLabel(character, runtime.sheet);
    }
  });
  runtime.notice = `Ficha vinculada ao Character “${item.name || runtime.sheet.name || "Personagem"}”.`;
  await refreshItems();
  render();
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

function rollDamageExpression(expression) {
  const normalized = String(expression || "1D6").replace(/\s+/g, "").toUpperCase();
  const parts = normalized.match(/[+-]?[^+-]+/g) || [];
  let total = 0;
  const detail = [];
  for (const part of parts) {
    const sign = part.startsWith("-") ? -1 : 1;
    const term = part.replace(/^[+-]/, "");
    const dice = term.match(/^(\d*)D(\d+)$/);
    if (dice) {
      const count = Number(dice[1] || 1);
      const rolled = rollDice(count, Number(dice[2]));
      total += sign * rolled.total;
      detail.push(`${sign < 0 ? "-" : ""}${rolled.dice.join("+")}`);
    } else if (/^\d+(\.\d+)?$/.test(term)) {
      total += sign * Number(term);
      detail.push(`${sign < 0 ? "-" : "+"}${term}`);
    } else {
      throw new Error(`Dano inválido: “${expression}”. Use, por exemplo, 1D6+9.`);
    }
  }
  return { total, detail: detail.join(" ") };
}

async function readCombatState() {
  if (!runtime.inOwlbear) return runtime.combatState;
  const metadata = await OBR.scene.getMetadata();
  runtime.combatState = { round: 0, currentIndex: 0, order: [], log: [], ...(metadata?.[COMBAT_KEY] || {}) };
  return runtime.combatState;
}

async function writeCombatState(state) {
  runtime.combatState = state;
  if (runtime.inOwlbear) await OBR.scene.setMetadata({ [COMBAT_KEY]: state });
  render();
}

function combatLog(state, message) {
  state.log = [message, ...(state.log || [])].slice(0, 40);
}

function initiativeBonus(sheet) {
  return Number(sheet.actorType === "enemy" ? sheet.combat.nd : sheet.combat.hdc) || 0;
}

async function startCombatRound() {
  if (runtime.role !== "GM" || !runtime.inOwlbear) return;
  const combatants = getCombatants();
  if (!combatants.length) {
    runtime.notice = "Vincule Characters e preencha HDC ou ND antes de rolar a iniciativa.";
    render();
    return;
  }
  const state = await readCombatState();
  let order = combatants.map(({ item, sheet }) => {
    const die = randomD6();
    const bonus = initiativeBonus(sheet);
    return { itemId: item.id, die, bonus, total: die + bonus, skipped: false, actionsUsed: 0 };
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

async function advanceCombat() {
  if (runtime.role !== "GM" || !runtime.combatState.order?.length) return;
  const state = await readCombatState();
  const combatants = getCombatants();
  let nextIndex = Number(state.currentIndex) + 1;
  while (nextIndex < state.order.length) {
    const entry = state.order[nextIndex];
    const combatant = combatants.find((candidate) => candidate.item.id === entry.itemId);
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
  await startCombatRound();
}

async function spendExe(combatant, amount, logState) {
  const current = Number(combatant.sheet.resources.EXE);
  if (!Number.isFinite(current) || current < amount) {
    runtime.notice = `${combatant.sheet.name || combatant.item.name} precisa ter ao menos ${amount} EXE para esta ação.`;
    render();
    return null;
  }
  combatant.sheet.resources.EXE = String(current - amount);
  await saveSheetForItem(combatant.item.id, combatant.sheet);
  combatLog(logState, `${combatant.sheet.name || combatant.item.name} gastou ${amount} EXE; restam ${combatant.sheet.resources.EXE}.`);
  return combatant;
}

async function resolveCombatAction() {
  if (!runtime.inOwlbear) {
    runtime.notice = "As ações de combate automáticas ficam disponíveis dentro da sala do Owlbear.";
    render();
    return;
  }
  const state = await readCombatState();
  const combatants = getCombatants();
  const actor = combatants.find((entry) => entry.item.id === document.querySelector("#combat-actor")?.value);
  const target = combatants.find((entry) => entry.item.id === document.querySelector("#combat-target")?.value);
  const actionType = document.querySelector("#combat-action")?.value || "attack";
  if (!actor || !target) return;
  if (!state.order?.length) {
    runtime.notice = "O mestre precisa rolar a iniciativa antes de começar as ações de combate.";
    render();
    return;
  }
  if (state.order?.length && state.order[state.currentIndex]?.itemId !== actor.item.id) {
    runtime.notice = "Só o personagem que está no turno atual pode agir. O mestre pode avançar a ordem dos turnos.";
    render();
    return;
  }
  if (runtime.role !== "GM" && (actor.sheet.actorType === "enemy" || actor.record.ownerPlayerId !== runtime.playerId)) {
    runtime.notice = "Você só pode resolver ações do seu próprio personagem. O mestre controla inimigos e NPCs sem jogador vinculado.";
    render();
    return;
  }
  const turnEntry = state.order[state.currentIndex];
  const usingExtraAttack = Number(turnEntry.actionsUsed) > 0 && actionType === "attack" && Number(actor.sheet.combat.pendingAttack) > 0 && Number(actor.sheet.combat.pendingAttackRound) <= Number(state.round);
  if (Number(turnEntry.actionsUsed) > 0 && !usingExtraAttack) {
    runtime.notice = "Este personagem já realizou sua ação nesta rodada. O mestre pode avançar para o próximo turno.";
    render();
    return;
  }
  try {
    let result;
    if (actionType === "enemy-attack") result = await resolveEnemyAttack(actor, target, state, combatants);
    else if (actionType === "help") result = await resolveHelp(actor, target, state);
    else if (actionType === "autodefense") result = await resolveAutodefense(actor, target, state);
    else result = await resolvePlayerAttack(actor, target, state);
    if (result === false) return;
    if (usingExtraAttack) {
      actor.sheet.combat.pendingAttack -= 1;
      if (!actor.sheet.combat.pendingAttack) actor.sheet.combat.pendingAttackRound = 0;
      await saveSheetForItem(actor.item.id, actor.sheet);
    }
    turnEntry.actionsUsed = Number(turnEntry.actionsUsed) + 1;
    runtime.notice = "Ação resolvida; ficha e valores atuais foram atualizados.";
    await writeCombatState(state);
  } catch (error) {
    runtime.notice = error.message || "Não foi possível resolver esta ação.";
    render();
  }
}

function currentMS(enemy) {
  const baseND = Number(enemy.sheet.combat.nd);
  if (!Number.isFinite(baseND) || baseND <= 0) throw new Error("Preencha o ND do inimigo na aba Ficha para calcular a MS (ND × 3).");
  const reduction = Number(enemy.sheet.combat.pendingND) || 0;
  return Math.max(0, baseND - reduction) * 3;
}

function rollActionCheck(combatant, attribute, target) {
  const dice = rollDice(2);
  const attributeValue = Number(combatant.sheet.attributes[attribute]) || 0;
  const modifier = Number(combatant.sheet.modifier) || 0;
  const total = dice.total + attributeValue + modifier;
  return { dice, attributeValue, modifier, total, target, success: total >= target };
}

async function resolveAutodefense(actor, target, state) {
  if (actor.sheet.actorType === "enemy" || target.sheet.actorType !== "enemy") throw new Error("Autodefesa usa Destreza contra a MS de um inimigo.");
  const ms = currentMS(target);
  const paid = await spendExe(actor, 2, state);
  if (!paid) return false;
  if (Number(target.sheet.combat.pendingND) > 0) {
    target.sheet.combat.pendingND = 0;
    await saveSheetForItem(target.item.id, target.sheet);
  }
  const check = rollActionCheck(actor, "DES", ms);
  const story = document.querySelector("#defense-story")?.value || "Esquiva";
  combatLog(state, `${actor.sheet.name || actor.item.name} escolhe ${story} e faz Autodefesa: 2D6 (${check.dice.dice.join("+")}) + DES ${check.attributeValue} + MOD ${check.modifier} = ${check.total} contra MS ${ms}: ${check.success ? "sucesso" : "falha"}.`);
  if (check.success) applyDefenseBonuses(actor, check, state, Number(state.round) + (state.order?.[state.currentIndex]?.itemId === actor.item.id ? 1 : 0));
  await saveSheetForItem(actor.item.id, actor.sheet);
}

function applyDefenseBonuses(actor, check, state, readyRound) {
  if (check.total >= 12) {
    actor.sheet.combat.pendingAttack = Math.max(1, Number(actor.sheet.combat.pendingAttack) || 0);
    actor.sheet.combat.pendingAttackRound = Math.max(Number(actor.sheet.combat.pendingAttackRound) || 0, readyRound);
    combatLog(state, "Bônus da ficha: ganha um ataque extra no próximo turno.");
  }
  if (check.total >= 15) {
    const extra = rollDice(2).total;
    actor.sheet.combat.bonusTDP = Math.max(Number(actor.sheet.combat.bonusTDP) || 0, extra);
    combatLog(state, `Bônus da ficha: ganha ${extra} TDP temporário no próximo dano recebido.`);
  }
  if (check.total >= 18) {
    const die = randomD6();
    actor.sheet.combat.pendingDdc = die;
    combatLog(state, `Bônus da ficha: resultado ${die} no próximo DDC.`);
  }
}

async function resolvePlayerAttack(actor, target, state) {
  if (target.sheet.actorType !== "enemy") throw new Error("Ataques de jogador ou aliado devem ter um inimigo como alvo.");
  if (target.sheet.resources.VIT === "") throw new Error("Preencha a VIT atual do alvo antes de aplicar dano.");
  const ms = currentMS(target);
  if (Number(target.sheet.combat.pendingND) > 0) {
    target.sheet.combat.pendingND = 0;
    await saveSheetForItem(target.item.id, target.sheet);
  }
  const check = rollActionCheck(actor, "VIG", ms);
  combatLog(state, `${actor.sheet.name || actor.item.name} ataca ${target.sheet.name || target.item.name}: 2D6 (${check.dice.dice.join("+")}) + VIG ${check.attributeValue} + MOD ${check.modifier} = ${check.total} contra MS ${ms}: ${check.success ? "acerto" : "errou"}.`);
  if (!check.success) return;
  const weaponIndex = Number(document.querySelector("#combat-weapon")?.value) || 0;
  const weapon = actor.sheet.weapons[weaponIndex] || { name: "Dano manual", damage: "1D6" };
  const location = randomD6();
  let damage = rollDamageExpression(weapon.damage);
  const modifier = Number(actor.sheet.modifier) || 0;
  const protection = Math.max(0, (Number(target.sheet.resources.TDP) || 0) - (Number(target.sheet.combat.pendingTDP) || 0) + (Number(target.sheet.combat.bonusTDP) || 0) + (Number(target.sheet.combat.pendingReduction) || 0));
  let finalDamage = Math.max(0, damage.total + modifier - protection);
  let description = `${weapon.name}: ${damage.detail} (${damage.total}) + MOD ${modifier} − TDP ${protection}`;
  const pendingDamage = Number(actor.sheet.combat.pendingDamage) || 0;
  if (pendingDamage) {
    finalDamage += pendingDamage;
    actor.sheet.combat.pendingDamage = 0;
    description += `; bônus de Ajuda +${pendingDamage}`;
  }
  if (location === 1) { finalDamage *= 2; description += "; cabeça: dano final dobrado"; }
  if (location === 2) {
    const extra = rollDice(1);
    finalDamage += extra.total;
    description += `; tórax: +${extra.total} (1D6)`;
  }
  if (check.total >= 15) {
    const extra = rollDice(1);
    finalDamage += extra.total;
    description += `; bônus de ataque: +${extra.total} (1D6)`;
  }
  if (check.total >= 12) {
    finalDamage *= 3;
    description += "; bônus de ataque: dano final triplicado";
  }
  if (check.total >= 18) {
    target.sheet.combat.pendingSkip = Math.max(1, Number(target.sheet.combat.pendingSkip) || 0);
    description += "; crítico: alvo perde o próximo turno";
  }
  if (location === 3 || location === 4) {
    target.sheet.combat.pendingND = Math.max(1, Number(target.sheet.combat.pendingND) || 0);
    description += "; braço: ND reduzido em 1 no próximo ataque recebido";
  }
  if (location === 5 || location === 6) {
    target.sheet.combat.pendingSkip = Math.max(1, Number(target.sheet.combat.pendingSkip) || 0);
    description += "; perna: alvo perde o próximo turno";
  }
  target.sheet.combat.pendingTDP = 0;
  target.sheet.combat.bonusTDP = 0;
  target.sheet.combat.pendingReduction = 0;
  target.sheet.resources.VIT = String(Math.max(0, Number(target.sheet.resources.VIT) - finalDamage));
  await saveSheetForItem(target.item.id, target.sheet);
  combatLog(state, `SDL ${location} · ${["cabeça", "tórax", "braço esquerdo", "braço direito", "perna esquerda", "perna direita"][location - 1]}. ${description} = ${finalDamage} dano. VIT de ${target.sheet.name || target.item.name}: ${target.sheet.resources.VIT}.`);
}

async function resolveEnemyAttack(actor, target, state) {
  if (actor.sheet.actorType !== "enemy" || target.sheet.actorType === "enemy") throw new Error("Selecione um inimigo como quem age e um jogador ou aliado como alvo.");
  if (target.sheet.resources.VIT === "") throw new Error("Preencha a VIT atual do alvo antes de aplicar dano.");
  const attackIndex = Number(document.querySelector("#combat-weapon")?.value) || 0;
  const attack = actor.sheet.enemyAttacks[attackIndex] || { name: "Ataque", damage: "1D6", sanLoss: 0 };
  const ms = currentMS(actor);
  const exeSpent = await spendExe(target, 2, state);
  if (!exeSpent) return false;
  if (Number(actor.sheet.combat.pendingND) > 0) {
    actor.sheet.combat.pendingND = 0;
    await saveSheetForItem(actor.item.id, actor.sheet);
  }
  const defense = rollActionCheck(target, "DES", ms);
  const story = document.querySelector("#defense-story")?.value || "Esquiva";
  combatLog(state, `${actor.sheet.name || actor.item.name} usa ${attack.name} (${attack.damage}). ${target.sheet.name || target.item.name} escolhe ${story} e tenta Autodefesa: 2D6 (${defense.dice.dice.join("+")}) + DES ${defense.attributeValue} + MOD ${defense.modifier} = ${defense.total} contra MS ${ms}: ${defense.success ? "evitou o ataque" : "falhou"}.`);
  if (defense.success) {
    applyDefenseBonuses(target, defense, state, Number(state.round));
    await saveSheetForItem(target.item.id, target.sheet);
    return;
  }
  const location = randomD6();
  const damage = rollDamageExpression(attack.damage);
  const modifier = Number(actor.sheet.modifier) || 0;
  const protection = Math.max(0, (Number(target.sheet.resources.TDP) || 0) - (Number(target.sheet.combat.pendingTDP) || 0) + (Number(target.sheet.combat.bonusTDP) || 0) + (Number(target.sheet.combat.pendingReduction) || 0));
  let finalDamage = Math.max(0, damage.total + modifier - protection);
  let detail = `${damage.detail} (${damage.total}) + MOD ${modifier} − TDP ${protection}`;
  target.sheet.combat.pendingTDP = 0;
  target.sheet.combat.bonusTDP = 0;
  target.sheet.combat.pendingReduction = 0;
  if (location === 1) { finalDamage *= 2; detail += "; cabeça: dano final dobrado"; }
  if (location === 2) { const extra = rollDice(1); finalDamage += extra.total; detail += `; tórax: +${extra.total}`; }
  if (location === 3 || location === 4) {
    target.sheet.combat.pendingTDP = 1;
    detail += "; braço: TDP reduzido em 1 no próximo ataque recebido";
  }
  if (location === 5 || location === 6) {
    target.sheet.combat.pendingSkip = Math.max(1, Number(target.sheet.combat.pendingSkip) || 0);
    detail += "; perna: alvo perde o próximo turno";
  }
  target.sheet.resources.VIT = String(Math.max(0, Number(target.sheet.resources.VIT) - finalDamage));
  const sanLoss = Math.max(0, Number(attack.sanLoss) || 0);
  if (sanLoss && target.sheet.resources.SAN !== "") target.sheet.resources.SAN = String(Math.max(0, Number(target.sheet.resources.SAN) - sanLoss));
  await saveSheetForItem(target.item.id, target.sheet);
  combatLog(state, `SDL ${location} · ${["cabeça", "tórax", "braço esquerdo", "braço direito", "perna esquerda", "perna direita"][location - 1]}. ${detail} = ${finalDamage} dano; SAN −${sanLoss}. VIT/SAN de ${target.sheet.name || target.item.name}: ${target.sheet.resources.VIT}/${target.sheet.resources.SAN || "—"}.`);
}

async function resolveHelp(actor, target, state) {
  if (actor.sheet.actorType === "enemy") throw new Error("Ajuda é uma ação de jogador ou aliado.");
  if (actor.sheet.resources.EXE === "") throw new Error("Preencha a reserva de EXE do personagem.");
  const effect = document.querySelector("#help-effect")?.value || "protect";
  if (effect === "support" && target.sheet.actorType !== "enemy") throw new Error("Para Apoio, escolha um inimigo como alvo.");
  if (effect !== "support" && target.sheet.actorType === "enemy") throw new Error("Proteção e cura devem ter um jogador ou aliado como alvo.");
  if (effect === "heal" && target.sheet.resources.VIT === "") throw new Error("Preencha a VIT do aliado para aplicar a cura.");
  const paid = await spendExe(actor, 3, state);
  if (!paid) return false;
  const count = Number(document.querySelector("#help-dice")?.value) || 1;
  const msRoll = rollDice(count);
  const dice = rollDice(2);
  const attributeValue = Number(actor.sheet.attributes.IND) || 0;
  const modifier = Number(actor.sheet.modifier) || 0;
  const total = dice.total + attributeValue + modifier;
  combatLog(state, `${actor.sheet.name || actor.item.name} tenta Ajuda: 2D6 (${dice.dice.join("+")}) + IND ${attributeValue} + MOD ${modifier} = ${total}; MS aleatória ${count}D6 (${msRoll.dice.join("+")}) = ${msRoll.total}: ${total >= msRoll.total ? "sucesso" : "falhou"}.`);
  if (total < msRoll.total) return;
  if (effect === "heal") {
    const healing = rollDice(1).total;
    target.sheet.resources.VIT = String(Number(target.sheet.resources.VIT) + healing);
    combatLog(state, `${target.sheet.name || target.item.name} recuperou ${healing} VIT.`);
  } else if (effect === "support") {
    target.sheet.combat.pendingND = Math.max(1, Number(target.sheet.combat.pendingND) || 0);
    combatLog(state, `${target.sheet.name || target.item.name} fica com ND reduzido em 1 para o próximo ataque recebido.`);
  } else {
    const reduction = rollDice(1).total;
    target.sheet.combat.pendingReduction = (Number(target.sheet.combat.pendingReduction) || 0) + reduction;
    combatLog(state, `${target.sheet.name || target.item.name} recebe proteção de ${reduction} contra o próximo dano.`);
  }
  if (total >= 12 && target.sheet.actorType !== "enemy") {
    const bonus = rollDice(2).total;
    target.sheet.combat.pendingDamage = (Number(target.sheet.combat.pendingDamage) || 0) + bonus;
    combatLog(state, `Bônus de Ajuda: +${bonus} de dano final no próximo ataque de ${target.sheet.name || target.item.name}.`);
  }
  if (total >= 15 && target.sheet.resources.VIT !== "") {
    const healing = rollDice(1).total;
    target.sheet.resources.VIT = String(Number(target.sheet.resources.VIT) + healing);
    combatLog(state, `Bônus de Ajuda: ${target.sheet.name || target.item.name} recuperou mais ${healing} VIT.`);
  }
  if (total >= 18) {
    const reduction = rollDice(1).total;
    target.sheet.combat.pendingReduction = (Number(target.sheet.combat.pendingReduction) || 0) + reduction;
    combatLog(state, `Bônus de Ajuda: proteção adicional de ${reduction} no próximo dano.`);
  }
  await saveSheetForItem(target.item.id, target.sheet);
}

async function performRoll(actionIndex) {
  const action = ACTIONS[actionIndex];
  const die1 = randomD6();
  const die2 = randomD6();
  const attributeValue = Number(runtime.sheet.attributes[action.attribute]) || 0;
  const modifier = Number(runtime.sheet.modifier) || 0;
  const target = Number(runtime.target) || 0;
  const total = die1 + die2 + attributeValue + modifier;
  const roll = {
    die1,
    die2,
    attributeValue,
    modifier,
    total,
    target,
    success: total >= target,
    action: action.name,
    characterName: runtime.sheet.name || "Personagem sem nome",
    playerName: runtime.playerName,
    time: new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(new Date()),
  };
  runtime.rolls.unshift(roll);
  const resultNode = document.querySelector("#roll-results");
  if (resultNode) resultNode.innerHTML = renderRollList();
  if (runtime.inOwlbear) {
    await OBR.broadcast.sendMessage(BROADCAST_CHANNEL, roll, { destination: "REMOTE" });
  }
}

async function setupOwlbear() {
  if (!OBR.isAvailable) {
    runtime.startupStep = "abrindo a prévia local";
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
  runtime.playerName = (await OBR.player.getName()) || "Jogador";
  runtime.startupStep = "lendo os jogadores da sala";
  runtime.players = await OBR.party.getPlayers();
  runtime.startupStep = "lendo os personagens da cena";
  await refreshItems();

  const query = new URLSearchParams(window.location.search);
  const cardId = query.get("itemId");
  const requestedAction = query.get("action");
  runtime.openTab = requestedAction === "roll" ? "rolls" : ["attack", "initiative"].includes(requestedAction) ? "combat" : "sheet";
  if (cardId) runtime.combatActorId = cardId;
  if (cardId) {
    runtime.selectedItemId = cardId;
  } else {
    const owned = runtime.items.find((item) => item.layer === "CHARACTER" && item.metadata?.[META_KEY]?.ownerPlayerId === runtime.playerId);
    const selection = await OBR.player.getSelection();
    const selected = runtime.items.find((item) => item.id === selection?.[0] && item.layer === "CHARACTER");
    const active = runtime.role === "GM" ? selected || owned : owned || selected;
    if (active) runtime.selectedItemId = active.id;
  }
  const current = runtime.items.find((item) => item.id === runtime.selectedItemId);
  if (current?.metadata?.[META_KEY]) {
    runtime.record = current.metadata[META_KEY];
    runtime.sheet = normalizeSheet(runtime.record.sheet || blankSheet());
  } else if (!current) {
    runtime.record = null;
  }
  const sceneMetadata = await OBR.scene.getMetadata();
  runtime.combatState = { round: 0, currentIndex: 0, order: [], log: [], ...(sceneMetadata?.[COMBAT_KEY] || {}) };

  const publicBase = new URL(import.meta.env.BASE_URL, window.location.href);
  const iconUrl = new URL("Animadversio.webp", publicBase).href;
  if (!cardId) {
    runtime.startupStep = "preparando as opções dos personagens";
    try {
      try { await OBR.contextMenu.remove(`${EXTENSION_ID}/character-menu`); } catch { /* remove o menu da versão anterior */ }
      const menuEntries = [
        { key: "card", label: "Abrir ficha Animadversio", mode: "card", role: ["GM", "PLAYER"] },
        { key: "roll", label: "Rolar Dados", action: "roll", role: ["GM", "PLAYER"] },
        { key: "initiative", label: "Rolar Iniciativa", action: "initiative", role: ["GM"] },
        { key: "attack", label: "Efetuar ataque", action: "attack", role: ["GM", "PLAYER"] },
      ];
      for (const entry of menuEntries) {
        const id = `${EXTENSION_ID}/menu/${entry.key}`;
        try { await OBR.contextMenu.remove(id); } catch { /* primeiro registro */ }
        await OBR.contextMenu.create({
          id,
          icons: [{ icon: iconUrl, label: entry.label, filter: { roles: entry.role, every: [{ key: "layer", value: "CHARACTER" }] } }],
          onClick(context, elementId) {
            const character = context.items.find((item) => item.layer === "CHARACTER");
            if (!character) return;
            if (entry.action === "initiative") void startCombatRound();
            const path = entry.mode === "card"
              ? `index.html?mode=card&itemId=${encodeURIComponent(character.id)}`
              : `index.html?action=${entry.action}&itemId=${encodeURIComponent(character.id)}`;
            const popoverId = `${EXTENSION_ID}/${entry.key}/${character.id}`;
            OBR.popover.open({
              id: popoverId,
              url: new URL(path, publicBase).href,
              width: entry.key === "card" ? 320 : 520,
              height: entry.key === "card" ? 420 : 720,
              anchorElementId: elementId,
            });
          },
        });
      }
    } catch (error) {
      console.warn("O menu das cartas não pôde ser preparado", error);
      runtime.notice = "A ficha abriu, mas as opções do menu do Character não puderam ser preparadas.";
    }
  }

  runtime.startupStep = "finalizando a tela da ficha";
  OBR.scene.items.onChange((items) => {
    runtime.items = items;
    const item = items.find((candidate) => candidate.id === runtime.selectedItemId);
    if (item?.metadata?.[META_KEY]) {
      runtime.record = item.metadata[META_KEY];
      runtime.sheet = normalizeSheet(runtime.record.sheet || blankSheet());
    }
  });
  OBR.scene.onMetadataChange((metadata) => {
    if (metadata?.[COMBAT_KEY]) {
      runtime.combatState = { round: 0, currentIndex: 0, order: [], log: [], ...metadata[COMBAT_KEY] };
      if (runtime.openTab === "combat") render();
    }
  });
  OBR.broadcast.onMessage(BROADCAST_CHANNEL, ({ data }) => {
    if (!data?.action || !Number.isFinite(data.total)) return;
    runtime.rolls.unshift({ ...data, time: data.time || "na mesa" });
    const resultNode = document.querySelector("#roll-results");
    if (resultNode) resultNode.innerHTML = renderRollList();
  });
  render();
}

renderStartupLoading();

let startupStarted = false;
let startupFinished = false;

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
