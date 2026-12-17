(function (global) {
  const OS = (global.KestrelOS = global.KestrelOS || {});

  const esc = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  class WindowManager {
    constructor() {
      this.wins = new Map();
      this.zTop = 20;
      this.cascade = 0;
      this.activeId = null;
      this.layer = document.getElementById("window-layer");
      this.taskbarEl = document.getElementById("taskbar-windows");
      this.ctxEl = document.getElementById("context-menu");
      this.startEl = document.getElementById("start-menu");
      this.startBtn = document.getElementById("start-btn");

      document.addEventListener("pointerdown", (e) => {
        if (!this.ctxEl.contains(e.target)) this.hideContextMenu();
        if (!this.startEl.contains(e.target) && !this.startBtn.contains(e.target)) {
          this.closeStartMenu();
        }
      });
    }

    escapeHtml(s) { return esc(s); }

    listWindows() {
      return [...this.wins.values()];
    }

    open(opts) {
      if (opts.singletonKey) {
        for (const [id, w] of this.wins) {
          if (w.singletonKey !== opts.singletonKey) continue;
          this.restore(id);
          this.focus(id);
          if (opts.onReuse) opts.onReuse(w);
          return id;
        }
      }

      const id = "w_" + Math.random().toString(36).slice(2, 9);
      const mobile = window.innerWidth <= 680;
      const step = mobile ? 0 : (this.cascade++ % 7) * 24;
      const w = mobile ? window.innerWidth - 12 : Math.min(opts.width || 620, window.innerWidth - 28);
      const h = mobile ? Math.min(opts.height || 440, window.innerHeight - 52) : Math.min(opts.height || 430, window.innerHeight - 58);
      const left = mobile ? 6 : (opts.left ?? Math.max(14, Math.min(76 + step, window.innerWidth - w - 14)));
      const top = mobile ? 6 : (opts.top ?? Math.max(12, Math.min(32 + step, window.innerHeight - h - 46)));

      const el = document.createElement("div");
      el.className = "os-window";
      el.style.cssText = `width:${w}px;height:${h}px;left:${left}px;top:${top}px;`;
      el.innerHTML = `
        <div class="win-titlebar">
          <div class="win-title-left">
            <span>${opts.icon || "🗔"}</span>
            <span class="win-title-text">${esc(opts.title || "Untitled")}</span>
          </div>
          <div class="win-controls">
            <button class="win-btn win-min" title="Minimize">_</button>
            <button class="win-btn win-max" title="Maximize">□</button>
            <button class="win-btn win-close" title="Close">✕</button>
          </div>
        </div>
        <div class="win-body"></div>
        ${opts.statusBar !== false ? `<div class="win-statusbar"><span class="status-left">Ready</span><span class="status-right"></span></div>` : ""}
        <div class="win-resize-handle"></div>
      `;

      const titlebar = el.querySelector(".win-titlebar");
      const bodyEl = el.querySelector(".win-body");
      const sLeft = el.querySelector(".status-left");
      const sRight = el.querySelector(".status-right");

      const win = {
        id,
        el,
        bodyEl,
        singletonKey: opts.singletonKey || null,
        minimized: false,
        maximized: false,
        icon: opts.icon || "🗔",
        title: opts.title || "Untitled",
        setTitle: (t) => {
          win.title = t;
          el.querySelector(".win-title-text").textContent = t;
          this.renderTaskbar();
        },
        setStatus: (l, r = "") => {
          if (sLeft) sLeft.textContent = l;
          if (sRight) sRight.textContent = r;
        },
        close: () => this.close(id)
      };

      this.wins.set(id, win);
      this.layer.appendChild(el);

      el.addEventListener("pointerdown", () => this.focus(id));
      el.querySelector(".win-min").addEventListener("click", (e) => { e.stopPropagation(); this.minimize(id); });
      el.querySelector(".win-max").addEventListener("click", (e) => { e.stopPropagation(); this.toggleMaximize(id); });
      el.querySelector(".win-close").addEventListener("click", (e) => { e.stopPropagation(); this.close(id); });
      titlebar.addEventListener("dblclick", () => this.toggleMaximize(id));

      this.wireDrag(el, titlebar, win);
      this.wireResize(el, el.querySelector(".win-resize-handle"), win);

      if (opts.render) opts.render(bodyEl, win);
      OS.sound.openWindow();
      this.focus(id);
      return id;
    }

    wireDrag(el, handle, win) {
      let active = false, sx = 0, sy = 0, ox = 0, oy = 0;

      handle.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".win-controls") || win.maximized) return;
        active = true;
        sx = e.clientX;
        sy = e.clientY;
        ox = parseInt(el.style.left, 10) || 0;
        oy = parseInt(el.style.top, 10) || 0;
        e.preventDefault();
      });

      window.addEventListener("pointermove", (e) => {
        if (!active) return;
        const x = Math.max(-el.offsetWidth + 80, Math.min(window.innerWidth - 80, ox + e.clientX - sx));
        const y = Math.max(0, Math.min(window.innerHeight - 60, oy + e.clientY - sy));
        el.style.left = x + "px";
        el.style.top = y + "px";
      });

      const stop = () => { active = false; };
      window.addEventListener("pointerup", stop);
      window.addEventListener("pointercancel", stop);
    }

    wireResize(el, handle, win) {
      let active = false, sx = 0, sy = 0, ow = 0, oh = 0;

      handle.addEventListener("pointerdown", (e) => {
        if (win.maximized) return;
        active = true;
        sx = e.clientX;
        sy = e.clientY;
        ow = el.offsetWidth;
        oh = el.offsetHeight;
        e.preventDefault();
        e.stopPropagation();
      });

      window.addEventListener("pointermove", (e) => {
        if (!active) return;
        el.style.width = Math.max(260, ow + e.clientX - sx) + "px";
        el.style.height = Math.max(180, oh + e.clientY - sy) + "px";
      });

      const stop = () => { active = false; };
      window.addEventListener("pointerup", stop);
      window.addEventListener("pointercancel", stop);
    }

    focus(id) {
      const win = this.wins.get(id);
      if (!win) return;
      win.el.style.zIndex = ++this.zTop;
      this.activeId = id;
      for (const [wid, w] of this.wins) {
        w.el.querySelector(".win-titlebar").classList.toggle("active", wid === id);
      }
      this.renderTaskbar();
    }

    minimize(id) {
      const win = this.wins.get(id);
      if (!win) return;
      win.minimized = true;
      win.el.classList.add("minimized");
      if (this.activeId === id) this.activeId = null;
      this.renderTaskbar();
    }

    minimizeAll() {
      const anyVisible = [...this.wins.values()].some((w) => !w.minimized);
      for (const w of this.wins.values()) {
        w.minimized = anyVisible;
        w.el.classList.toggle("minimized", anyVisible);
      }
      if (anyVisible) this.activeId = null;
      this.renderTaskbar();
    }

    restore(id) {
      const win = this.wins.get(id);
      if (!win) return;
      win.minimized = false;
      win.el.classList.remove("minimized");
      this.focus(id);
    }

    toggleMaximize(id) {
      const win = this.wins.get(id);
      if (!win) return;
      win.maximized = !win.maximized;
      win.el.classList.toggle("maximized", win.maximized);
    }

    close(id) {
      const win = this.wins.get(id);
      if (!win) return;
      OS.sound.closeWindow();
      win.el.remove();
      this.wins.delete(id);

      if (this.activeId === id) {
        this.activeId = null;
        const next = [...this.wins.values()]
          .filter((w) => !w.minimized)
          .sort((a, b) => (parseInt(b.el.style.zIndex, 10) || 0) - (parseInt(a.el.style.zIndex, 10) || 0))[0];
        if (next) this.focus(next.id);
      }
      this.renderTaskbar();
    }

    renderTaskbar() {
      this.taskbarEl.innerHTML = "";
      for (const [id, win] of this.wins) {
        const btn = document.createElement("button");
        btn.className = "task-btn" + (this.activeId === id && !win.minimized ? " active" : "");
        btn.innerHTML = `<span>${win.icon}</span><span>${esc(win.title)}</span>`;
        btn.addEventListener("click", () => {
          OS.sound.click();
          if (win.minimized) this.restore(id);
          else if (this.activeId === id) this.minimize(id);
          else this.focus(id);
        });
        this.taskbarEl.appendChild(btn);
      }
    }

    toggleStartMenu() {
      const open = this.startEl.classList.contains("hidden");
      this.startEl.classList.toggle("hidden", !open);
      this.startBtn.classList.toggle("pressed", open);
    }

    closeStartMenu() {
      this.startEl.classList.add("hidden");
      this.startBtn.classList.remove("pressed");
    }

    showContextMenu(x, y, items) {
      this.ctxEl.innerHTML = "";
      items.forEach((item) => {
        if (item === "---") {
          const sep = document.createElement("div");
          sep.className = "ctx-sep";
          this.ctxEl.appendChild(sep);
          return;
        }
        const div = document.createElement("div");
        div.className = "ctx-item";
        div.textContent = item.label;
        div.addEventListener("click", () => {
          this.hideContextMenu();
          OS.sound.click();
          item.action();
        });
        this.ctxEl.appendChild(div);
      });
      this.ctxEl.classList.remove("hidden");
      const r = this.ctxEl.getBoundingClientRect();
      this.ctxEl.style.left = Math.min(x, window.innerWidth - r.width - 8) + "px";
      this.ctxEl.style.top = Math.min(y, window.innerHeight - r.height - 38) + "px";
    }

    hideContextMenu() {
      this.ctxEl.classList.add("hidden");
    }
  }

  OS.initWM = () => { OS.wm = new WindowManager(); };
})(window);
