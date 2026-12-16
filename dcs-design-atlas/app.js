import { nodes, sources, issues } from "./model.js";
import { theory } from "./theory.js";

const byId = new Map(nodes.map((item) => [item.id, item]));
const cache = new Map();
const tree = document.querySelector("#tree");
const content = document.querySelector("#content");
const title = document.querySelector("#page-title");
const search = document.querySelector("#tree-search");
let current = "overview";

const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const sourceUrl = (doc) => `https://drive.google.com/file/d/${sources[doc][0]}/view`;
const label = (ref) => `${ref.doc} · ${ref.role === "requirement" ? "Yêu cầu" : ref.role === "alternate" ? "Bản khác" : ref.role === "parameter" ? "Parameter design" : "Thiết kế"}`;

async function loadDoc(doc) {
  if (!cache.has(doc)) {
    cache.set(doc, fetch(`./data/extracted/${doc}.json`).then((response) => {
      if (!response.ok) throw new Error(`Không đọc được ${doc}: HTTP ${response.status}`);
      return response.json();
    }));
  }
  return cache.get(doc);
}

function childrenOf(parent) { return nodes.filter((item) => item.parent === parent); }
function descendants(id) { return [id, ...childrenOf(id).flatMap((child) => descendants(child.id))]; }
function ancestors(id) { const result = []; let item = byId.get(id); while (item?.parent) { result.push(item.parent); item = byId.get(item.parent); } return result; }

function drawTree(filter = "") {
  const term = filter.trim().toLocaleLowerCase();
  const visible = new Set(term ? nodes.filter((item) => `${item.title} ${item.summary}`.toLocaleLowerCase().includes(term)).flatMap((item) => [...ancestors(item.id), item.id]) : nodes.map((item) => item.id));
  function draw(parent, depth = 0) {
    return childrenOf(parent).filter((item) => visible.has(item.id)).map((item) => {
      const children = childrenOf(item.id).filter((child) => visible.has(child.id));
      const open = term || ancestors(current).includes(item.id) || item.id === current;
      return `<div class="tree-item"><div class="tree-line ${current === item.id ? "active" : ""}">
        ${children.length ? `<button class="tree-toggle" data-toggle="${item.id}" aria-label="Mở/thu gọn">${open ? "▾" : "▸"}</button>` : `<span class="tree-toggle"></span>`}
        <a class="tree-link" href="#${item.id}">${escape(item.title)}</a></div>
        ${children.length ? `<div class="tree-children" id="children-${item.id}" ${open ? "" : "hidden"}>${draw(item.id, depth + 1)}</div>` : ""}</div>`;
    }).join("");
  }
  tree.innerHTML = draw(null);
  tree.querySelectorAll("[data-toggle]").forEach((button) => button.addEventListener("click", () => {
    const box = document.getElementById(`children-${button.dataset.toggle}`);
    box.hidden = !box.hidden;
    button.textContent = box.hidden ? "▸" : "▾";
  }));
}

