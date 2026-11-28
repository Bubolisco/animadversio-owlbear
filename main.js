import OBR from "@owlbear-rodeo/sdk";
import "./style.css";

const EXTENSION_ID = "com.animadversio.owlbear";
const META_KEY = `${EXTENSION_ID}/character`;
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
  attributes: Object.fromEntries(ATTRIBUTES.map(([key]) => [key, ""])),
  resources: Object.fromEntries(RESOURCES.map(([key]) => [key, ""])),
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
  notice: "",
  startupStep: "preparando a extensão",
};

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

function getCardStats(sheet, visibleOnly = false) {
  const visible = new Set(sheet.visible || []);
  const sections = [];
  if (!visibleOnly || visible.has("attributes")) {
    sections.push(`<section class="card-section"><h3>Atributos</h3><div class="mini-grid">${ATTRIBUTES.map(([key, label]) => `<div><span>${label}</span><strong>${htmlEscape(sheet.attributes?.[key] || "—")}</strong></div>`).join("")}</div></section>`);
  }
  const resourceSections = RESOURCES.filter(([key]) => (!visibleOnly || visible.has(key)) && sheet.resources?.[key] !== "");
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
  const disabled = editable ? "" : "disabled";
  const status = runtime.inOwlbear
    ? `${runtime.role === "GM" ? "Mestre" : "Jogador"} · ${htmlEscape(runtime.playerName)}`
    : "Prévia local · abra no Owlbear para sincronizar com a mesa";

  app.innerHTML = `
    <div class="shell">
      <header class="topbar"><div class="brand"><div class="system-logo-frame"><img class="system-logo" src="./logo-animadversio.svg" alt="Logo de Animadversio" /></div><div><p class="eyebrow">SISTEMA DE RPG</p><h1>Animadversio</h1></div><div class="publisher-mark"><img src="./logo-bubo.svg" alt="Logo da Bubô" /><span>Bubô</span></div></div><div class="profile-pill">${status}</div></header>
      <div class="tabs" role="tablist"><button class="tab active" data-tab="sheet">Ficha</button><button class="tab" data-tab="rolls">Rolagens</button><button class="tab" data-tab="card">Carta</button></div>
      ${runtime.notice ? `<p class="notice">${htmlEscape(runtime.notice)}</p>` : ""}
      <section class="tab-panel active" data-panel="sheet">
        <div class="link-row"><div><span class="section-kicker">VÍNCULO COM A MESA</span><strong>${htmlEscape(activeName)}</strong></div><button class="button secondary" id="link-character" ${runtime.inOwlbear ? "" : "disabled"}>Vincular selecionado</button></div>
        ${runtime.inOwlbear && runtime.role === "GM" ? `<label class="field owner-field"><span>Jogador responsável</span><select id="owner-select"><option value="">Sem jogador vinculado</option>${playerOptions(record)}</select></label>` : ""}
        ${!editable ? `<p class="readonly-note">Esta ficha está vinculada a outro jogador. O mestre pode editar e trocar o vínculo.</p>` : ""}
        <div class="section-heading"><div><span class="section-kicker">IDENTIFICAÇÃO</span><h2>Personagem</h2></div><span class="tiny-note">Salvamento automático</span></div>
        <div class="form-grid identity-grid">${inputField("Nome do personagem", "name", runtime.sheet.name, { className: "wide" })}${inputField("Jogador(a)", "playerName", runtime.sheet.playerName)}${inputField("Arquétipo", "archetype", runtime.sheet.archetype)}${inputField("Raça", "race", runtime.sheet.race)}${inputField("Nível", "level", runtime.sheet.level, { type: "number", min: 1 })}</div>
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
      <section class="tab-panel" data-panel="rolls">
        <div class="section-heading roll-heading"><div><span class="section-kicker">ROLAGEM ANIMADVERSIO</span><h2>Ações rápidas</h2></div><div class="target-control"><label for="target">MS / alvo</label><input id="target" type="number" value="${htmlEscape(runtime.target)}" /></div></div>
        <label class="field modifier-field"><span>MOD aplicado às rolagens</span><input id="modifier" type="number" value="${htmlEscape(runtime.sheet.modifier)}" ${disabled} /></label>
        <p class="subtle">Cada botão rola 2D6 + atributo da ficha + MOD e compara com o MS informado.</p>
        <div class="roll-grid">${ACTIONS.map((action, index) => `<button class="roll-button" data-roll="${index}" ${disabled}><span class="roll-icon">2D6</span><span><strong>${action.name}</strong><small>${action.attribute} · ${action.note}</small></span><span class="arrow">↗</span></button>`).join("")}</div>
        <div class="section-heading result-heading"><div><span class="section-kicker">MESA</span><h2>Resultados recentes</h2></div><button class="text-button" id="clear-rolls">Limpar</button></div>
        <div class="roll-results" id="roll-results">${renderRollList()}</div>
      </section>
      <section class="tab-panel" data-panel="card">
        <div class="section-heading"><div><span class="section-kicker">PRÉVIA</span><h2>Carta no Character</h2></div></div>
        <p class="subtle">Selecione um Character na cena e use o botão “Vincular selecionado”. Depois, o menu do próprio Character abre esta carta durante o jogo.</p>
        <div class="card-preview"><article class="character-card">${cardMarkup(runtime.sheet, record, selected)}</article></div>
      </section>
      <footer class="footer-note">Animadversio · Bubô · Criação de SrBubolisco · versão inicial</footer>
    </div>`;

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
    document.querySelectorAll("[data-tab]").forEach((tab) => tab.classList.toggle("active", tab === button));
    document.querySelectorAll("[data-panel]").forEach((panel) => panel.classList.toggle("active", panel.dataset.panel === button.dataset.tab));
  }));

  document.querySelectorAll("[data-field]").forEach((input) => input.addEventListener("input", () => {
    const [group, key] = input.dataset.field.split(".");
    if (key) runtime.sheet[group][key] = input.value;
    else runtime.sheet[group] = input.value;
    scheduleSave();
  }));

  document.querySelectorAll("[data-condition]").forEach((input) => input.addEventListener("change", () => {
    const condition = input.dataset.condition;
    runtime.sheet.conditions = input.checked
      ? [...new Set([...runtime.sheet.conditions, condition])]
      : runtime.sheet.conditions.filter((entry) => entry !== condition);
    scheduleSave();
  }));

  document.querySelectorAll("[data-visible]").forEach((input) => input.addEventListener("change", () => {
    const key = input.dataset.visible;
    runtime.sheet.visible = input.checked
      ? [...new Set([...runtime.sheet.visible, key])]
      : runtime.sheet.visible.filter((entry) => entry !== key);
    scheduleSave();
  }));

  document.querySelector("#target")?.addEventListener("input", (event) => { runtime.target = event.target.value; });
  document.querySelector("#modifier")?.addEventListener("input", (event) => {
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
  const record = {
    ...(selected.metadata?.[META_KEY] || runtime.record || {}),
    sheet: structuredClone(runtime.sheet),
  };
  await OBR.scene.items.updateItems([selected], (items) => {
    for (const item of items) {
      item.metadata = item.metadata || {};
      item.metadata[META_KEY] = record;
    }
  });
  runtime.record = record;
  await refreshItems();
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
    runtime.sheet = runtime.record?.sheet || blankSheet();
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
    runtime.sheet = structuredClone(runtime.record.sheet || blankSheet());
  } else if (!current) {
    runtime.record = null;
  }

  const publicBase = new URL(import.meta.env.BASE_URL, window.location.href);
  const iconUrl = new URL("Animadversio.webp", publicBase).href;
  if (!cardId) {
    runtime.startupStep = "preparando o menu das cartas";
    try {
      await OBR.contextMenu.create({
        id: `${EXTENSION_ID}/character-menu`,
        icons: [{ icon: iconUrl, label: "Abrir ficha Animadversio", filter: { every: [{ key: "layer", value: "CHARACTER" }] } }],
        onClick(context, elementId) {
          const character = context.items.find((item) => item.layer === "CHARACTER");
          if (!character) return;
          const cardUrl = new URL(`index.html?mode=card&itemId=${encodeURIComponent(character.id)}`, publicBase).href;
          OBR.popover.open({
            id: `${EXTENSION_ID}/card/${character.id}`,
            url: cardUrl,
            width: 320,
            height: 420,
            anchorElementId: elementId,
          });
        },
      });
    } catch (error) {
      console.warn("O menu das cartas não pôde ser preparado", error);
      runtime.notice = "A ficha abriu, mas o menu da carta do Character não pôde ser preparado.";
    }
  }

  runtime.startupStep = "finalizando a tela da ficha";
  OBR.scene.items.onChange((items) => {
    runtime.items = items;
    const item = items.find((candidate) => candidate.id === runtime.selectedItemId);
    if (item?.metadata?.[META_KEY]) {
      runtime.record = item.metadata[META_KEY];
      runtime.sheet = structuredClone(runtime.record.sheet || blankSheet());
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
