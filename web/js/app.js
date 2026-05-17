import { loadAllData } from "./data-loader.js";
import { margin, marginLabel, primaryScore630, to630 } from "./score-convert.js";
import { simulateUnified } from "./admission-sim.js";
import { simulateQuota } from "./quota-sim.js";

const DEFAULT_VOLUNTEERS = [
  "szms",
  "szsy",
  "szgz",
  "hlzx",
  "bazx",
  "kxgd",
  "nfkd",
  "sdfs",
  "desy",
  "lcgz",
  "xazx",
  "hszx",
];

const DEFAULT_QUOTA = "nfkd";

let state = {
  data: null,
  volunteers: [...DEFAULT_VOLUNTEERS],
  quotaSchoolId: DEFAULT_QUOTA,
  hasQuota: true,
};

const els = {
  score: document.getElementById("estimate-score"),
  scoreVal: document.getElementById("estimate-score-val"),
  presetBtns: document.querySelectorAll("[data-preset]"),
  volunteerList: document.getElementById("volunteer-list"),
  schoolSelect: document.getElementById("add-school"),
  quotaSelect: document.getElementById("quota-school"),
  hasQuota: document.getElementById("has-quota"),
  simBtn: document.getElementById("sim-btn"),
  result: document.getElementById("sim-result"),
  exportBtn: document.getElementById("export-btn"),
  loadErr: document.getElementById("load-error"),
};

function renderVolunteers() {
  const { schoolMap, scoreMap2025 } = state.data;
  const est = Number(els.score.value);
  els.volunteerList.innerHTML = "";

  state.volunteers.forEach((id, index) => {
    const school = schoolMap.get(id);
    const rec = scoreMap2025.get(id);
    const line = rec ? primaryScore630(rec) : null;
    const m = margin(est, line);

    const li = document.createElement("li");
    li.className = "volunteer-item";
    li.draggable = true;
    li.dataset.index = String(index);

    li.innerHTML = `
      <span class="vol-index">${index + 1}</span>
      <div class="vol-body">
        <strong>${school?.name || id}</strong>
        <span class="vol-meta">2025住宿线(630): ${line ?? "—"} · ${marginLabel(m)}</span>
      </div>
    `;

    const actions = document.createElement("div");
    actions.className = "vol-actions";
    const up = document.createElement("button");
    up.type = "button";
    up.textContent = "↑";
    up.disabled = index === 0;
    up.onclick = () => moveVolunteer(index, -1);
    const down = document.createElement("button");
    down.type = "button";
    down.textContent = "↓";
    down.disabled = index === state.volunteers.length - 1;
    down.onclick = () => moveVolunteer(index, 1);
    const rm = document.createElement("button");
    rm.type = "button";
    rm.textContent = "×";
    rm.className = "danger";
    rm.onclick = () => removeVolunteer(index);
    actions.append(up, down, rm);
    li.appendChild(actions);

    li.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", String(index));
      li.classList.add("dragging");
    });
    li.addEventListener("dragend", () => li.classList.remove("dragging"));
    li.addEventListener("dragover", (e) => e.preventDefault());
    li.addEventListener("drop", (e) => {
      e.preventDefault();
      const from = Number(e.dataTransfer.getData("text/plain"));
      const to = index;
      if (from !== to) reorderVolunteer(from, to);
    });

    els.volunteerList.appendChild(li);
  });
}

function moveVolunteer(i, delta) {
  const j = i + delta;
  if (j < 0 || j >= state.volunteers.length) return;
  const arr = [...state.volunteers];
  [arr[i], arr[j]] = [arr[j], arr[i]];
  state.volunteers = arr;
  renderVolunteers();
}

function reorderVolunteer(from, to) {
  const arr = [...state.volunteers];
  const [item] = arr.splice(from, 1);
  arr.splice(to, 0, item);
  state.volunteers = arr;
  renderVolunteers();
}

function removeVolunteer(i) {
  state.volunteers = state.volunteers.filter((_, idx) => idx !== i);
  renderVolunteers();
}

function addSchool(id) {
  if (!id || state.volunteers.includes(id)) return;
  state.volunteers.push(id);
  renderVolunteers();
}