function section(heading, body) { return `<section class="section"><h2>${heading}</h2>${body}</section>`; }
function theorySection(item) {
  const guide = theory[item.id];
  if (!guide) return "";
  const docs = [...new Set(item.refs.map((ref) => ref.doc))];
  const chips = docs.map((doc) => `<a class="source-chip" href="${sourceUrl(doc)}" target="_blank" rel="noopener">${escape(doc)}</a>`).join("");
  return section("Giải thích chi tiết", `<p class="theory-intro">Đọc nguyên lý chung trước, rồi xem cách thiết kế của project áp dụng nó. Các nhận định về project liên kết với nguồn RDD/ED; trạng thái triển khai thực tế cần kiểm chứng riêng.</p><div class="theory-grid"><div class="theory-block"><h3>Nguyên lý hoạt động</h3><p>${escape(guide.principle)}</p></div><div class="theory-block"><h3>Trong thiết kế project</h3><p>${escape(guide.project)}</p></div><div class="theory-block"><h3>Cách đọc và kiểm tra</h3><p>${escape(guide.inspect)}</p></div></div>${chips ? `<div class="theory-sources"><span>Nguồn đối chiếu</span><div class="related">${chips}</div></div>` : ""}`);
}
function diagram(items) {
  if (!items?.length) return `<p class="muted">Chưa có sơ đồ đơn giản hóa cho mục này; xem hình gốc bên dưới.</p>`;
  return `<div class="section-label">Sơ đồ giải thích tự dựng · đọc cùng hình gốc</div><div class="flow">${items.map((step, index) => `${index ? `<span class="flow-arrow" aria-hidden="true">→</span>` : ""}<div class="flow-step">${escape(step)}</div>`).join("")}</div><div class="diagram-note">Sơ đồ này mô tả quan hệ ở mức khái niệm; đường đi, port và tham số chính xác nằm trong trích dẫn RDD/ED.</div>`;
}
function referenceBox(ref, data) {
  const sheet = data.sheets[ref.sheet];
  if (!sheet) return `<div class="source-card">Thiếu sheet ${ref.sheet} trong ${ref.doc}</div>`;
  const cells = sheet.cells.filter((cell) => cell.row >= ref.start && cell.row <= ref.end);
  const rows = cells.slice(0, 160).map((cell) => `<div class="evidence-row"><code>${escape(cell.cell)}</code><span>${escape(cell.text)}</span></div>`).join("");
  return `<div class="source-card"><div class="source-head"><div><strong>${escape(label(ref))}</strong><br><span>${escape(sheet.name)} · hàng ${ref.start}–${ref.end} · ${cells.length} ô</span></div><a target="_blank" rel="noopener" href="${sourceUrl(ref.doc)}">Mở workbook gốc ↗</a></div><div class="source-body"><details><summary>Xem ô nguồn và tọa độ${cells.length > 160 ? " (160 ô đầu; mở Source Explorer để xem hết)" : ""}</summary><div class="evidence">${rows || `<span class="muted">Không có ô văn bản trong khoảng này; xem hình hoặc workbook gốc.</span>`}</div></details></div></div>`;
}
function imageCards(ref, data) {
  const sheet = data.sheets[ref.sheet];
  if (!sheet) return [];
  return sheet.images.filter((picture) => picture.path && picture.row >= ref.start && picture.row <= ref.end)
    .map((picture) => ({ path: picture.path, caption: `${ref.doc} · ${sheet.name} · gần hàng ${picture.row}` }));
}

