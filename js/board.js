(function (global) {
  const OS = (global.KestrelOS = global.KestrelOS || {});
  const esc = (s) => OS.wm.escapeHtml(s);

  OS.openInvestigationBoard = function () {
    let activeTab = "board";
    let linkFromId = null;

    OS.wm.open({
      title: "Case Dossier & Investigation Board — Project Nightjar",
      icon: "🔎",
      singletonKey: "dossier",
      width: 680,
      height: 510,
      render: (body, win) => {
        function render() {
          const meta = OS.vfs.getSecretsMeta();
          const found = OS.vfs.state.discoveredSecrets;
          const links = OS.vfs.state.boardLinks;
          const pairs = OS.vfs.getBoardPairs();

          body.innerHTML = `
            <div class="win-menubar" style="gap:4px;padding:4px;">
              <button class="win98-btn ${activeTab === "board" ? "default-btn" : ""}" data-tab="board">📌 Evidence Board (${links.length}/${pairs.length})</button>
              <button class="win98-btn ${activeTab === "timeline" ? "default-btn" : ""}" data-tab="timeline">📅 Timeline ${OS.vfs.state.timelineVerified ? "✅" : ""}</button>
              <button class="win98-btn ${activeTab === "hints" ? "default-btn" : ""}" data-tab="hints">💡 Hints (${found.length}/${meta.length})</button>
              <button class="win98-btn ${activeTab === "uplink" ? "default-btn" : ""}" data-tab="uplink">📡 Suspects & Uplink</button>
            </div>
            <div id="inv-pane" style="flex:1;display:flex;flex-direction:column;overflow:hidden;padding-top:4px;"></div>
          `;

          body.querySelectorAll("[data-tab]").forEach((btn) => {
            btn.addEventListener("click", () => {
              OS.sound.click();
              activeTab = btn.dataset.tab;
              linkFromId = null;
              render();
            });
          });

          const pane = body.querySelector("#inv-pane");
          if (activeTab === "board") renderBoard(pane);
          else if (activeTab === "timeline") renderTimeline(pane);
          else if (activeTab === "hints") renderHints(pane);
          else renderUplink(pane);

          win.setStatus(
            `Secrets: ${found.length}/${meta.length} | Links: ${links.length}/${pairs.length}`,
            OS.vfs.state.zMounted ? "Z:\\ MOUNTED" : "Z:\\ LOCKED"
          );
        }

        function renderBoard(pane) {
          const cards = OS.vfs.getBoardCards();
          const found = OS.vfs.state.discoveredSecrets;
          const links = OS.vfs.state.boardLinks;
          const pairs = OS.vfs.getBoardPairs();
          const positions = OS.vfs.state.boardNodes;

          pane.innerHTML = `
            <div style="font-size:11px;padding:4px 6px;background:#ffffe1;border:1px solid #808080;margin-bottom:4px;display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <span id="board-msg">Drag evidence cards. Click <b>Link</b> on two matching cards to connect clues!</span>
              <span style="font-weight:bold;color:#000080;">${links.length}/${pairs.length} Theories Linked</span>
            </div>
            <div class="bevel-in corkboard" id="corkboard">
              <svg class="board-wires" id="board-wires"></svg>
            </div>
          `;

          const board = pane.querySelector("#corkboard");
          const svg = pane.querySelector("#board-wires");
          const msgEl = pane.querySelector("#board-msg");

          function drawWires() {
            svg.innerHTML = "";
            links.forEach((pairId) => {
              const pair = pairs.find((p) => p.id === pairId);
              if (!pair) return;
              const p1 = positions.find((n) => n.id === pair.cards[0]);
              const p2 = positions.find((n) => n.id === pair.cards[1]);
              if (!p1 || !p2) return;
              const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
              line.setAttribute("x1", p1.x + 88);
              line.setAttribute("y1", p1.y + 34);
              line.setAttribute("x2", p2.x + 88);
              line.setAttribute("y2", p2.y + 34);
              line.setAttribute("stroke", "#ff3b30");
              line.setAttribute("stroke-width", "3");
              line.setAttribute("stroke-dasharray", "5 3");
              svg.appendChild(line);
            });
          }

          cards.forEach((c) => {
            const unlocked = !c.req || found.includes(c.req);
            const pos = positions.find((n) => n.id === c.id) || { x: c.x, y: c.y };
            const el = document.createElement("div");
            el.className = "board-card" + (unlocked ? "" : " locked") + (linkFromId === c.id ? " linking" : "");
            el.style.left = pos.x + "px";
            el.style.top = pos.y + "px";

            el.innerHTML = unlocked
              ? `
                <div class="board-card-head">
                  <span>📌 ${esc(c.title)}</span>
                  <button class="win98-btn board-link-btn" style="min-width:36px;padding:1px 5px;font-size:10px;">
                    ${linkFromId === c.id ? "Pick 2nd" : "Link"}
                  </button>
                </div>
                <div class="board-card-sub">${esc(c.sub)}</div>
              `
              : `
                <div class="board-card-head"><span>🔒 Undiscovered Clue</span></div>
                <div class="board-card-sub">Keep investigating to unlock this card.</div>
              `;

            // Drag with Pointer Events (mouse + touch)
            let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
            el.addEventListener("pointerdown", (e) => {
              if (e.target.closest(".board-link-btn")) return;
              dragging = true;
              sx = e.clientX;
              sy = e.clientY;
              ox = pos.x;
              oy = pos.y;
              e.preventDefault();
            });

            window.addEventListener("pointermove", (e) => {
              if (!dragging) return;
              pos.x = Math.max(4, Math.min(board.clientWidth - 185, ox + e.clientX - sx));
              pos.y = Math.max(4, Math.min(board.clientHeight - 75, oy + e.clientY - sy));
              el.style.left = pos.x + "px";
              el.style.top = pos.y + "px";
              drawWires();
            });

            window.addEventListener("pointerup", () => {
              if (!dragging) return;
              dragging = false;
              OS.vfs.save();
            });

            const linkBtn = el.querySelector(".board-link-btn");
            linkBtn?.addEventListener("click", (e) => {
              e.stopPropagation();
              if (!linkFromId) {
                linkFromId = c.id;
                render();
                return;
              }
              if (linkFromId === c.id) {
                linkFromId = null;
                render();
                return;
              }
              const match = pairs.find(
                (p) => p.cards.includes(linkFromId) && p.cards.includes(c.id)
              );
              linkFromId = null;
              if (!match) {
                OS.sound.error();
                msgEl.innerHTML = `<span style="color:#b71c1c;">No direct connection between those two cards. Check their clues!</span>`;
                render();
                return;
              }
              if (!links.includes(match.id)) {
                links.push(match.id);
                OS.vfs.logEvent("INFO", "Board", match.label);
                OS.vfs.save();
                OS.sound.secretFound();
              }
              render();
            });

            board.appendChild(el);
          });

          drawWires();
        }

        function renderTimeline(pane) {
          const allEvents = OS.vfs.getTimelineEvents();
          const order = OS.vfs.state.timelineOrder;
          const verified = OS.vfs.state.timelineVerified;

          pane.innerHTML = `
            <div style="padding:8px;background:#ffffe1;border:1px solid #808080;margin-bottom:6px;font-size:11.5px;">
              <b>RECONSTRUCT NOVEMBER 1999 TIMELINE:</b> Arrange these four events in true chronological order (earliest at top).
            </div>
            <div class="bevel-in" id="tl-list" style="flex:1;overflow-y:auto;padding:8px;display:flex;flex-direction:column;gap:8px;"></div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding-top:6px;">
              <span id="tl-status" style="font-size:11px;font-weight:bold;color:${verified ? "#1b5e20" : "#444"};">
                ${verified ? "✅ Chronology verified! Story sequence confirmed." : "Status: Unverified"}
              </span>
              <button class="win98-btn default-btn" id="tl-verify">Verify Chronology</button>
            </div>
          `;

          const list = pane.querySelector("#tl-list");
          order.forEach((id, idx) => {
            const ev = allEvents.find((x) => x.id === id);
            if (!ev) return;
            const row = document.createElement("div");
            row.className = "dossier-card" + (verified ? " found" : "");
            row.style.display = "flex";
            row.style.justifyContent = "space-between";
            row.style.alignItems = "center";
            row.style.gap = "8px";
            row.innerHTML = `
              <div>
                <div class="dossier-card-title">${verified ? esc(ev.date) + " — " : `Slot #${idx + 1}: `}${esc(ev.title)}</div>
                <div class="dossier-card-desc">${esc(ev.detail)}</div>
              </div>
              <div style="display:flex;flex-direction:column;gap:3px;">
                <button class="win98-btn tl-up" style="min-width:28px;padding:1px 6px;" ${idx === 0 ? "disabled" : ""}>▲</button>
                <button class="win98-btn tl-dn" style="min-width:28px;padding:1px 6px;" ${idx === order.length - 1 ? "disabled" : ""}>▼</button>
              </div>
            `;
            row.querySelector(".tl-up").addEventListener("click", () => {
              [order[idx - 1], order[idx]] = [order[idx], order[idx - 1]];
              OS.vfs.state.timelineVerified = false;
              OS.vfs.save();
              render();
            });
            row.querySelector(".tl-dn").addEventListener("click", () => {
              [order[idx + 1], order[idx]] = [order[idx], order[idx + 1]];
              OS.vfs.state.timelineVerified = false;
              OS.vfs.save();
              render();
            });
            list.appendChild(row);
          });

          pane.querySelector("#tl-verify").addEventListener("click", () => {
            const expected = allEvents.map((e) => e.id);
            const ok = expected.every((id, idx) => order[idx] === id);
            if (ok) {
              OS.vfs.state.timelineVerified = true;
              OS.vfs.logEvent("INFO", "Timeline", "Nov 11-14 chronology verified");
              OS.vfs.save();
              OS.sound.secretFound();
              render();
            } else {
              OS.sound.error();
              pane.querySelector("#tl-status").textContent = "❌ Order mismatch — check email & Event Viewer dates!";
              pane.querySelector("#tl-status").style.color = "#b71c1c";
            }
          });
        }

        function renderHints(pane) {
          const meta = OS.vfs.getSecretsMeta();
          const found = OS.vfs.state.discoveredSecrets;

          pane.innerHTML = `<div class="bevel-in dossier-list" id="hints-list"></div>`;
          const list = pane.querySelector("#hints-list");

          meta.forEach((item, idx) => {
            const ok = found.includes(item.id);
            const lvl = OS.vfs.state.hintLevels[item.id] || 0;
            const card = document.createElement("div");
            card.className = "dossier-card" + (ok ? " found" : "");

            if (ok) {
              card.innerHTML = `
                <div class="dossier-card-title">✅ #${idx + 1}: ${esc(item.title)}</div>
                <div class="dossier-card-desc">${esc(item.summary)}</div>
              `;
            } else {
              const revealed = item.hints
                .slice(0, lvl)
                .map((h, i) => `<div style="margin-top:3px;"><b>Hint ${i + 1}:</b> ${esc(h)}</div>`)
                .join("");
              card.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                  <div class="dossier-card-title">🔒 #${idx + 1}: ${esc(item.title)}</div>
                  ${
                    lvl < 3
                      ? `<button class="win98-btn rev-hint-btn" style="padding:2px 8px;font-size:11px;">Reveal Hint ${lvl + 1}/3</button>`
                      : `<span style="font-size:10px;color:#666;">All hints revealed</span>`
                  }
                </div>
                <div class="dossier-card-desc">${revealed || "<span style='color:#666;'>No hints revealed yet.</span>"}</div>
              `;
              card.querySelector(".rev-hint-btn")?.addEventListener("click", () => {
                OS.sound.click();
                OS.vfs.revealNextHint(item.id);
                render();
              });
            }
            list.appendChild(card);
          });
        }

        function renderUplink(pane) {
          const suspects = OS.vfs.getSuspects();
          const accused = OS.vfs.state.accusedSuspects;
          const found = OS.vfs.state.discoveredSecrets.length;
          const links = OS.vfs.state.boardLinks.length;
          const zOk = OS.vfs.state.zMounted;
          const tlOk = OS.vfs.state.timelineVerified;
          const dialOk = OS.vfs.state.dialupConnected;

          pane.innerHTML = `
            <div style="padding:8px;display:flex;flex-direction:column;gap:8px;overflow-y:auto;flex:1;">
              <div class="bevel-in" style="padding:8px;background:#fff;">
                <b>1. Identify Responsible Employees (Accuse):</b>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px;margin-top:6px;">
                  ${suspects
                    .map(
                      (s) => `
                    <label style="display:flex;align-items:center;gap:6px;padding:4px;border:1px solid #ddd;cursor:pointer;">
                      <input type="checkbox" class="susp-chk" value="${s.id}" ${accused.includes(s.id) ? "checked" : ""} />
                      <span><b>${esc(s.name)}</b><br/><small style="color:#555;">${esc(s.role)}</small></span>
                    </label>`
                    )
                    .join("")}
                </div>
              </div>

              <div class="bevel-in" style="padding:8px;background:#ffffe1;font-size:11.5px;line-height:1.5;">
                <b>2. Case Readiness & Final Decision:</b><br/>
                • Evidence Logged: <b>${found}/10</b> &nbsp;|&nbsp; Board Links: <b>${links}/4</b> &nbsp;|&nbsp; Timeline: <b>${tlOk ? "Verified" : "Unverified"}</b><br/>
                • Hidden Volume Z:\\: <b>${zOk ? "MOUNTED" : "LOCKED"}</b> &nbsp;|&nbsp; Dial-Up Uplink: <b>${dialOk ? "CONNECTED" : "OFFLINE"}</b>
              </div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;">
                <button class="win98-btn" id="up-dial">📞 ${dialOk ? "Dial-Up Online" : "Open Dial-Up Connection"}</button>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button class="win98-btn" id="up-nda">🤝 Accept Kestrel NDA</button>
                  <button class="win98-btn default-btn" id="up-send">📡 Transmit to Metro Chronicle</button>
                </div>
              </div>
            </div>
          `;

          pane.querySelectorAll(".susp-chk").forEach((chk) => {
            chk.addEventListener("change", () => {
              const id = chk.value;
              if (chk.checked && !accused.includes(id)) accused.push(id);
              if (!chk.checked) {
                const i = accused.indexOf(id);
                if (i !== -1) accused.splice(i, 1);
              }
              OS.vfs.save();
            });
          });

          pane.querySelector("#up-dial").addEventListener("click", () => OS.apps.openDialUp());
          pane.querySelector("#up-nda").addEventListener("click", () => {
            OS.sound.error();
            OS.showEnding("coverup", "You signed Kestrel's non-disclosure agreement and authorized Monday's wipe.");
          });

          pane.querySelector("#up-send").addEventListener("click", () => {
            if (!OS.vfs.state.dialupConnected) {
              OS.apps.alert("No Carrier", "Modem is offline! Connect via Dial-Up Networking first.");
              OS.apps.openDialUp();
              return;
            }
            OS.sound.modemHandshake();
            const correctAccused = accused.includes("sterling") && accused.includes("halloway") && !accused.includes("vance") && !accused.includes("chen");
            let outcome = "coverup";
            let reason = "Incomplete evidence allowed Kestrel PR to dismiss the leak as corrupted QA logs.";

            if (zOk && found >= 8 && links >= 3 && correctAccused) {
              outcome = "truth";
              reason = "Full firmware diffs, Nightjar executive files, and verified suspect links dismantled the cover-up!";
            } else if (zOk || found >= 5) {
              outcome = "whistleblower";
              reason = "The press published the water toxicity leak, though missing links/suspects let top brass deflect partial blame.";
            }

            setTimeout(() => {
              OS.vfs.state.transmitted = true;
              OS.vfs.state.endingReached = outcome;
              OS.vfs.save();
              OS.showEnding(outcome, reason);
            }, 1300);
          });
        }

        render();
        OS.onDossierRefresh = render;
      }
    });
  };
})(window);