function fillSchoolSelects() {
  const { schools } = state.data;
  const sorted = [...schools].sort((a, b) => a.name.localeCompare(b.name, "zh"));
  for (const sel of [els.schoolSelect, els.quotaSelect]) {
    sel.innerHTML = '<option value="">— 选择学校 —</option>';
    sorted.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = s.name;
      sel.appendChild(opt);
    });
  }
  els.quotaSelect.value = state.quotaSchoolId;
}

function runSimulation() {
  const est = Number(els.score.value);
  const { schoolMap, scoreMap2025, quotaMap } = state.data;

  const quota = simulateQuota(
    est,
    state.quotaSchoolId,
    quotaMap,
    els.hasQuota.checked
  );

  let html = "<h3>模拟结果</h3>";
  html += `<p class="hint">基于 2025 年 AC 线近似，未考虑今年计划与同分挤占。</p>`;

  html += "<section><h4>名额分配批</h4>";
  if (quota.admitted) {
    html += `<p class="ok">达线，可录 <strong>${schoolMap.get(state.quotaSchoolId)?.name}</strong>（控制线 ${quota.controlLine}，+${quota.margin}）</p>`;
    html += '<p class="warn">若名额分配录取，不再参加统招批次。</p>';
  } else {
    html += `<p class="warn">${quota.reason || "未录取"}（控制线 ${quota.controlLine ?? "—"}）</p>`;
  }
  html += "</section>";

  if (!quota.admitted) {
    const uni = simulateUnified(est, state.volunteers, scoreMap2025);
    html += "<section><h4>统招第一批（12 普高）</h4>";
    if (uni.admitted) {
      html += `<p class="ok">预估落在第 <strong>${uni.volunteerIndex}</strong> 志愿：<strong>${schoolMap.get(uni.schoolId)?.name}</strong>（线 ${uni.cutoff630}，+${uni.margin}）</p>`;
    } else {
      html += `<p class="warn">12 个志愿均未达 2025 参考线，请降低冲高或增加保底志愿。</p>`;
    }
    html += "</section>";
  }

  els.result.innerHTML = html;
}

function exportVolunteers() {
  const { schoolMap } = state.data;
  const lines = state.volunteers.map((id, i) => {
    const name = schoolMap.get(id)?.name || id;
    return `${i + 1}. ${name} (${id})`;
  });
  const quotaName =
    schoolMap.get(state.quotaSchoolId)?.name || state.quotaSchoolId;
  const text = [
    "【名额分配】",
    quotaName,
    "",
    "【第一批普高】",
    ...lines,
  ].join("\n");
  navigator.clipboard.writeText(text).then(() => {
    els.exportBtn.textContent = "已复制";
    setTimeout(() => {
      els.exportBtn.textContent = "复制志愿清单";
    }, 1500);
  });
}

function applyProfile(profile) {
  const b = profile.score_estimates_630?.baseline;
  const c = profile.score_estimates_630?.conservative;
  const o = profile.score_estimates_630?.optimistic;
  if (b != null) els.score.value = b;
  else if (profile.mock_exams?.length) {
    const last = profile.mock_exams[profile.mock_exams.length - 1];
    if (last.total != null) {
      const scale = last.scale === 630 ? 630 : 610;
      els.score.value =
        scale === 630 ? last.total : to630(last.total);
    }
  }
  els.scoreVal.textContent = els.score.value;
}

async function init() {
  try {
    state.data = await loadAllData();
    els.loadErr.hidden = true;
    fillSchoolSelects();
    applyProfile(state.data.profile);
    renderVolunteers();

    els.score.addEventListener("input", () => {
      els.scoreVal.textContent = els.score.value;
      renderVolunteers();
    });

    els.presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = state.data.profile.score_estimates_630;
        const key = btn.dataset.preset;
        const v = p?.[key];
        if (v != null) {
          els.score.value = v;
          els.scoreVal.textContent = v;
          renderVolunteers();
        }
      });
    });

    document.getElementById("add-school-btn").addEventListener("click", () => {
      addSchool(els.schoolSelect.value);
      els.schoolSelect.value = "";
    });

    els.quotaSelect.addEventListener("change", () => {
      state.quotaSchoolId = els.quotaSelect.value || DEFAULT_QUOTA;
    });

    els.simBtn.addEventListener("click", runSimulation);
    els.exportBtn.addEventListener("click", exportVolunteers);
  } catch (e) {
    els.loadErr.hidden = false;
    els.loadErr.textContent = `数据加载失败：${e.message}。请用本地 HTTP 服务打开（见 web/README.md）。`;
  }
}

init();