async function renderNode(id) {
  const item = byId.get(id) || byId.get("overview");
  current = item.id;
  title.textContent = item.title;
  drawTree(search.value);
  content.innerHTML = `<p class="muted">Đang đọc nguồn thiết kế…</p>`;
  let refs;
  try {
    refs = await Promise.all(item.refs.map(async (ref) => ({ ref, data: await loadDoc(ref.doc) })));
  } catch (error) {
    content.innerHTML = `<div class="notice">${escape(error.message)}. Không tải được dữ liệu thiết kế; hãy thử tải lại trang.</div>`;
    return;
  }
  const images = [...new Map([...(item.originals || []), ...refs.flatMap(({ ref, data }) => imageCards(ref, data))].map((picture) => [picture.path, picture])).values()];
  const requirementRefs = item.refs.filter((ref) => ref.role === "requirement");
  const designRefs = item.refs.filter((ref) => ref.role === "design");
  const parameterRefs = item.refs.filter((ref) => ref.role === "parameter");
  const related = item.related.map((key) => byId.get(key)).filter(Boolean);
  const steps = item.flow.length ? item.flow : item.diagram;
  let html = `<p class="lede">${escape(item.summary)}</p><div class="status">Thiết kế theo tài liệu · chưa xác nhận trạng thái triển khai</div>`;
  if (item.id === "overview") html += `<div class="notice">Những mục có xung đột hoặc thiếu nguồn được đánh dấu trong “Gaps & Conflicts”. Thiết kế trong tài liệu chưa xác nhận toàn bộ trạng thái triển khai thực tế.</div>`;
  html += theorySection(item);
  html += `<div class="layout-grid"><div>`;
  html += section("1 · Overview", `<p>${escape(item.summary)}</p>`);
  html += section("2 · Purpose", `<p>${escape(item.purpose)}</p>`);
  html += section("3 · Architecture", diagram(item.diagram));
  html += section("4 · Traffic Flow", steps.length ? `<ol class="step-list">${steps.map((step) => `<li>${escape(step)}</li>`).join("")}</ol>` : `<p class="muted">Luồng cụ thể nằm ở các ô nguồn bên dưới; chưa đủ bằng chứng để tóm lược thành các bước.</p>`);
  html += section("5 · Configuration", item.config.length ? `<div class="kv">${item.config.map(([key, value]) => `<div>${escape(key)}</div><div>${escape(value)}</div>`).join("")}</div>` : `<p class="muted">Thông số trong các bảng RDD/ED gốc ở phần Reference. Chưa chọn tham số đại diện cho mục này.</p>`);
  html += section("6 · Dependencies", related.length ? `<div class="related">${related.map((target) => `<a href="#${target.id}">${escape(target.title)}</a>`).join("")}</div>` : `<p class="muted">Không có component phụ thuộc được ghi nhận.</p>`);
  html += `</div><div>`;
  html += section("7 · RDD / ED Mapping", `<p class="muted">Requirement → RDD → ED → Parameter Design → Component</p><h3>Yêu cầu</h3><div class="related">${requirementRefs.map((ref) => `<a class="source-chip" href="${sourceUrl(ref.doc)}" target="_blank" rel="noopener">${ref.doc} · sheet ${ref.sheet + 1}</a>`).join("") || "Chưa gắn RDD"}</div><h3>Thiết kế ngoài</h3><div class="related">${designRefs.map((ref) => `<a class="source-chip" href="${sourceUrl(ref.doc)}" target="_blank" rel="noopener">${ref.doc} · sheet ${ref.sheet + 1}</a>`).join("") || "Chưa gắn ED"}</div>${parameterRefs.length ? `<h3>Thiết kế tham số</h3><div class="related">${parameterRefs.map((ref) => `<a class="source-chip" href="${sourceUrl(ref.doc)}" target="_blank" rel="noopener">${ref.doc} · sheet ${ref.sheet + 1}</a>`).join("")}</div>` : ""}`);
  if (item.id === "issues") html += section("Điểm cần kiểm tra", issues.map((issue) => `<div class="issue"><h3>${escape(issue.title)}</h3><p>${escape(issue.details)}</p></div>`).join(""));
  html += section("8 · Reference", `<p class="muted">Nhấp workbook để mở tài liệu gốc. Tên sheet và tọa độ ô hiển thị ngay dưới đây.</p>${refs.map(({ ref, data }) => referenceBox(ref, data)).join("") || `<p class="muted">Chưa có reference.</p>`}`);
  html += `</div></div>`;
  if (images.length) html += section(`Sơ đồ / hình gốc (${images.length})`, `<div class="section-label">Hình trích nguyên bản từ workbook · nhấp để phóng to</div><div class="gallery">${images.map((picture) => `<button class="image-card" data-image="${escape(picture.path)}" data-caption="${escape(picture.caption)}"><img loading="lazy" src="./public${escape(picture.path)}" alt="${escape(picture.caption)}"><span>${escape(picture.caption)}</span></button>`).join("")}</div>`);
  else html += section("Sơ đồ / hình gốc", `<p class="muted">Không có hình nhúng được gắn với vùng tài liệu này, hoặc hình của workbook lớn chưa có tọa độ sheet. Xem workbook gốc ở phần Reference.</p>`);
  if (item.id === "trace") html += traceTable();
  content.innerHTML = html;
  bindImages();
}

function traceTable() {
  const rows = nodes.filter((item) => item.id !== "overview" && item.id !== "trace" && item.id !== "issues").map((item) => {
    const rdd = [...new Set(item.refs.filter((ref) => ref.role === "requirement").map((ref) => ref.doc))];
    const ed = [...new Set(item.refs.filter((ref) => ref.role === "design").map((ref) => ref.doc))];
    const parameters = [...new Set(item.refs.filter((ref) => ref.role === "parameter").map((ref) => ref.doc))];
    return `<tr><td>${rdd.map(escape).join(", ") || "—"}</td><td>${ed.map(escape).join(", ") || "—"}</td><td>${parameters.map(escape).join(", ") || "—"}</td><td><a href="#${item.id}">${escape(item.title)}</a></td></tr>`;
  }).join("");
  return section("Bản đồ hai chiều", `<p class="muted">Chọn component để đi từ thiết kế về yêu cầu; chọn RDD/ED trong Reference để mở đúng workbook và sheet/hàng.</p><table class="map-table"><thead><tr><th>Requirement / RDD</th><th>Design / ED</th><th>Parameter Design</th><th>Component</th></tr></thead><tbody>${rows}</tbody></table>`);
}

