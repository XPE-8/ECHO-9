(function (global) {
  const OS = (global.KestrelOS = global.KestrelOS || {});
  const apps = (OS.apps = {});
  const esc = (s) => OS.wm.escapeHtml(s);

  function iconFor(node) {
    if (node.type === "dir") return node.isRecycleBin ? "🗑️" : node.hidden ? "📁" : "📂";
    const ext = node.name.split(".").pop().toLowerCase();
    if (ext === "bmp" || ext === "png") return "🖼️";
    if (ext === "wav" || ext === "mp3") return "🔊";
    if (ext === "kzip" || ext === "zip") return "🗜️";
    if (ext === "exe" || ext === "bat" || ext === "dll") return "⚙️";
    if (ext === "csv") return "📊";
    if (ext === "cfg" || ext === "ini" || ext === "sys") return "🔧";
    return "📄";
  }

  apps.openNode = function (path) {
    const node = OS.vfs.resolve(path);
    if (!node) return apps.alert("Path Not Found", `Cannot find '${path}'.`);
    if (node.lockedDrive) return apps.openDiskManager();
    if (node.type === "dir") return apps.openExplorer(path);

    if (node.app === "imgview") return apps.openImageViewer(path);
    if (node.app === "audio") return apps.openAudioPlayer(path);
    if (node.app === "kzip") return apps.openKzip(path);
    if (node.app === "dossier") return apps.openDossier();
    return apps.openNotepad(path);
  };

  apps.alert = function (title, msg) {
    OS.sound.error();
    OS.wm.open({
      title,
      icon: "⚠️",
      width: 360,
      height: 165,
      statusBar: false,
      render: (body, win) => {
        body.innerHTML = `
          <div style="display:flex;gap:12px;align-items:flex-start;padding:12px;flex:1;">
            <div style="font-size:28px;">⚠️</div>
            <div style="line-height:1.4;font-size:12px;white-space:pre-wrap;">${esc(msg)}</div>
          </div>
          <div style="display:flex;justify-content:center;padding-bottom:10px;">
            <button class="win98-btn default-btn" id="ok-btn">OK</button>
          </div>
        `;
        body.querySelector("#ok-btn").addEventListener("click", () => win.close());
      }
    });
  };

  apps.openExplorer = function (initialPath = "C:\\") {
    let cwd = OS.vfs.normalizePath(initialPath);
    const hist = [cwd];
    let hIdx = 0;

    OS.wm.open({
      title: "Exploring - " + cwd,
      icon: cwd.includes("Recycle") ? "🗑️" : "💻",
      width: 680,
      height: 450,
      render: (body, win) => {
        body.innerHTML = `
          <div class="toolbar-row">
            <button class="win98-btn" id="exp-back" style="min-width:52px;">◀ Back</button>
            <button class="win98-btn" id="exp-up" style="min-width:44px;">⬆ Up</button>
            <input class="address-input" id="exp-addr" type="text" value="${esc(cwd)}" />
            <button class="win98-btn" id="exp-new" style="min-width:64px;">+ Note</button>
            <label style="display:flex;align-items:center;gap:4px;font-size:11px;cursor:pointer;">
              <input type="checkbox" id="exp-hidden" ${OS.vfs.state.showHidden ? "checked" : ""} />
              Hidden
            </label>
          </div>
          <div class="split-pane">
            <div class="bevel-in sidebar-pane" id="exp-tree"></div>
            <div class="bevel-in main-pane"><div class="file-grid" id="exp-grid"></div></div>
          </div>
        `;

        const backBtn = body.querySelector("#exp-back");
        const upBtn = body.querySelector("#exp-up");
        const addrIn = body.querySelector("#exp-addr");
        const hidChk = body.querySelector("#exp-hidden");
        const treeEl = body.querySelector("#exp-tree");
        const gridEl = body.querySelector("#exp-grid");

        const pins = [
          { label: "C:\\ (Local Disk)", path: "C:\\", icon: "💽" },
          { label: "Desktop", path: "C:\\Users\\mchen\\Desktop", icon: "🖥️" },
          { label: "Documents", path: "C:\\Users\\mchen\\Documents", icon: "📄" },
          { label: "Pictures", path: "C:\\Users\\mchen\\Pictures", icon: "🖼️" },
          { label: "Kestrel Config", path: "C:\\Kestrel\\Config", icon: "🔧" },
          { label: "System32", path: "C:\\Windows\\System32", icon: "⚙️" },
          { label: "Recycle Bin", path: "C:\\Recycle Bin", icon: "🗑️" },
          { label: "D:\\BACKUP_Q3", path: "D:\\BACKUP_Q3", icon: "💿" },
          { label: "Z:\\ (NIGHTJAR)", path: "Z:\\", icon: "🔒" }
        ];

        function go(target, push = true) {
          const norm = OS.vfs.normalizePath(target);
          const node = OS.vfs.resolve(norm);
          if (!node) return apps.alert("Explorer", `Path not found: ${norm}`);
          if (node.lockedDrive) return apps.openDiskManager();
          if (node.type !== "dir") return apps.openNode(norm);

          cwd = norm;
          if (push) {
            hist.splice(hIdx + 1);
            hist.push(norm);
            hIdx = hist.length - 1;
          }
          render();
        }

        function render() {
          addrIn.value = cwd;
          win.setTitle("Exploring - " + cwd);
          backBtn.disabled = hIdx <= 0;
          upBtn.disabled = /^[A-Z]:\\$/.test(cwd);

          treeEl.innerHTML = "";
          pins.forEach((p) => {
            const div = document.createElement("div");
            div.className = "tree-item" + (cwd.toLowerCase() === p.path.toLowerCase() ? " active" : "");
            const ic = p.path === "Z:\\" ? (OS.vfs.state.zMounted ? "🔓" : "🔒") : p.icon;
            div.innerHTML = `<span>${ic}</span><span>${esc(p.label)}</span>`;
            div.addEventListener("click", () => { OS.sound.click(); go(p.path); });
            treeEl.appendChild(div);
          });

          const items = OS.vfs.listDir(cwd, OS.vfs.state.showHidden);
          gridEl.innerHTML = items.length ? "" : `<div style="color:#666;padding:10px;font-size:11px;">(Folder empty or hidden)</div>`;

          items.forEach((item) => {
            const fullPath = OS.vfs.joinPath(cwd, item.name);
            const el = document.createElement("div");
            el.className = "file-item" + (item.hidden ? " hidden-file" : "");
            el.innerHTML = `<div class="file-glyph">${iconFor(item)}</div><div class="file-name">${esc(item.name)}</div>`;

            let lastTapType = "mouse";
            el.addEventListener("pointerdown", (e) => { lastTapType = e.pointerType || "mouse"; });
            el.addEventListener("click", (e) => {
              e.stopPropagation();
              gridEl.querySelectorAll(".file-item").forEach((x) => x.classList.remove("selected"));
              el.classList.add("selected");
              win.setStatus(`${item.name} — ${item.type === "dir" ? "Folder" : item.size + " bytes"}`, item.modified || "");
              if (lastTapType === "touch") {
                item.type === "dir" ? go(fullPath) : apps.openNode(fullPath);
              }
            });

            el.addEventListener("dblclick", (e) => {
              e.stopPropagation();
              item.type === "dir" ? go(fullPath) : apps.openNode(fullPath);
            });

            el.addEventListener("contextmenu", (e) => {
              e.preventDefault();
              e.stopPropagation();
              const menu = [
                { label: "Open", action: () => (item.type === "dir" ? go(fullPath) : apps.openNode(fullPath)) }
              ];
              if (item.type === "file") {
                menu.push({ label: "Inspect Raw Hex", action: () => apps.openHexViewer(fullPath) });
              }
              if (cwd.toLowerCase() === "c:\\recycle bin" && item.type === "file") {
                menu.push({
                  label: "Restore to Documents",
                  action: () => { OS.vfs.restoreFromRecycle(item.name); render(); }
                });
              }
              menu.push("---", {
                label: "Properties",
                action: () => apps.openFileProperties(fullPath)
              });
              OS.wm.showContextMenu(e.clientX, e.clientY, menu);
            });

            gridEl.appendChild(el);
          });

          win.setStatus(`${items.length} item(s)`, OS.vfs.state.showHidden ? "Hidden: VISIBLE" : "Hidden: HIDDEN");
        }

        backBtn.addEventListener("click", () => { if (hIdx > 0) go(hist[--hIdx], false); });
        upBtn.addEventListener("click", () => go(OS.vfs.getParentPath(cwd)));
        addrIn.addEventListener("keydown", (e) => { if (e.key === "Enter") go(addrIn.value); });
        hidChk.addEventListener("change", () => { OS.vfs.state.showHidden = hidChk.checked; OS.vfs.save(); render(); });
        body.querySelector("#exp-new").addEventListener("click", () => {
          const name = `note_${Date.now().toString().slice(-4)}.txt`;
          const p = OS.vfs.joinPath(cwd, name);
          const res = OS.vfs.writeFile(p, "");
          if (!res.ok) return apps.alert("Cannot Create File", res.error);
          render();
          apps.openNotepad(p);
        });

        render();
      }
    });
  };

  apps.openNotepad = function (filePath, customTitle, customContent) {
    const node = filePath ? OS.vfs.resolve(filePath) : null;
    if (filePath && (!node || node.type !== "file")) return apps.alert("Notepad", `Cannot open ${filePath}`);

    if (node?.secretId) OS.vfs.discoverSecret(node.secretId);
    if (node && (node.name === "winmine.ini" || node.name === "DO_NOT_OPEN.bat")) {
      OS.vfs.recordEasterEgg(node.name);
    }

    const content = node ? node.content : customContent || "";
    const title = node ? `${node.name} - Notepad` : customTitle || "Untitled - Notepad";
    const editable = !!filePath && !filePath.toUpperCase().startsWith("D:");

    OS.wm.open({
      title,
      icon: "📝",
      width: 560,
      height: 400,
      render: (body, win) => {
        body.innerHTML = `
          <div class="win-menubar">
            ${editable ? `<button class="win-menu-btn" id="np-save">Save</button>` : ""}
            <button class="win-menu-btn" id="np-hex">Inspect Raw Hex</button>
            <button class="win-menu-btn" id="np-wrap">Toggle Wrap</button>
          </div>
          <div class="bevel-in" style="flex:1;display:flex;overflow:hidden;">
            <textarea class="notepad-area" ${editable ? "" : "readonly"}>${esc(content)}</textarea>
          </div>
        `;
        const ta = body.querySelector("textarea");
        const updateStatus = () => {
          const lines = ta.value.split("\n").length;
          win.setStatus(`${lines} line(s), ${ta.value.length} chars`, filePath || "Scratch");
        };
        updateStatus();

        ta.addEventListener("input", updateStatus);
        body.querySelector("#np-save")?.addEventListener("click", () => {
          const res = OS.vfs.writeFile(filePath, ta.value);
          if (!res.ok) return apps.alert("Save Failed", res.error);
          OS.sound.notify();
          win.setStatus("Saved!", filePath);
        });
        body.querySelector("#np-hex").addEventListener("click", () => {
          if (filePath) apps.openHexViewer(filePath);
        });
        body.querySelector("#np-wrap").addEventListener("click", () => {
          ta.style.whiteSpace = ta.style.whiteSpace === "pre" ? "pre-wrap" : "pre";
        });
      }
    });
  };

  apps.openHexViewer = function (filePath) {
    const node = OS.vfs.resolve(filePath);
    if (!node || node.type !== "file") return apps.alert("Hex Inspector", "Select a valid file.");
    if (node.secretIdOnHex) OS.vfs.discoverSecret(node.secretIdOnHex);

    let raw = node.content || "";
    if (node.app === "imgview") {
      raw = "BM6\x00\x00\x00\x00\x006\x00\x00\x00(\x00\x00\x00@\x00\x00\x00@\x00\x00\x00\x01\x00\x18\x00" +
        "[BMP_98_DITHERED_PIXEL_DATA_BLOCK].........." +
        (node.hexTrailer ? "\n" + node.hexTrailer : "\n[EOF]");
    }

    const bytes = [];
    for (let i = 0; i < raw.length && i < 640; i++) bytes.push(raw.charCodeAt(i) & 0xff);

    let out = "";
    for (let off = 0; off < bytes.length; off += 16) {
      const slice = bytes.slice(off, off + 16);
      const addr = off.toString(16).padStart(8, "0").toUpperCase();
      const hex = slice.map((b) => b.toString(16).padStart(2, "0").toUpperCase()).join(" ").padEnd(47, " ");
      const ascii = slice.map((b) => (b >= 32 && b <= 126 ? esc(String.fromCharCode(b)) : ".")).join("");
      const isTrailer = node.hexTrailer && off >= bytes.length - node.hexTrailer.length - 16;
      const line = `${addr}:  ${hex}  |${ascii}|`;
      out += isTrailer ? `<span class="hex-highlight">${line}</span>\n` : `${line}\n`;
    }

    OS.wm.open({
      title: `Hex Inspector — ${node.name}`,
      icon: "🔬",
      width: 650,
      height: 390,
      render: (body, win) => {
        body.innerHTML = `<pre class="hex-pre">${out}</pre>`;
        win.setStatus(`0x0000 - 0x${bytes.length.toString(16).toUpperCase()}`, node.hexTrailer ? "ASCII trailer found!" : "Standard binary");
      }
    });
  };

  apps.openImageViewer = function (filePath) {
    const node = OS.vfs.resolve(filePath);
    if (!node) return;

    OS.wm.open({
      title: `${node.name} - Kestrel Paint & Imaging`,
      icon: "🖼️",
      width: 600,
      height: 470,
      render: (body, win) => {
        body.innerHTML = `
          <div class="toolbar-row">
            <button class="win98-btn" id="img-norm">Normal</button>
            <button class="win98-btn" id="img-inv">Invert</button>
            <button class="win98-btn" id="img-boost">Boost Contrast</button>
            <button class="win98-btn" id="img-draw">✏️ Draw</button>
            <button class="win98-btn" id="img-hex">Raw Hex</button>
          </div>
          <div class="img-canvas-wrap bevel-in">
            <canvas id="img-canvas" width="480" height="320"></canvas>
          </div>
        `;

        const canvas = body.querySelector("#img-canvas");
        const ctx = canvas.getContext("2d");
        let drawMode = false;
        let painting = false;

        function drawScene() {
          ctx.clearRect(0, 0, 480, 320);
          if (node.imageId === "team_picnic") {
            ctx.fillStyle = "#74b9ff"; ctx.fillRect(0, 0, 480, 190);
            ctx.fillStyle = "#55efc4"; ctx.fillRect(0, 190, 480, 130);
            ctx.fillStyle = "#ffeaa7"; ctx.beginPath(); ctx.arc(400, 65, 34, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#d63031"; ctx.fillRect(150, 210, 180, 24);
            ctx.fillStyle = "#2d3436"; ctx.font = "bold 18px monospace";
            ctx.fillText("KESTREL QA PICNIC - AUG 1999", 80, 44);
            ctx.font = "13px monospace";
            ctx.fillText("Maya, Julian & Team (before Nightjar)", 96, 280);
          } else if (node.imageId === "lab_board") {
            ctx.fillStyle = "#08080b"; ctx.fillRect(0, 0, 480, 320);
            ctx.strokeStyle = "#101016"; ctx.fillStyle = "#101016"; ctx.lineWidth = 2;
            ctx.strokeRect(20, 20, 440, 280);
            ctx.font = "bold 18px monospace";
            ctx.fillText("LAB B WHITEBOARD // NIGHTJAR", 44, 58);
            ctx.font = "14px monospace";
            ctx.fillText("RAW ADC ---> [ SENSOR v3.4 ] ---> CLAMP 0.015!", 44, 108);
            ctx.fillText("OVERRIDE FLAG: 0x04A0 (A. STERLING)", 44, 144);
            ctx.strokeRect(42, 174, 396, 98);
            ctx.fillText("KZIP ARCHIVE PASSWORD FORMULA:", 58, 204);
            ctx.fillText("  <Julian's dog name> + 99 (lowercase)", 58, 232);
            ctx.fillText("  * Check Messenger logs if you forgot *", 58, 258);
          } else if (node.imageId === "badge_sterling") {
            ctx.fillStyle = "#dfe6e9"; ctx.fillRect(0, 0, 480, 320);
            ctx.fillStyle = "#000080"; ctx.fillRect(30, 26, 420, 54);
            ctx.fillStyle = "#fff"; ctx.font = "bold 20px sans-serif";
            ctx.fillText("KESTREL SYSTEMS INC.", 50, 60);
            ctx.fillStyle = "#fff"; ctx.fillRect(30, 80, 420, 210);
            ctx.strokeStyle = "#000"; ctx.strokeRect(30, 26, 420, 264);
            ctx.fillStyle = "#b2bec3"; ctx.fillRect(54, 104, 110, 140);
            ctx.fillStyle = "#2d3436"; ctx.beginPath(); ctx.arc(109, 146, 26, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(74, 180, 70, 64);
            ctx.fillStyle = "#000"; ctx.font = "bold 18px sans-serif";
            ctx.fillText("ARTHUR STERLING", 186, 134);
            ctx.font = "14px monospace";
            ctx.fillText("TITLE: VP, COMPLIANCE", 186, 166);
            ctx.fillText("CLEARANCE: LEVEL 5 (NIGHTJAR)", 186, 194);
            ctx.fillText("BADGE ID: KS-EXEC-004", 186, 222);
            ctx.fillStyle = "#c0392b"; ctx.font = "11px monospace";
            ctx.fillText("EMBEDDED AUTH TRAILER PRESENT (USE HEX)", 186, 260);
          }
        }

        function filter(mode) {
          drawScene();
          if (mode === "normal") return win.setStatus("480x320 BMP (Normal)", filePath);

          const img = ctx.getImageData(0, 0, 480, 320);
          const d = img.data;
          // Amplify faint 0x08..0x10 pixel deltas so the dark whiteboard text reads crisply
          for (let i = 0; i < d.length; i += 4) {
            if (mode === "invert") {
              d[i] = Math.max(0, 255 - (d[i] - 8) * 14);
              d[i + 1] = Math.max(0, 255 - (d[i + 1] - 8) * 14);
              d[i + 2] = Math.max(0, 255 - (d[i + 2] - 11) * 14);
            } else {
              d[i] = d[i] > 12 ? 255 : 0;
              d[i + 1] = d[i + 1] > 12 ? 255 : 0;
              d[i + 2] = d[i + 2] > 14 ? 255 : 0;
            }
          }
          ctx.putImageData(img, 0, 0);
          win.setStatus(`480x320 BMP (${mode.toUpperCase()})`, "Detail enhanced");
          if (node.secretIdOnFilter) OS.vfs.discoverSecret(node.secretIdOnFilter);
        }

        body.querySelector("#img-norm").addEventListener("click", () => filter("normal"));
        body.querySelector("#img-inv").addEventListener("click", () => filter("invert"));
        body.querySelector("#img-boost").addEventListener("click", () => filter("boost"));
        body.querySelector("#img-hex").addEventListener("click", () => apps.openHexViewer(filePath));
        body.querySelector("#img-draw").addEventListener("click", (e) => {
          drawMode = !drawMode;
          e.target.textContent = drawMode ? "✏️ Drawing: ON" : "✏️ Draw";
          canvas.style.cursor = drawMode ? "crosshair" : "default";
        });

        canvas.style.touchAction = "none";
        canvas.addEventListener("pointerdown", (e) => {
          if (!drawMode) return;
          painting = true;
          const r = canvas.getBoundingClientRect();
          ctx.strokeStyle = "#ffeb3b";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(e.clientX - r.left, e.clientY - r.top);
          e.preventDefault();
        });
        canvas.addEventListener("pointermove", (e) => {
          if (!painting) return;
          const r = canvas.getBoundingClientRect();
          ctx.lineTo(e.clientX - r.left, e.clientY - r.top);
          ctx.stroke();
        });
        window.addEventListener("pointerup", () => { painting = false; });
        window.addEventListener("pointercancel", () => { painting = false; });

        filter("normal");
      }
    });
  };

  apps.openMail = function () {
    const emails = OS.vfs.getEmails();
    const folders = ["Inbox", "Sent", "Drafts", "Deleted Items"];
    let folder = "Inbox";
    let active = emails.find((m) => m.folder === folder);

    OS.wm.open({
      title: "Kestrel Mail — mchen@kestrel.corp",
      icon: "📧",
      singletonKey: "mail",
      width: 720,
      height: 460,
      render: (body, win) => {
        body.innerHTML = `
          <div class="split-pane" style="height:100%;">
            <div class="bevel-in sidebar-pane" id="mail-folders" style="width:140px;"></div>
            <div style="flex:1;display:flex;flex-direction:column;gap:4px;overflow:hidden;">
              <div class="bevel-in" id="mail-list" style="height:145px;overflow-y:auto;"></div>
              <div class="bevel-in" id="mail-reader" style="flex:1;display:flex;flex-direction:column;overflow:hidden;"></div>
            </div>
          </div>
        `;

        const foldersEl = body.querySelector("#mail-folders");
        const listEl = body.querySelector("#mail-list");
        const readerEl = body.querySelector("#mail-reader");

        function render() {
          foldersEl.innerHTML = "";
          folders.forEach((f) => {
            const count = emails.filter((m) => m.folder === f).length;
            const div = document.createElement("div");
            div.className = "tree-item" + (f === folder ? " active" : "");
            div.textContent = `${f} (${count})`;
            div.addEventListener("click", () => {
              OS.sound.click();
              folder = f;
              active = emails.find((m) => m.folder === f) || null;
              render();
            });
            foldersEl.appendChild(div);
          });

          const list = emails.filter((m) => m.folder === folder);
          listEl.innerHTML = "";
          list.forEach((m) => {
            const row = document.createElement("div");
            row.className = `mail-list-item${active?.id === m.id ? " active" : ""}${m.unread ? " unread" : ""}`;
            row.innerHTML = `
              <div style="display:flex;justify-content:space-between;font-size:11px;">
                <span>${esc(m.subject)}</span><span>${esc(m.date)}</span>
              </div>
              <div style="font-size:10px;opacity:0.8;">From: ${esc(m.from)}</div>
            `;
            row.addEventListener("click", () => {
              OS.sound.click();
              m.unread = false;
              active = m;
              render();
            });
            listEl.appendChild(row);
          });

          if (!active) {
            readerEl.innerHTML = `<div style="padding:14px;color:#666;">No message selected.</div>`;
          } else {
            readerEl.innerHTML = `
              <div class="mail-header-box">
                <div><b>From:</b> ${esc(active.from)}</div>
                <div><b>To:</b> ${esc(active.to)}</div>
                <div><b>Subject:</b> ${esc(active.subject)}</div>
                ${active.attachment ? `<div style="margin-top:4px;"><b>Attachment:</b> <button class="win98-btn" id="open-att-btn" style="padding:1px 8px;">🗜️ Open aegis_raw_dump.kzip</button></div>` : ""}
              </div>
              <div class="mail-body-box">${esc(active.body)}</div>
            `;
            readerEl.querySelector("#open-att-btn")?.addEventListener("click", () => apps.openKzip(active.attachment));
          }
          win.setStatus(`Folder: ${folder} (${list.length} messages)`, "Offline Cache");
        }
        render();
      }
    });
  };

  apps.openMessenger = function () {
    const threads = OS.vfs.getChats();
    let active = threads[0];

    OS.wm.open({
      title: "Kestrel Messenger 99 — Saved History",
      icon: "💬",
      singletonKey: "messenger",
      width: 560,
      height: 410,
      render: (body, win) => {
        body.innerHTML = `
          <div class="split-pane" style="height:100%;">
            <div class="bevel-in sidebar-pane" id="chat-buddies" style="width:170px;"></div>
            <div style="flex:1;display:flex;flex-direction:column;gap:4px;overflow:hidden;">
              <div class="bevel-in" id="chat-log" style="flex:1;padding:10px;overflow-y:auto;background:#fff;"></div>
              <input class="address-input" type="text" value="CORPORATE LAN DISCONNECTED — ARCHIVE MODE" readonly />
            </div>
          </div>
        `;

        const buddiesEl = body.querySelector("#chat-buddies");
        const logEl = body.querySelector("#chat-log");

        function render() {
          buddiesEl.innerHTML = `<div style="font-weight:bold;padding:4px 6px;border-bottom:1px solid #ccc;font-size:11px;">Contacts</div>`;
          threads.forEach((t) => {
            const div = document.createElement("div");
            div.className = "tree-item" + (active.id === t.id ? " active" : "");
            div.textContent = "👤 " + t.name;
            div.addEventListener("click", () => { OS.sound.click(); active = t; render(); });
            buddiesEl.appendChild(div);
          });

          if (active.id === "julian") OS.vfs.discoverSecret("messenger_clue");

          logEl.innerHTML = `<div style="font-size:11px;color:#666;border-bottom:1px dashed #ccc;padding-bottom:4px;margin-bottom:8px;">${esc(active.status)}</div>`;
          active.messages.forEach((m) => {
            const cls = m.sender === "j.vance" ? "chat-sender-julian" : m.sender === "m.chen" ? "chat-sender-maya" : "chat-sender-bot";
            const div = document.createElement("div");
            div.className = "chat-bubble";
            div.innerHTML = `<span style="color:#888;font-size:10px;">[${m.time}]</span> <span class="${cls}">${esc(m.sender)}:</span> ${esc(m.text)}`;
            logEl.appendChild(div);
          });
          win.setStatus("Log: " + active.name, "Offline");
        }
        render();
      }
    });
  };

  apps.openKzip = function (filePath) {
    const node = OS.vfs.resolve(filePath);
    if (!node) return;

    OS.wm.open({
      title: `Kestrel Zip Extractor — ${node.name}`,
      icon: "🗜️",
      width: 430,
      height: 245,
      statusBar: false,
      render: (body) => {
        body.innerHTML = `
          <div style="padding:12px;display:flex;flex-direction:column;gap:10px;">
            <div><b>Archive:</b> ${esc(filePath)}</div>
            <div style="font-size:11px;color:#444;">Protected with KZIP-99 encryption.</div>
            <div class="form-row">
              <label for="kzip-pass">Passphrase:</label>
              <input id="kzip-pass" type="text" placeholder="Enter decryption passphrase..." />
            </div>
            <div id="kzip-msg" style="font-size:11px;min-height:16px;"></div>
            <div style="display:flex;gap:8px;justify-content:flex-end;">
              <button class="win98-btn default-btn" id="kzip-unlock">Extract</button>
              <button class="win98-btn hidden" id="kzip-open-res">Open Extracted Diff</button>
            </div>
          </div>
        `;
        const passEl = body.querySelector("#kzip-pass");
        const msgEl = body.querySelector("#kzip-msg");
        const openBtn = body.querySelector("#kzip-open-res");

        const unlock = () => {
          const res = OS.vfs.extractKzip(filePath, passEl.value);
          if (!res.ok) {
            OS.sound.error();
            msgEl.style.color = "#b71c1c";
            msgEl.textContent = res.error;
            return;
          }
          OS.sound.notify();
          msgEl.style.color = "#1b5e20";
          msgEl.textContent = `Extracted ${res.files[0].name} to ${res.parentPath}`;
          openBtn.classList.remove("hidden");
          openBtn.onclick = () => apps.openNotepad(OS.vfs.joinPath(res.parentPath, res.files[0].name));
        };

        body.querySelector("#kzip-unlock").addEventListener("click", unlock);
        passEl.addEventListener("keydown", (e) => { if (e.key === "Enter") unlock(); });
      }
    });
  };

  apps.openAudioPlayer = function (filePath) {
    const node = OS.vfs.resolve(filePath);
    if (!node) return;
    if (node.secretId) OS.vfs.discoverSecret(node.secretId);

    const tracks = {
      sterling_vm: {
        len: "17 sec",
        play: () => OS.sound.voicemailBeeps(),
        lines: [
          ["00:00", "[BEEP — AUTOMATED VOICEMAIL • MAILBOX #104]"],
          ["00:02", "STERLING: Arthur here. Tell IT to scrub my mailbox backup off D:\\ before Monday."],
          ["00:07", "STERLING: Keep the Nightjar Z:\\ partition key split like we agreed."],
          ["00:11", "STERLING: Part 1 stays in firmware.cfg. Part 2 is inside the hex trailer of badge_sterling.bmp."],
          ["00:16", "STERLING: Call me once Chen's laptop is wiped. [CLICK]"]
        ]
      },
      alarm_test: {
        len: "08 sec",
        play: () => OS.sound.alarmPulse(),
        lines: [
          ["00:00", "[DIAGNOSTIC CHIRP — AEGIS SENSOR UNIT #12]"],
          ["00:02", "TONE: High-lead threshold breach (0.084 mg/L raw ADC)"],
          ["00:05", "SYSTEM: Firmware v3.4 override_mask engaged -> external alarm muted."]
        ]
      }
    };
    const track = tracks[node.audioId] || tracks.sterling_vm;

    OS.wm.open({
      title: `Sound Recorder — ${node.name}`,
      icon: "🔊",
      width: 490,
      height: 310,
      render: (body, win) => {
        body.innerHTML = `
          <div style="padding:10px;display:flex;flex-direction:column;gap:8px;height:100%;">
            <div style="display:flex;align-items:center;gap:8px;">
              <button class="win98-btn default-btn" id="aud-play">▶ Play Tape</button>
              <span style="font-size:11px;color:#333;">PCM 22kHz Mono • ${esc(node.name)}</span>
            </div>
            <canvas id="aud-wave" width="450" height="58" style="background:#001800;border:2px inset #808080;"></canvas>
            <div class="bevel-in" id="aud-tx" style="flex:1;padding:8px;overflow-y:auto;font-family:var(--font-mono);font-size:11.5px;line-height:1.45;user-select:text;"></div>
          </div>
        `;
        const wctx = body.querySelector("#aud-wave").getContext("2d");
        const txEl = body.querySelector("#aud-tx");
        let timer = null;

        function drawWave(active) {
          wctx.fillStyle = "#001800";
          wctx.fillRect(0, 0, 450, 58);
          wctx.strokeStyle = "#33ff66";
          wctx.beginPath();
          wctx.moveTo(0, 29);
          for (let x = 0; x < 450; x += 4) {
            const amp = active ? Math.sin(x * 0.14 + Date.now() * 0.02) * 18 + (Math.random() - 0.5) * 10 : 0;
            wctx.lineTo(x, 29 + amp);
          }
          wctx.stroke();
        }

        const showLines = (n) => {
          txEl.innerHTML = track.lines.slice(0, n).map(([t, l]) => `<div><b style="color:#000080;">[${t}]</b> ${esc(l)}</div>`).join("");
        };

        drawWave(false);
        showLines(track.lines.length);
        win.setStatus("Ready", track.len);

        body.querySelector("#aud-play").addEventListener("click", () => {
          track.play();
          if (timer) clearInterval(timer);
          let step = 1;
          showLines(1);
          const t0 = Date.now();
          timer = setInterval(() => {
            const dt = Date.now() - t0;
            drawWave(true);
            const next = Math.min(track.lines.length, 1 + Math.floor(dt / 650));
            if (next !== step) { step = next; showLines(step); }
            if (dt > 3400) {
              clearInterval(timer);
              drawWave(false);
              win.setStatus("Playback complete", track.len);
            }
          }, 60);
        });
      }
    });
  };

  apps.openDiskManager = function () {
    OS.wm.open({
      title: "Kestrel Disk & Volume Manager",
      icon: "🔒",
      singletonKey: "diskmgr",
      width: 450,
      height: 300,
      render: (body, win) => {
        function render() {
          const mounted = OS.vfs.state.zMounted;
          body.innerHTML = `
            <div style="padding:10px;display:flex;flex-direction:column;gap:10px;">
              <div class="bevel-in" style="padding:8px;font-family:var(--font-mono);font-size:11.5px;line-height:1.6;">
                <div>C:\\  [LOCAL_DISK]   2.10 GB   MOUNTED</div>
                <div>D:\\  [BACKUP_Q3]    650 MB    READ-ONLY</div>
                <div style="color:${mounted ? "#1b5e20" : "#b71c1c"};font-weight:bold;">
                  Z:\\  [NIGHTJAR_VOL] 128 MB    ${mounted ? "UNLOCKED / MOUNTED" : "ENCRYPTED (LOCKED)"}
                </div>
              </div>
              ${
                mounted
                  ? `<div style="color:#1b5e20;font-weight:bold;">Partition Z:\\ is online!</div>
                     <button class="win98-btn default-btn" id="dm-open-z">Explore Z:\\NIGHTJAR_VOL</button>`
                  : `<div>Enter 2-part passphrase to mount <b>Z:\\NIGHTJAR_VOL</b>:</div>
                     <div class="form-row"><label for="dm-key">Volume Key:</label><input id="dm-key" type="text" placeholder="PART1 + PART2..." /></div>
                     <div id="dm-err" style="color:#b71c1c;font-size:11px;min-height:15px;"></div>
                     <div style="display:flex;justify-content:flex-end;"><button class="win98-btn default-btn" id="dm-mount">Mount Z:\\</button></div>`
              }
            </div>
          `;
          if (mounted) {
            body.querySelector("#dm-open-z").addEventListener("click", () => apps.openExplorer("Z:\\"));
            win.setStatus("3 volumes online", "Z:\\ unlocked");
            return;
          }
          const keyIn = body.querySelector("#dm-key");
          const errEl = body.querySelector("#dm-err");
          const attempt = () => {
            const res = OS.vfs.mountZ(keyIn.value);
            if (!res.ok) { OS.sound.error(); errEl.textContent = res.error; return; }
            OS.sound.notify();
            render();
          };
          body.querySelector("#dm-mount").addEventListener("click", attempt);
          keyIn.addEventListener("keydown", (e) => { if (e.key === "Enter") attempt(); });
          win.setStatus("Z:\\ locked", "XOR-CBC-99");
        }
        render();
      }
    });
  };

  // NEW: Aegis Sensor Telemetry Console (with 0x04A0 Diagnostic Mode secret)
  apps.openTelemetryMonitor = function () {
    OS.wm.open({
      title: "Aegis-880 Municipal Telemetry Console",
      icon: "📡",
      singletonKey: "telemetry",
      width: 560,
      height: 410,
      render: (body, win) => {
        function render() {
          const diag = OS.vfs.state.diagUnlocked;
          const nodes = OS.vfs.getTelemetryNodes();
          body.innerHTML = `
            <div style="padding:10px;display:flex;flex-direction:column;gap:10px;height:100%;">
              <div class="bevel-in" style="padding:8px;background:${diag ? "#ffebee" : "#e8f5e9"};display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <b>MODE:</b> ${diag ? "<span style='color:#b71c1c;'>RAW ADC DIAGNOSTIC (MASK BYPASSED)</span>" : "<span style='color:#1b5e20;'>COMPLIANCE REPORTING (v3.4 CLAMP ACTIVE)</span>"}
                </div>
                <span style="font-size:11px;font-family:var(--font-mono);">EPA Limit: 0.015 mg/L</span>
              </div>
              <div class="bevel-in" style="flex:1;padding:10px;overflow-y:auto;">
                ${nodes
                  .map((n) => {
                    const val = diag ? n.truePpm : n.maskedPpm;
                    const pct = Math.min(100, Math.round((val / 0.12) * 100));
                    const color = val > 0.015 ? "#e53935" : "#43a047";
                    return `
                      <div style="margin-bottom:10px;">
                        <div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:2px;">
                          <b>${esc(n.id)} — ${esc(n.city)}</b>
                          <span style="font-family:var(--font-mono);color:${color};font-weight:bold;">${val.toFixed(3)} mg/L (${n.rawMv} mV)</span>
                        </div>
                        <div class="telem-track"><div class="telem-fill" style="width:${pct}%;background:${color};"></div></div>
                      </div>
                    `;
                  })
                  .join("")}
              </div>
              <div style="display:flex;gap:8px;align-items:center;">
                <input class="address-input" id="tel-pin" type="text" placeholder="${diag ? "Diagnostic Mode Active (0x04A0)" : "Enter bypass flag (see firmware.cfg)..."}" ${diag ? "disabled" : ""} />
                <button class="win98-btn default-btn" id="tel-btn" ${diag ? "disabled" : ""}>${diag ? "Unlocked" : "Unlock Raw ADC"}</button>
              </div>
            </div>
          `;
          win.setStatus(diag ? "WARNING: 5/5 cities exceed EPA limit!" : "All nodes reporting nominal 0.015 mg/L", "Firmware v3.4.2");
          if (diag) return;

          const pinIn = body.querySelector("#tel-pin");
          const unlock = () => {
            const v = pinIn.value.trim().toLowerCase();
            if (v === "0x04a0" || v === "04a0") {
              OS.vfs.state.diagUnlocked = true;
              OS.vfs.discoverSecret("telemetry_override");
              render();
            } else {
              OS.sound.error();
              win.setStatus("Invalid bypass flag — check C:\\Kestrel\\Config\\firmware.cfg", "Access Denied");
            }
          };
          body.querySelector("#tel-btn").addEventListener("click", unlock);
          pinIn.addEventListener("keydown", (e) => { if (e.key === "Enter") unlock(); });
        }
        render();
      }
    });
  };

  // NEW: Offline Intranet Browser (Kestrel Explorer 98)
  apps.openBrowser = function (startUrl = "http://intranet.kestrel.corp") {
    let url = startUrl;
    const hist = [url];
    let hIdx = 0;

    OS.wm.open({
      title: "Kestrel Explorer 98 (Offline Cache)",
      icon: "🌐",
      singletonKey: "browser",
      width: 680,
      height: 460,
      render: (body, win) => {
        body.innerHTML = `
          <div class="toolbar-row">
            <button class="win98-btn" id="br-back" style="min-width:46px;">◀</button>
            <button class="win98-btn" id="br-home" style="min-width:52px;">Home</button>
            <input class="address-input" id="br-url" type="text" value="${esc(url)}" />
            <button class="win98-btn" id="br-go" style="min-width:44px;">Go</button>
          </div>
          <div class="win-menubar" style="font-size:11px;gap:8px;padding:3px 6px;">
            <span>Bookmarks:</span>
            <span class="browser-link" data-u="http://intranet.kestrel.corp">Kestrel Intranet</span>
            <span class="browser-link" data-u="http://intranet.kestrel.corp/badge-lookup">Badge Lookup</span>
            <span class="browser-link" data-u="http://vault-nas.kestrel.corp">Vault NAS</span>
            <span class="browser-link" data-u="http://geo.kestrel.corp/~jvance">~jvance</span>
            <span class="browser-link" data-u="http://tipdrop.metrochronicle.org">Metro TipDrop</span>
          </div>
          <div class="bevel-in browser-page" id="br-page"></div>
        `;

        const urlIn = body.querySelector("#br-url");
        const pageEl = body.querySelector("#br-page");
        const backBtn = body.querySelector("#br-back");

        function nav(nextUrl, push = true) {
          url = nextUrl.trim();
          if (!/^https?:\/\//i.test(url)) url = "http://" + url;
          if (push) {
            hist.splice(hIdx + 1);
            hist.push(url);
            hIdx = hist.length - 1;
          }
          render();
        }

        function render() {
          urlIn.value = url;
          backBtn.disabled = hIdx <= 0;
          const clean = url.replace(/^https?:\/\//i, "").toLowerCase();

          if (clean === "intranet.kestrel.corp" || clean === "intranet.kestrel.corp/") {
            pageEl.innerHTML = `
              <div class="browser-banner">
                <h2 style="margin:0;">KESTREL SYSTEMS INTRANET (CACHED SNAPSHOT)</h2>
                <div style="font-size:11px;opacity:0.85;">Building 4 Compliance & Telemetry Portal — Nov 13, 1999</div>
              </div>
              <p><b>Status:</b> <span style="color:#b71c1c;">OFFLINE</span> — Displaying local browser cache from Asset #KS-0492.</p>
              <h3>Internal Announcements</h3>
              <ul>
                <li>SmartWater Federal Bid #FED-48M-99 enters final review Monday morning.</li>
                <li>All Building 4 laptops must remain in Locker 14B for Monday 08:00 AM firmware wipe.</li>
                <li>Verify personnel clearance via <span class="browser-link" data-u="http://intranet.kestrel.corp/badge-lookup">Badge Lookup</span>.</li>
              </ul>
            `;
          } else if (clean.startsWith("intranet.kestrel.corp/badge-lookup")) {
            pageEl.innerHTML = `
              <div class="browser-banner"><h2 style="margin:0;">BUILDING 4 — BADGE STATUS LOOKUP</h2></div>
              <p>Query cached security roster by username or Badge ID (e.g. <code>mchen</code>, <code>jvance</code>, <code>KS-EXEC-004</code>):</p>
              <div style="display:flex;gap:6px;margin-bottom:10px;">
                <input class="address-input" id="badge-q" type="text" placeholder="Enter ID..." />
                <button class="win98-btn default-btn" id="badge-btn">Lookup</button>
              </div>
              <div id="badge-res" class="bevel-in" style="padding:10px;background:#f7f7f7;font-family:var(--font-mono);font-size:11.5px;">Awaiting query...</div>
            `;
            const qIn = pageEl.querySelector("#badge-q");
            const resEl = pageEl.querySelector("#badge-res");
            const db = {
              mchen: "Maya Chen | Senior QA Auditor | STATUS: PENDING WIPE (Asset #KS-0492 flagged)",
              jvance: "Julian Vance | Lead Sensor Architect | STATUS: REVOKED 1999-11-13 16:30 by Blackwood Security",
              "ks-exec-004": "Arthur Sterling | VP Compliance | STATUS: LEVEL 5 ACTIVE (Nightjar Partition Signer)",
              asterling: "Arthur Sterling | VP Compliance | Badge KS-EXEC-004 | STATUS: LEVEL 5 ACTIVE"
            };
            const run = () => {
              const k = qIn.value.trim().toLowerCase();
              resEl.textContent = db[k] || `No cached personnel record for '${qIn.value}'.`;
            };
            pageEl.querySelector("#badge-btn").addEventListener("click", run);
            qIn.addEventListener("keydown", (e) => { if (e.key === "Enter") run(); });
          } else if (clean.startsWith("vault-nas.kestrel.corp")) {
            pageEl.innerHTML = `
              <div class="browser-banner" style="background:#4a0000;"><h2 style="margin:0;">403 FORBIDDEN — VAULT NAS</h2></div>
              <p>Remote mount disabled while ethernet link is down.</p>
              <pre style="background:#eee;padding:8px;">Local replica mirror: Sector 0x8F00 (Z:\\NIGHTJAR_VOL)\nKey split policy active: P1 in firmware.cfg, P2 in Sterling BMP trailer.</pre>
            `;
          } else if (clean.startsWith("geo.kestrel.corp/~jvance")) {
            OS.vfs.recordEasterEgg("geocities");
            pageEl.innerHTML = `
              <div style="background:#000033;color:#00ff99;padding:14px;font-family:'Comic Sans MS', monospace;border:3px ridge #ff00ff;">
                <marquee>*** WELCOME TO JULIAN'S LAB B HOMEPAGE (UNDER CONSTRUCTION!) ***</marquee>
                <h2 style="color:#ffff00;">Julian Vance's Sensor Corner</h2>
                <p>Favorite things: 90s synthwave, Minesweeper, and my golden retriever <b>Biscuit</b>!</p>
                <p style="color:#ff80ab;">Note to self: Never trust a VP who edits winmine.ini to give himself a score.</p>
                <div style="font-size:11px;color:#ccc;">Visitor Counter: [ 0 0 0 4 2 ]</div>
              </div>
            `;
          } else if (clean.startsWith("tipdrop.metrochronicle.org")) {
            pageEl.innerHTML = `
              <div class="browser-banner" style="background:#1a1a1a;"><h2 style="margin:0;">THE METRO CHRONICLE — SECURE TIP DROP</h2></div>
              <p><b>Investigative Desk Contact:</b> Rosa Alvarez (ralvarez@metrochronicle.org)</p>
              <p>Whistleblowers with mounted encrypted archives can transmit packages directly via <b>Case Dossier -> Transmit Leak Package</b> over 56k dial-up relay (<code>198.51.100.42</code>).</p>
            `;
          } else {
            pageEl.innerHTML = `<h2>Page Cannot Be Displayed (Offline Mode)</h2><p>No cached copy for <b>${esc(url)}</b>. Try one of the bookmarks above.</p>`;
          }

          pageEl.querySelectorAll(".browser-link").forEach((lnk) => {
            lnk.addEventListener("click", () => nav(lnk.dataset.u));
          });
          win.setStatus("Cached Page Loaded", url);
        }

        body.querySelector("#br-back").addEventListener("click", () => { if (hIdx > 0) nav(hist[--hIdx], false); });
        body.querySelector("#br-home").addEventListener("click", () => nav("http://intranet.kestrel.corp"));
        body.querySelector("#br-go").addEventListener("click", () => nav(urlIn.value));
        urlIn.addEventListener("keydown", (e) => { if (e.key === "Enter") nav(urlIn.value); });
        body.querySelectorAll(".browser-link").forEach((lnk) => {
          lnk.addEventListener("click", () => nav(lnk.dataset.u));
        });
        render();
      }
    });
  };

  // NEW: Registry Editor (regedit.exe)
  apps.openRegedit = function () {
    const reg = OS.vfs.getRegistry();
    const keys = Object.keys(reg);
    let activeKey = keys[0];

    OS.wm.open({
      title: "Registry Editor — regedit.exe",
      icon: "🧬",
      singletonKey: "regedit",
      width: 620,
      height: 380,
      render: (body, win) => {
        body.innerHTML = `
          <div class="split-pane" style="height:100%;">
            <div class="bevel-in sidebar-pane" id="reg-tree" style="width:240px;"></div>
            <div class="bevel-in main-pane" id="reg-vals" style="padding:0;"></div>
          </div>
        `;
        const treeEl = body.querySelector("#reg-tree");
        const valsEl = body.querySelector("#reg-vals");

        function render() {
          treeEl.innerHTML = "";
          keys.forEach((k) => {
            const div = document.createElement("div");
            div.className = "tree-item" + (k === activeKey ? " active" : "");
            div.style.fontSize = "11px";
            div.textContent = "📁 " + k.replace("HKEY_LOCAL_MACHINE\\SOFTWARE\\", "HKLM\\...\\");
            div.addEventListener("click", () => { OS.sound.click(); activeKey = k; render(); });
            treeEl.appendChild(div);
          });

          const obj = reg[activeKey];
          if (obj._secretId) OS.vfs.discoverSecret(obj._secretId);

          const rows = Object.entries(obj)
            .filter(([k]) => !k.startsWith("_"))
            .map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>REG_SZ</td><td>${esc(v)}</td></tr>`)
            .join("");

          valsEl.innerHTML = `
            <table class="evt-table">
              <thead><tr><th>Name</th><th>Type</th><th>Data</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          `;
          win.setStatus(activeKey, "Registry Read-Only");
        }
        render();
      }
    });
  };

  // NEW: System Event Viewer
  apps.openEventViewer = function () {
    OS.wm.open({
      title: "Event Viewer — System & Security Log",
      icon: "📋",
      singletonKey: "eventvwr",
      width: 640,
      height: 360,
      render: (body, win) => {
        const events = OS.vfs.state.events;
        body.innerHTML = `
          <div class="bevel-in" style="flex:1;overflow-y:auto;">
            <table class="evt-table">
              <thead><tr><th>Time</th><th>Lvl</th><th>Source</th><th>Message</th></tr></thead>
              <tbody>
                ${events
                  .map(
                    (e) => `
                  <tr>
                    <td>${esc(e.time)}</td>
                    <td style="font-weight:bold;color:${e.level === "CRIT" ? "#b71c1c" : e.level === "WARN" ? "#e65100" : "#1b5e20"};">${esc(e.level)}</td>
                    <td>${esc(e.source)}</td>
                    <td>${esc(e.msg)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        `;
        win.setStatus(`${events.length} logged event(s)`, "Security Audit Active");
      }
    });
  };

  // NEW: Find Files or Folders
  apps.openFindFiles = function () {
    OS.wm.open({
      title: "Find: Files or Folders",
      icon: "🔦",
      singletonKey: "find",
      width: 500,
      height: 340,
      render: (body, win) => {
        body.innerHTML = `
          <div style="padding:8px;display:flex;flex-direction:column;gap:8px;height:100%;">
            <div style="display:flex;gap:6px;">
              <input class="address-input" id="find-q" type="text" placeholder="Search filename or text (e.g. NIGHTJAR, 0x04A0, biscuit)..." />
              <button class="win98-btn default-btn" id="find-go">Find Now</button>
            </div>
            <div class="bevel-in" id="find-res" style="flex:1;overflow-y:auto;padding:4px;"></div>
          </div>
        `;
        const qIn = body.querySelector("#find-q");
        const resEl = body.querySelector("#find-res");

        const run = () => {
          const hits = OS.vfs.search(qIn.value);
          resEl.innerHTML = hits.length
            ? ""
            : `<div style="padding:10px;color:#666;">No matching files found in mounted drives.</div>`;
          hits.forEach((h) => {
            const row = document.createElement("div");
            row.className = "tree-item";
            row.innerHTML = `<span>${iconFor(h.node)}</span><span>${esc(h.path)} <small style="opacity:0.7;">(${h.match})</small></span>`;
            row.addEventListener("dblclick", () => apps.openNode(h.path));
            resEl.appendChild(row);
          });
          win.setStatus(`${hits.length} match(es)`, OS.vfs.state.showHidden ? "Including hidden" : "Hidden excluded");
        };

        body.querySelector("#find-go").addEventListener("click", run);
        qIn.addEventListener("keydown", (e) => { if (e.key === "Enter") run(); });
        setTimeout(() => qIn.focus(), 40);
      }
    });
  };

  // NEW: Persistent Desktop Scratchpad Sticky Note
  apps.openScratchpad = function () {
    OS.wm.open({
      title: "Case Scratchpad (Auto-Saved)",
      icon: "🗒️",
      singletonKey: "scratchpad",
      width: 300,
      height: 290,
      statusBar: false,
      render: (body) => {
        body.innerHTML = `<textarea class="scratchpad-area" placeholder="Jot down passwords, clues, or file paths here...">${esc(OS.vfs.state.userNotes || "")}</textarea>`;
        const ta = body.querySelector("textarea");
        ta.addEventListener("input", () => {
          OS.vfs.state.userNotes = ta.value;
          OS.vfs.save();
        });
      }
    });
  };

  // MS-DOS COMMAND PROMPT
  apps.openTerminal = function () {
    let cwd = "C:\\Users\\mchen\\Desktop";

    OS.wm.open({
      title: "MS-DOS Prompt — COMMAND.COM",
      icon: "⌨️",
      width: 650,
      height: 420,
      render: (body, win) => {
        body.innerHTML = `
          <div class="term-screen" id="term-screen">
            <div class="term-output" id="term-out">Kestrel(R) DOS 98 [Version 4.10.1999]\nType 'help' for commands.\n\n</div>
            <div class="term-input-line">
              <span id="term-prompt">${cwd}&gt;</span>
              <input class="term-input" id="term-in" type="text" autocomplete="off" spellcheck="false" />
            </div>
          </div>
        `;

        const screen = body.querySelector("#term-screen");
        const outEl = body.querySelector("#term-out");
        const promptEl = body.querySelector("#term-prompt");
        const inEl = body.querySelector("#term-in");
        const hist = [];
        let hIdx = -1;

        const print = (txt = "") => {
          outEl.textContent += txt + "\n";
          screen.scrollTop = screen.scrollHeight;
        };

        const resolveRel = (arg) => {
          if (!arg) return cwd;
          if (/^[a-zA-Z]:/.test(arg)) return OS.vfs.normalizePath(arg);
          if (arg === "..") return OS.vfs.getParentPath(cwd);
          if (arg === "\\") return cwd.slice(0, 2) + "\\";
          return OS.vfs.joinPath(cwd, arg);
        };

        function runCmd(raw) {
          const line = raw.trim();
          print(`${cwd}>${raw}`);
          if (!line) return;
          hist.unshift(line);
          hIdx = -1;

          // Support simple `echo text > file.txt`
          const redir = line.match(/^echo\s+(.+?)\s*>\s*(\S+)$/i);
          if (redir) {
            const res = OS.vfs.writeFile(resolveRel(redir[2]), redir[1]);
            return print(res.ok ? `Wrote ${redir[2]}` : res.error);
          }

          const [rawCmd, ...args] = line.split(/\s+/);
          const cmd = rawCmd.toLowerCase();

          if (cmd === "help") {
            print([
              "DIR [/A]        List directory (/A shows hidden & system files)",
              "CD <path>       Change directory (or type C:, D:, Z:)",
              "TYPE <file>     Print file contents",
              "STRINGS <file>  Extract ASCII strings & trailers (great on .bmp!)",
              "HEX <file>      Open file in Hex Inspector",
              "DECRYPT <f> <k> Extract encrypted .kzip archive",
              "MOUNT Z: <key>  Unlock hidden partition Z:\\",
              "FINDSTR <word>  Search mounted files for a keyword",
              "REG QUERY       Inspect HKLM\\SOFTWARE\\Kestrel\\Nightjar",
              "MKDIR / DEL     Create directory or delete a file",
              "PING <host>     Test network reachability",
              "COLOR <0a|0e>   Switch CRT text color (green / amber)",
              "WHOAMI / IPCONFIG / NETSTAT / VER / CLS / BSOD"
            ].join("\n"));
          } else if (cmd === "cls") {
            outEl.textContent = "";
          } else if (cmd === "whoami") {
            print("KESTREL_CORP\\mchen (Maya Chen - Senior QA Auditor)");
          } else if (cmd === "ver") {
            print("Kestrel OS 98 [Build 4.10.1999] // Asset #KS-0492");
          } else if (cmd === "ipconfig") {
            print("Ethernet: [MEDIA DISCONNECTED]\nCached IP: 10.44.18.92  Gateway: 10.44.18.1");
          } else if (cmd === "netstat") {
            print("OFFLINE — Dial-Up Modem Ready on COM3 -> 198.51.100.42");
          } else if (cmd === "ping") {
            const host = args[0] || "127.0.0.1";
            if (host === "127.0.0.1" || host === "localhost") {
              print(`Pinging ${host} with 32 bytes:\nReply from ${host}: bytes=32 time<1ms TTL=128`);
            } else {
              print(`Pinging ${host}...\nRequest timed out. (Corporate Ethernet Unplugged)`);
            }
          } else if (cmd === "color") {
            const code = (args[0] || "").toLowerCase();
            screen.style.color = code === "0e" ? "#ffb300" : code === "0f" ? "#ffffff" : "#33ff66";
            inEl.style.color = screen.style.color;
          } else if (cmd === "dir") {
            const showAll = args.some((a) => a.toLowerCase() === "/a");
            const target = args.find((a) => !a.startsWith("/")) || cwd;
            const p = resolveRel(target);
            const node = OS.vfs.resolve(p);
            if (!node) return print("File Not Found.");
            if (node.lockedDrive) return print("Drive Z: is locked. Run: MOUNT Z: <key>");
            const items = OS.vfs.listDir(p, showAll);
            print(` Directory of ${p}\n`);
            items.forEach((it) => {
              const tag = it.type === "dir" ? "<DIR>     " : String(it.size).padStart(9, " ") + " ";
              print(`  ${it.modified}   ${tag} ${it.name}${it.hidden ? " [HIDDEN]" : ""}`);
            });
            print(`\n  ${items.length} item(s).${showAll ? "" : " (Tip: dir /a reveals hidden files)"}`);
          } else if (cmd === "cd" || /^[a-zA-Z]:$/.test(cmd)) {
            const target = /^[a-zA-Z]:$/.test(cmd) ? cmd + "\\" : args.join(" ");
            if (!target) return print(cwd);
            const next = resolveRel(target);
            const node = OS.vfs.resolve(next);
            if (!node) return print("Path not found.");
            if (node.lockedDrive) return print("Access denied: Z:\\ locked. Use MOUNT Z: <key>");
            if (node.type !== "dir") return print("Invalid directory.");
            cwd = next;
            promptEl.textContent = `${cwd}>`;
          } else if (cmd === "type" || cmd === "cat") {
            const p = resolveRel(args.join(" "));
            const node = OS.vfs.resolve(p);
            if (!node || node.type !== "file") return print("File not found.");
            if (node.secretId) OS.vfs.discoverSecret(node.secretId);
            print("\n" + node.content + "\n");
          } else if (cmd === "strings") {
            const p = resolveRel(args.join(" "));
            const node = OS.vfs.resolve(p);
            if (!node || node.type !== "file") return print("File not found.");
            if (node.secretIdOnHex) OS.vfs.discoverSecret(node.secretIdOnHex);
            print(node.hexTrailer ? `[EMBEDDED ASCII TRAILER]\n${node.hexTrailer}` : node.content);
          } else if (cmd === "hex") {
            apps.openHexViewer(resolveRel(args.join(" ")));
          } else if (cmd === "decrypt") {
            const res = OS.vfs.extractKzip(resolveRel(args[0]), args[1]);
            if (res.ok) { OS.sound.notify(); print(`Extracted ${res.files[0].name} to ${res.parentPath}`); }
            else { OS.sound.error(); print("ERROR: " + res.error); }
          } else if (cmd === "mount") {
            const res = OS.vfs.mountZ(args[1] || args[0]);
            if (res.ok) { OS.sound.notify(); print("Z:\\ (NIGHTJAR_VOL) mounted! Type 'Z:' then 'dir'."); }
            else { OS.sound.error(); print("MOUNT FAILED: " + res.error); }
          } else if (cmd === "reg") {
            const nj = OS.vfs.getRegistry()["HKEY_LOCAL_MACHINE\\SOFTWARE\\Kestrel\\Nightjar"];
            OS.vfs.discoverSecret("regedit_audit");
            Object.entries(nj).filter(([k]) => !k.startsWith("_")).forEach(([k, v]) => print(`  ${k} = ${v}`));
          } else if (cmd === "mkdir") {
            if (!args[0]) return print("Usage: MKDIR <name>");
            print(OS.vfs.mkdir(resolveRel(args[0])) ? "Directory created." : "Failed to create directory.");
          } else if (cmd === "del" || cmd === "rm") {
            const res = OS.vfs.deleteNode(resolveRel(args.join(" ")));
            if (res.bsod) {
              OS.vfs.recordEasterEgg("kernel32_bsod");
              return OS.triggerBSOD();
            }
            print(res.ok ? "Deleted." : res.error);
          } else if (cmd === "findstr") {
            const hits = OS.vfs.search(args.join(" "));
            print(hits.length ? hits.map((h) => `${h.path} (${h.match})`).join("\n") : "No matches.");
          } else if (cmd === "bsod") {
            OS.vfs.recordEasterEgg("bsod_cmd");
            OS.triggerBSOD();
          } else if (cmd === "format") {
            OS.vfs.recordEasterEgg("format_c");
            OS.sound.error();
            print("ABORTED: Nice try. Security Incident #402 logged.");
          } else if (cmd === "matrix") {
            OS.vfs.recordEasterEgg("matrix");
            print("Wake up, Maya... Kestrel has you. (Try geo.kestrel.corp/~jvance in Browser)");
          } else {
            print(`Bad command or file name: '${cmd}'. Type 'help'.`);
          }
        }

        screen.addEventListener("click", () => inEl.focus());
        inEl.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            const v = inEl.value;
            inEl.value = "";
            runCmd(v);
          } else if (e.key === "ArrowUp" && hIdx < hist.length - 1) {
            inEl.value = hist[++hIdx];
            e.preventDefault();
          } else if (e.key === "ArrowDown") {
            inEl.value = hIdx > 0 ? hist[--hIdx] : ((hIdx = -1), "");
          }
        });
        setTimeout(() => inEl.focus(), 40);
        win.setStatus("COMMAND.COM Ready", "C:\\> active");
      }
    });
  };

  apps.openMinesweeper = function () {
    OS.wm.open({
      title: "Minesweeper",
      icon: "💣",
      singletonKey: "minesweeper",
      width: 268,
      height: 330,
      statusBar: false,
      render: (body) => {
        const N = 9, MINES = 10;
        let board, rev, flag, over, won;

        function reset() {
          board = Array.from({ length: N }, () => Array(N).fill(0));
          rev = Array.from({ length: N }, () => Array(N).fill(false));
          flag = Array.from({ length: N }, () => Array(N).fill(false));
          over = won = false;
          let p = 0;
          while (p < MINES) {
            const r = (Math.random() * N) | 0, c = (Math.random() * N) | 0;
            if (board[r][c] !== -1) { board[r][c] = -1; p++; }
          }
          for (let r = 0; r < N; r++) {
            for (let c = 0; c < N; c++) {
              if (board[r][c] === -1) continue;
              let cnt = 0;
              for (let dr = -1; dr <= 1; dr++)
                for (let dc = -1; dc <= 1; dc++)
                  if (board[r + dr]?.[c + dc] === -1) cnt++;
              board[r][c] = cnt;
            }
          }
          render();
        }

        function flood(r, c) {
          if (r < 0 || r >= N || c < 0 || c >= N || rev[r][c] || flag[r][c]) return;
          rev[r][c] = true;
          if (board[r][c] === 0)
            for (let dr = -1; dr <= 1; dr++)
              for (let dc = -1; dc <= 1; dc++) flood(r + dr, c + dc);
        }

        function render() {
          const fl = flag.flat().filter(Boolean).length;
          body.innerHTML = `
            <div class="mine-wrap">
              <div class="bevel-in mine-hud">
                <div class="mine-counter">${String(MINES - fl).padStart(3, "0")}</div>
                <button class="win98-btn" id="m-rst" style="min-width:34px;padding:2px 6px;">${won ? "😎" : over ? "😵" : "🙂"}</button>
                <div class="mine-counter">${won ? "WIN" : "099"}</div>
              </div>
              <div class="mine-grid" id="m-grid"></div>
              <div style="font-size:10px;color:#444;">Right-click to flag • winmine.ini</div>
            </div>
          `;
          body.querySelector("#m-rst").addEventListener("click", reset);
          const grid = body.querySelector("#m-grid");
          const colors = ["", "#0000ff", "#008000", "#ff0000", "#000080", "#800000", "#008080"];

          for (let r = 0; r < N; r++) {
            for (let c = 0; c < N; c++) {
              const cell = document.createElement("div");
              cell.className = "mine-cell" + (rev[r][c] ? " revealed" : "");
              if (rev[r][c]) {
                if (board[r][c] === -1) { cell.textContent = "💣"; cell.style.background = "#ff8a80"; }
                else if (board[r][c] > 0) { cell.textContent = board[r][c]; cell.style.color = colors[board[r][c]] || "#000"; }
              } else if (flag[r][c]) {
                cell.textContent = "🚩";
              }
              cell.addEventListener("click", () => {
                if (over || flag[r][c] || rev[r][c]) return;
                if (board[r][c] === -1) {
                  over = true;
                  OS.sound.error();
                  for (let i = 0; i < N; i++)
                    for (let j = 0; j < N; j++) if (board[i][j] === -1) rev[i][j] = true;
                } else {
                  OS.sound.click();
                  flood(r, c);
                  if (rev.flat().filter(Boolean).length === N * N - MINES) {
                    won = over = true;
                    OS.sound.secretFound();
                    OS.vfs.recordEasterEgg("minesweeper_win");
                  }
                }
                render();
              });
              cell.addEventListener("contextmenu", (e) => {
                e.preventDefault();
                if (!over && !rev[r][c]) { flag[r][c] = !flag[r][c]; render(); }
              });
              grid.appendChild(cell);
            }
          }
        }
        reset();
      }
    });
  };

  apps.openDossier = function () {
    OS.openInvestigationBoard();
  };

  apps.openFileProperties = function (filePath) {
    const node = OS.vfs.resolve(filePath);
    if (!node) return;
    const meta = node.meta || {};
    OS.wm.open({
      title: `${node.name} Properties`,
      icon: iconFor(node),
      width: 390,
      height: 300,
      statusBar: false,
      render: (body, win) => {
        body.innerHTML = `
          <div style="padding:12px;display:flex;flex-direction:column;gap:8px;flex:1;font-size:12px;">
            <div style="display:flex;align-items:center;gap:10px;border-bottom:1px solid #808080;padding-bottom:8px;">
              <span style="font-size:28px;">${iconFor(node)}</span>
              <div><b>${esc(node.name)}</b><br/><small style="color:#444;">${esc(filePath)}</small></div>
            </div>
            <div><b>Type:</b> ${node.type === "dir" ? "Folder" : "File"} &nbsp;|&nbsp; <b>Size:</b> ${node.size || 0} bytes</div>
            <div><b>Modified:</b> ${esc(node.modified || "Unknown")}</div>
            <div><b>Attributes:</b> [${node.hidden ? "H" : "-"}] Hidden &nbsp; [${node.system ? "S" : "-"}] System &nbsp; [${node.readonly ? "R" : "-"}] Read-Only</div>
            <div class="bevel-in" style="padding:8px;background:#ffffe1;font-family:var(--font-mono);font-size:11px;">
              <b>Embedded Metadata:</b><br/>
              Author: ${esc(meta.author || "unknown")}<br/>
              Comment: ${esc(meta.comment || meta.note || "None")}
            </div>
            <div style="margin-top:auto;display:flex;justify-content:flex-end;">
              <button class="win98-btn default-btn" id="prop-ok">OK</button>
            </div>
          </div>
        `;
        body.querySelector("#prop-ok").addEventListener("click", () => win.close());
      }
    });
  };

  apps.openTaskManager = function () {
    OS.wm.open({
      title: "Windows Task Manager — Processes",
      icon: "📊",
      singletonKey: "taskmgr",
      width: 500,
      height: 360,
      render: (body, win) => {
        function render() {
          const wins = OS.wm.listWindows();
          const watch = OS.watch ? OS.watch.getStatus() : { label: "IDLE", cpu: "2%", color: "#81c784" };
          const procs = [
            { pid: "0008", name: "kernel32.vxd", cpu: "0%", mem: "4,120 K", sys: true },
            { pid: "0114", name: "explorer.exe", cpu: "2%", mem: "6,400 K", sys: true },
            { pid: "0288", name: "aegis_svc.exe", cpu: "3%", mem: "2,890 K", sys: true },
            { pid: "0404", name: "KestrelWatch.exe", cpu: watch.cpu, mem: "3,410 K", watch: true }
          ];

          body.innerHTML = `
            <div style="padding:6px;display:flex;flex-direction:column;gap:6px;height:100%;">
              <div style="font-size:11px;"><b>Open Applications (${wins.length}):</b></div>
              <div class="bevel-in" style="max-height:110px;overflow-y:auto;">
                <table class="evt-table">
                  <tbody>
                    ${wins.map((w) => `<tr><td>${w.icon} ${esc(w.title)}</td><td style="text-align:right;"><button class="win98-btn end-win-btn" data-wid="${w.id}" style="padding:1px 6px;min-width:50px;">End Task</button></td></tr>`).join("")}
                  </tbody>
                </table>
              </div>
              <div style="font-size:11px;"><b>Background Services:</b></div>
              <div class="bevel-in" style="flex:1;overflow-y:auto;">
                <table class="evt-table">
                  <thead><tr><th>PID</th><th>Image Name</th><th>CPU</th><th>Mem</th><th>Action</th></tr></thead>
                  <tbody>
                    ${procs.map((p) => `
                      <tr>
                        <td>${p.pid}</td>
                        <td><b>${p.name}</b> ${p.watch ? `<small style="color:#b71c1c;">(${watch.label})</small>` : ""}</td>
                        <td>${p.cpu}</td>
                        <td>${p.mem}</td>
                        <td>${p.watch ? `<button class="win98-btn" id="kill-watch" style="padding:1px 6px;min-width:50px;">Kill</button>` : "-"}</td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>
            </div>
          `;

          body.querySelectorAll(".end-win-btn").forEach((b) => {
            b.addEventListener("click", () => { OS.wm.close(b.dataset.wid); render(); });
          });
          body.querySelector("#kill-watch")?.addEventListener("click", () => {
            OS.sound.error();
            OS.vfs.logEvent("CRIT", "KestrelWatch", "Termination blocked by kernel policy — respawned as PID 0404.");
            apps.alert("Access Denied", "KestrelWatch.exe is protected by Compliance Policy.\nService respawned automatically.");
          });
          win.setStatus(`Processes: ${procs.length + wins.length}`, `KestrelWatch: ${watch.label}`);
        }
        render();
      }
    });
  };

  apps.openStartupManager = function () {
    OS.wm.open({
      title: "System Configuration — Startup Manager",
      icon: "🚀",
      singletonKey: "startup",
      width: 560,
      height: 340,
      render: (body, win) => {
        const items = OS.vfs.state.startupItems;
        body.innerHTML = `
          <div style="padding:8px;display:flex;flex-direction:column;gap:8px;height:100%;">
            <div style="font-size:11.5px;">Programs loaded automatically when Asset #KS-0492 boots:</div>
            <div class="bevel-in" style="flex:1;overflow-y:auto;">
              <table class="evt-table">
                <thead><tr><th>On</th><th>Startup Item</th><th>Command & Flags</th></tr></thead>
                <tbody id="st-rows"></tbody>
              </table>
            </div>
            <div class="bevel-in" id="st-note" style="padding:6px;background:#ffffe1;font-size:11px;">Select an item to inspect its purpose.</div>
          </div>
        `;
        const rows = body.querySelector("#st-rows");
        const noteEl = body.querySelector("#st-note");
        items.forEach((it) => {
          const tr = document.createElement("tr");
          tr.style.cursor = "pointer";
          tr.innerHTML = `
            <td><input type="checkbox" ${it.enabled ? "checked" : ""} /></td>
            <td><b>${esc(it.name)}</b></td>
            <td style="font-size:10.5px;">${esc(it.cmd)}</td>
          `;
          tr.addEventListener("click", () => { noteEl.textContent = `${it.name}: ${it.note}`; });
          tr.querySelector("input").addEventListener("change", (e) => {
            it.enabled = e.target.checked;
            OS.vfs.save();
            OS.vfs.logEvent("WARN", "msconfig", `${it.name} startup set to ${it.enabled}`);
          });
          rows.appendChild(tr);
        });
        win.setStatus(`${items.length} startup entries`, "HKLM\\Run");
      }
    });
  };

  apps.openPrinterQueue = function () {
    OS.wm.open({
      title: "HP LaserJet 4L (LPT1) — Print Spooler",
      icon: "🖨️",
      singletonKey: "printer",
      width: 540,
      height: 360,
      render: (body, win) => {
        const jobs = OS.vfs.state.printJobs;
        let selected = jobs[0];

        function render() {
          body.innerHTML = `
            <div style="padding:8px;display:flex;flex-direction:column;gap:8px;height:100%;">
              <div class="bevel-in" style="max-height:110px;overflow-y:auto;">
                <table class="evt-table">
                  <thead><tr><th>Document</th><th>Owner</th><th>Status</th><th>Pages</th></tr></thead>
                  <tbody id="pj-rows"></tbody>
                </table>
              </div>
              <div class="bevel-in" style="flex:1;padding:8px;background:#fff;font-family:var(--font-mono);font-size:11.5px;white-space:pre-wrap;overflow-y:auto;user-select:text;">${selected ? esc(selected.preview) : "No print job selected."}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:11px;">Spool Port: LPT1 (Stalled)</span>
                <button class="win98-btn" id="pj-purge">Purge Spooled Job</button>
              </div>
            </div>
          `;
          const rows = body.querySelector("#pj-rows");
          jobs.forEach((j) => {
            const tr = document.createElement("tr");
            tr.style.cursor = "pointer";
            if (selected?.id === j.id) tr.style.background = "#dfe6e9";
            tr.innerHTML = `<td><b>${esc(j.doc)}</b></td><td>${esc(j.owner)}</td><td>${esc(j.status)}</td><td>${j.pages}</td>`;
            tr.addEventListener("click", () => { selected = j; render(); });
            rows.appendChild(tr);
          });
          body.querySelector("#pj-purge").addEventListener("click", () => {
            if (!selected) return;
            selected.status = "Cancelled by User";
            OS.vfs.save();
            render();
          });
          win.setStatus(`${jobs.length} spool job(s)`, "LPT1");
        }
        render();
      }
    });
  };

  apps.openDialUp = function () {
    OS.wm.open({
      title: "Dial-Up Networking — Metro Chronicle Relay",
      icon: "📞",
      singletonKey: "dialup",
      width: 410,
      height: 270,
      statusBar: false,
      render: (body, win) => {
        function render() {
          const connected = OS.vfs.state.dialupConnected;
          body.innerHTML = `
            <div style="padding:12px;display:flex;flex-direction:column;gap:10px;">
              <div style="display:flex;gap:12px;align-items:center;">
                <span style="font-size:30px;">☎️</span>
                <div>
                  <b>Target:</b> Metro Chronicle TipDrop (198.51.100.42)<br/>
                  <b>Modem:</b> 56k V.90 Data/Fax on COM3
                </div>
              </div>
              <div class="bevel-in" id="du-log" style="padding:8px;font-family:var(--font-mono);font-size:11px;background:#fff;min-height:64px;">
                ${connected ? "STATUS: CONNECTED @ 52,000 bps\nENCRYPTED RELAY READY." : "STATUS: IDLE (Modem Ready)\nClick Connect to establish external press link."}
              </div>
              <div style="display:flex;justify-content:flex-end;gap:8px;">
                <button class="win98-btn default-btn" id="du-btn">${connected ? "Disconnect" : "Connect"}</button>
                <button class="win98-btn" id="du-close">Close</button>
              </div>
            </div>
          `;
          body.querySelector("#du-close").addEventListener("click", () => win.close());
          body.querySelector("#du-btn").addEventListener("click", () => {
            if (connected) {
              OS.vfs.state.dialupConnected = false;
              OS.vfs.save();
              render();
              return;
            }
            OS.sound.modemHandshake();
            const btn = body.querySelector("#du-btn");
            const log = body.querySelector("#du-log");
            btn.disabled = true;
            log.textContent = "ATDT 198-51-100-42...\nNegotiating V.90 carrier handshake...";
            setTimeout(() => {
              OS.vfs.state.dialupConnected = true;
              OS.vfs.logEvent("INFO", "DialUp", "Connected to 198.51.100.42 (Metro Chronicle Relay)");
              OS.vfs.save();
              if (OS.onDossierRefresh) OS.onDossierRefresh();
              render();
            }, 1300);
          });
        }
        render();
      }
    });
  };

  apps.openSystemRestore = function () {
    OS.wm.open({
      title: "System Restore — Asset #KS-0492 Snapshots",
      icon: "🕰️",
      singletonKey: "restore",
      width: 480,
      height: 320,
      statusBar: false,
      render: (body) => {
        const points = OS.vfs.getRestorePoints();
        let chosen = points[0];
        function render() {
          body.innerHTML = `
            <div style="padding:10px;display:flex;flex-direction:column;gap:8px;height:100%;">
              <div>Inspect earlier system states or restore files purged to Recycle Bin:</div>
              <div class="bevel-in" id="rp-list" style="padding:4px;"></div>
              <div class="bevel-in" style="padding:8px;background:#ffffe1;font-size:11.5px;flex:1;">
                <b>Snapshot Details (${esc(chosen.date)}):</b><br/>${esc(chosen.summary)}
              </div>
              <div style="display:flex;justify-content:flex-end;gap:8px;">
                <button class="win98-btn default-btn" id="rp-apply">Restore Recycled Files to Documents</button>
              </div>
            </div>
          `;
          const list = body.querySelector("#rp-list");
          points.forEach((p) => {
            const div = document.createElement("div");
            div.className = "tree-item" + (chosen.id === p.id ? " active" : "");
            div.textContent = `📌 ${p.date} — ${p.label}`;
            div.addEventListener("click", () => { chosen = p; render(); });
            list.appendChild(div);
          });
          body.querySelector("#rp-apply").addEventListener("click", () => {
            const restored = OS.vfs.restoreAllRecycled();
            OS.sound.notify();
            apps.alert("System Restore", restored ? `Restored ${restored} file(s) from Recycle Bin into C:\\Users\\mchen\\Documents.` : "No purged files left in Recycle Bin to restore.");
          });
        }
        render();
      }
    });
  };

  apps.openSettings = function () {
    OS.wm.open({
      title: "Control Panel — Display & System",
      icon: "⚙️",
      singletonKey: "settings",
      width: 400,
      height: 315,
      statusBar: false,
      render: (body) => {
        body.innerHTML = `
          <div style="padding:12px;display:flex;flex-direction:column;gap:12px;">
            <div><b>Desktop Wallpaper Color:</b></div>
            <div style="display:flex;gap:8px;">
              <button class="win98-btn wp-btn" data-color="#008080">Teal 98</button>
              <button class="win98-btn wp-btn" data-color="#003366">Corp Navy</button>
              <button class="win98-btn wp-btn" data-color="#2d3436">Slate</button>
              <button class="win98-btn wp-btn" data-color="#3b5249">Sage</button>
            </div>
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
              <input type="checkbox" id="set-crt" ${OS.vfs.state.crtEnabled ? "checked" : ""} />
              Enable CRT Scanline & Vignette Effect
            </label>
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
              <input type="checkbox" id="set-hidden" ${OS.vfs.state.showHidden ? "checked" : ""} />
              Show Hidden & System Files in Explorer
            </label>
            <hr style="width:100%;" />
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <button class="win98-btn" id="set-ss">✨ Test Screen Saver</button>
              <button class="win98-btn" id="set-reset" style="color:#b71c1c;">Reset Laptop</button>
            </div>
          </div>
        `;
        body.querySelector("#set-ss").addEventListener("click", () => OS.showScreenSaver && OS.showScreenSaver());
        body.querySelectorAll(".wp-btn").forEach((b) => {
          b.addEventListener("click", () => {
            OS.vfs.state.wallpaper = b.dataset.color;
            OS.vfs.save();
            document.documentElement.style.setProperty("--win-desktop", b.dataset.color);
          });
        });
        body.querySelector("#set-crt").addEventListener("change", (e) => OS.setCRT(e.target.checked));
        body.querySelector("#set-hidden").addEventListener("change", (e) => {
          OS.vfs.state.showHidden = e.target.checked;
          OS.vfs.save();
        });
        body.querySelector("#set-reset").addEventListener("click", () => {
          OS.vfs.reset();
          location.reload();
        });
      }
    });
  };

  apps.openMusicPlayer = function () {
    OS.wm.open({
      title: "KestrelAmp 98 — Soundtrack Player",
      icon: "🎵",
      singletonKey: "kestrelamp",
      width: 430,
      height: 315,
      statusBar: false,
      render: (body) => {
        let eqTimer = null;

        function render() {
          const st = OS.bgm.getState();
          const tracks = OS.bgm.getTracks();
          body.innerHTML = `
            <div style="padding:10px;display:flex;flex-direction:column;gap:8px;height:100%;background:#1e2229;color:#d0ffd6;font-family:var(--font-mono);">
              <div style="background:#0a0e12;border:2px inset #555;padding:8px;">
                <div style="font-size:13px;font-weight:bold;color:#33ff66;">${st.playing ? "▶ NOW PLAYING:" : "⏸ PAUSED:"} ${esc(st.track.title)}</div>
                <div style="font-size:10.5px;color:#90a4ae;margin-top:2px;">${esc(st.track.mood)}</div>
                <canvas id="amp-eq" width="380" height="38" style="margin-top:6px;width:100%;background:#05080b;"></canvas>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <button class="win98-btn default-btn" id="amp-toggle">${st.playing ? "⏸ Pause" : "▶ Play"}</button>
                <span style="font-size:11px;">Vol:</span>
                <input id="amp-vol" type="range" min="0" max="100" value="${Math.round(st.volume * 100)}" style="flex:1;" />
              </div>
              <div style="background:#11151b;border:1px solid #444;padding:4px;flex:1;overflow-y:auto;">
                ${tracks
                  .map(
                    (t, idx) => `
                  <div class="amp-track" data-tid="${t.id}" style="padding:5px 7px;cursor:pointer;font-size:11.5px;${t.id === st.track.id ? "background:#004d40;color:#fff;font-weight:bold;" : "color:#b0bec5;"}">
                    ${idx + 1}. ${esc(t.title)}
                  </div>`
                  )
                  .join("")}
              </div>
            </div>
          `;

          const eq = body.querySelector("#amp-eq").getContext("2d");
          clearInterval(eqTimer);
          const drawEq = () => {
            eq.fillStyle = "#05080b";
            eq.fillRect(0, 0, 380, 38);
            for (let x = 0; x < 24; x++) {
              const h = st.playing ? 6 + Math.floor(Math.random() * 28) : 4;
              eq.fillStyle = h > 24 ? "#ffd54f" : "#33ff66";
              eq.fillRect(x * 16 + 2, 38 - h, 11, h);
            }
          };
          drawEq();
          if (st.playing) eqTimer = setInterval(drawEq, 140);

          body.querySelector("#amp-toggle").addEventListener("click", () => OS.bgm.toggle());
          body.querySelector("#amp-vol").addEventListener("input", (e) => OS.bgm.setVolume(e.target.value / 100));
          body.querySelectorAll(".amp-track").forEach((row) => {
            row.addEventListener("click", () => {
              OS.bgm.play(row.dataset.tid);
            });
          });
        }

        render();
        OS.onAmpRefresh = render;
      }
    });
  };
})(window);