function bindImages() {
  document.querySelectorAll("[data-image]").forEach((button) => button.addEventListener("click", () => {
    const picture = document.querySelector("#image-large");
    const zoom = document.querySelector("#image-zoom");
    picture.src = `./public${button.dataset.image}`;
    picture.style.width = "auto";
    zoom.value = "1";
    document.querySelector("#image-caption").textContent = button.dataset.caption;
    document.querySelector("#image-dialog").showModal();
  }));
}

async function renderSourceExplorer() {
  current = "";
  title.textContent = "Source Explorer";
  drawTree(search.value);
  content.innerHTML = section("Tìm theo workbook, sheet và ô", `<p class="muted">Tìm trên văn bản ô đã trích từ workbook gốc. Hình nhúng xem tại trang component.</p><div class="source-tools"><select id="doc-select">${Object.keys(sources).map((doc) => `<option value="${doc}">${doc} · ${escape(sources[doc][1])}</option>`).join("")}</select><select id="sheet-select"></select><input id="cell-query" placeholder="Từ khóa, port, component…"><button id="cell-find">Tìm</button></div><div id="source-results"></div>`);
  const docSelect = document.querySelector("#doc-select");
  const sheetSelect = document.querySelector("#sheet-select");
  async function setSheets() {
    const data = await loadDoc(docSelect.value);
    sheetSelect.innerHTML = `<option value="all">Tất cả sheet</option>` + data.sheets.map((sheet) => `<option value="${sheet.index}">${escape(sheet.name)}</option>`).join("");
  }
  async function find() {
    const data = await loadDoc(docSelect.value);
    const term = document.querySelector("#cell-query").value.trim().toLocaleLowerCase();
    const matches = data.sheets.filter((sheet) => sheetSelect.value === "all" || String(sheet.index) === sheetSelect.value)
      .flatMap((sheet) => sheet.cells.filter((cell) => !term || cell.text.toLocaleLowerCase().includes(term)).map((cell) => ({ sheet, cell }))).slice(0, 200);
    document.querySelector("#source-results").innerHTML = `<p class="muted">${matches.length} kết quả đầu · <a href="${sourceUrl(docSelect.value)}" target="_blank" rel="noopener">Mở workbook gốc ↗</a></p><div class="evidence">${matches.map(({ sheet, cell }) => `<div class="evidence-row"><code>${escape(sheet.name)}<br>${escape(cell.cell)}</code><span>${escape(cell.text)}</span></div>`).join("")}</div>`;
  }
  docSelect.addEventListener("change", async () => { await setSheets(); await find(); });
  document.querySelector("#cell-find").addEventListener("click", find);
  document.querySelector("#cell-query").addEventListener("keydown", (event) => { if (event.key === "Enter") find(); });
  await setSheets();
  await find();
}

function route() { const id = decodeURIComponent(location.hash.slice(1)); if (id === "sources") renderSourceExplorer(); else renderNode(byId.has(id) ? id : "overview"); }
window.addEventListener("hashchange", route);
search.addEventListener("input", () => drawTree(search.value));
document.querySelector("#trace-button").addEventListener("click", () => { location.hash = "trace"; });
document.querySelector("#source-button").addEventListener("click", () => { location.hash = "sources"; });
document.querySelector("#image-close").addEventListener("click", () => document.querySelector("#image-dialog").close());
document.querySelector("#image-zoom").addEventListener("input", (event) => {
  const picture = document.querySelector("#image-large");
  if (picture.naturalWidth) picture.style.width = `${picture.naturalWidth * Number(event.target.value)}px`;
});
route();
