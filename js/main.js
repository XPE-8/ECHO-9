(function (global) {
  const OS = (global.KestrelOS = global.KestrelOS || {});

  const DESKTOP_ICONS = [
    { label: "My Computer", glyph: "💻", action: () => OS.apps.openExplorer("C:\\") },
    { label: "Recycle Bin", glyph: "🗑️", action: () => OS.apps.openExplorer("C:\\Recycle Bin") },
    { label: "Kestrel Mail", glyph: "📧", action: () => OS.apps.openMail() },
    { label: "Messenger", glyph: "💬", action: () => OS.apps.openMessenger() },
    { label: "Kestrel Browser", glyph: "🌐", action: () => OS.apps.openBrowser() },
    { label: "Aegis Monitor", glyph: "📡", action: () => OS.apps.openTelemetryMonitor() },
    { label: "Investigation", glyph: "🔎", action: () => OS.apps.openDossier() },
    { label: "MS-DOS Prompt", glyph: "⌨️", action: () => OS.apps.openTerminal() },
    { label: "Disk Manager", glyph: "🔒", action: () => OS.apps.openDiskManager() },
    { label: "Dial-Up Net", glyph: "📞", action: () => OS.apps.openDialUp() },
    { label: "KestrelAmp 98", glyph: "🎵", action: () => OS.apps.openMusicPlayer() },
    { label: "Minesweeper", glyph: "💣", action: () => OS.apps.openMinesweeper() },
    { label: "README_FIRST.txt", glyph: "📄", action: () => OS.apps.openNotepad("C:\\Users\\mchen\\Desktop\\README_FIRST.txt") }
  ];

  const START_ITEMS = [
    { label: "🔎  Investigation Board", action: () => OS.apps.openDossier() },
    { label: "📁  Windows Explorer", action: () => OS.apps.openExplorer("C:\\") },
    { label: "🔦  Find: Files or Folders", action: () => OS.apps.openFindFiles() },
    { label: "📧  Kestrel Mail", action: () => OS.apps.openMail() },
    { label: "💬  Kestrel Messenger", action: () => OS.apps.openMessenger() },
    { label: "🌐  Kestrel Browser (Intranet)", action: () => OS.apps.openBrowser() },
    { label: "📡  Aegis Telemetry Monitor", action: () => OS.apps.openTelemetryMonitor() },
    "---",
    { label: "⌨️  MS-DOS Prompt", action: () => OS.apps.openTerminal() },
    { label: "🧬  Registry Editor (regedit)", action: () => OS.apps.openRegedit() },
    { label: "📋  Event Viewer", action: () => OS.apps.openEventViewer() },
    { label: "📊  Task Manager", action: () => OS.apps.openTaskManager() },
    { label: "🚀  Startup Manager", action: () => OS.apps.openStartupManager() },
    { label: "🖨️  Printer Queue (LPT1)", action: () => OS.apps.openPrinterQueue() },
    { label: "🕰️  System Restore", action: () => OS.apps.openSystemRestore() },
    { label: "🔒  Disk & Volume Manager", action: () => OS.apps.openDiskManager() },
    "---",
    { label: "📞  Dial-Up Networking", action: () => OS.apps.openDialUp() },
    { label: "🎵  KestrelAmp 98 (Music)", action: () => OS.apps.openMusicPlayer() },
    { label: "🗒️  Case Scratchpad", action: () => OS.apps.openScratchpad() },
    { label: "💣  Minesweeper", action: () => OS.apps.openMinesweeper() },
    { label: "⚙️  Control Panel", action: () => OS.apps.openSettings() },
    "---",
    {
      label: "🔄  Reboot / Log Off",
      action: () => {
        OS.vfs.state.loggedIn = false;
        OS.vfs.save();
        location.reload();
      }
    }
  ];

  OS.setCRT = function (on) {
    OS.vfs.state.crtEnabled = !!on;
    OS.vfs.save();
    document.body.classList.toggle("crt-active", !!on);
  };

  OS.triggerBSOD = function () {
    const bsod = document.getElementById("bsod-screen");
    OS.sound.error();
    bsod.classList.remove("hidden");

    const recover = () => {
      bsod.classList.add("hidden");
      window.removeEventListener("keydown", recover);
      bsod.removeEventListener("click", recover);
      OS.sound.bootChime();
    };
    window.addEventListener("keydown", recover);
    bsod.addEventListener("click", recover);
  };

  OS.showScreenSaver = function () {
    const ss = document.getElementById("screensaver");
    if (!ss || !OS.vfs.state.loggedIn) return;
    ss.classList.remove("hidden");
    const wake = () => {
      ss.classList.add("hidden");
      window.removeEventListener("keydown", wake);
      ss.removeEventListener("pointerdown", wake);
    };
    window.addEventListener("keydown", wake);
    ss.addEventListener("pointerdown", wake);
  };

  OS.showEnding = function (outcome = "truth", reason = "") {
    const body = document.getElementById("ending-body");
    const mast = document.getElementById("ending-mast");
    const sub = document.getElementById("ending-sub");
    const head = document.getElementById("ending-head");
    const copy = document.getElementById("ending-copy");
    const title = document.getElementById("ending-win-title");

    body.className = "ending-body";
    if (outcome === "truth") {
      title.textContent = "Ending A: The Truth — Metro Chronicle Special Edition";
      mast.textContent = "THE METRO CHRONICLE • FRONT PAGE EXPOSÉ";
      sub.textContent = "NOVEMBER 15, 1999 • INVESTIGATIVE DESK";
      head.textContent = "KESTREL SYSTEMS EXECUTIVES INDICTED IN 14-CITY WATER TELEMETRY COVER-UP";
      copy.textContent =
        "Armed with decrypted firmware diffs, executive NIGHTJAR files from Z:\\, and verified suspect links, " +
        "prosecutors froze Kestrel's $48M federal SmartWater contract and issued warrants for VP Arthur Sterling and CEO Marcus Halloway. " +
        "Emergency lead testing has begun across all 14 affected municipalities.";
    } else if (outcome === "whistleblower") {
      body.classList.add("ending-whistleblower");
      title.textContent = "Ending B: The Whistleblower — Partial Leak";
      mast.textContent = "CLASSIFIED BRIEF // METRO CHRONICLE EDITION";
      sub.textContent = "NOVEMBER 15, 1999 • INCOMPLETE DOSSIER";
      head.textContent = "WATER SENSOR SCANDAL ROCKS KESTREL, BUT TOP EXECUTIVES ESCAPE BLAME";
      copy.textContent =
        "Your leak triggered emergency municipal testing in Oakridge, but because key board links or suspect attributions were missing, " +
        "CEO Marcus Halloway pinned the firmware override on 'rogue QA testing' and avoided federal charges. " +
        (reason ? "Note: " + reason : "");
    } else {
      body.classList.add("ending-coverup");
      title.textContent = "Ending C: The Cover-Up — Investigation Discredited";
      mast.textContent = "KESTREL COMPLIANCE NOTICE // ASSET #KS-0492 WIPED";
      sub.textContent = "NOVEMBER 15, 1999 • INTERNAL DISPOSITION";
      head.textContent = "LEAK DISMISSED AS TAMPERED DATA — $48M SMARTWATER CONTRACT APPROVED";
      copy.textContent =
        (reason || "Insufficient evidence allowed Kestrel PR to discredit the files.") +
        " Remote sector wipe completed on Monday morning, burying Project Nightjar beneath federal approval.";
    }

    const found = OS.vfs.state.discoveredSecrets.length;
    const total = OS.vfs.getSecretsMeta().length;
    const links = OS.vfs.state.boardLinks.length;
    document.getElementById("ending-stats").textContent =
      `Secrets: ${found}/${total} | Board Links: ${links}/4 | Timeline: ${OS.vfs.state.timelineVerified ? "Verified" : "Unverified"} | Z:\\: ${OS.vfs.state.zMounted ? "Unlocked" : "Locked"}`;
    document.getElementById("ending-overlay").classList.remove("hidden");
  };

  OS.refreshWatchUI = function () {
    const btn = document.getElementById("tray-watch");
    if (!btn || !OS.watch) return;
    const st = OS.watch.getStatus();
    btn.title = `KestrelWatch.exe: ${st.label} (CPU ${st.cpu})`;
    btn.style.filter = st.label === "IDLE" ? "" : `drop-shadow(0 0 3px ${st.color})`;
  };

  function syncEvidenceTray() {
    const found = OS.vfs.state.discoveredSecrets.length;
    const total = OS.vfs.getSecretsMeta().length;
    const el = document.getElementById("tray-evidence-count");
    if (el) el.textContent = `${found}/${total}`;
    OS.refreshWatchUI();
    if (OS.onDossierRefresh) OS.onDossierRefresh();
  }

  let toastTimer = null;
  function onSecretFound(meta, count, total) {
    OS.sound.secretFound();
    syncEvidenceTray();
    const toast = document.getElementById("secret-toast");
    toast.querySelector(".secret-toast-icon").textContent = "🔎";
    toast.querySelector(".secret-toast-title").textContent = "EVIDENCE DISCOVERED";
    document.getElementById("secret-toast-msg").innerHTML =
      `<b>${OS.wm.escapeHtml(meta.title)}</b> (${count}/${total})<br/>${OS.wm.escapeHtml(meta.summary)}`;
    toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add("hidden"), 5500);
  }

  function buildDesktop() {
    const wrap = document.getElementById("desktop-icons");
    wrap.innerHTML = "";
    DESKTOP_ICONS.forEach((ic) => {
      const el = document.createElement("div");
      el.className = "desktop-icon";
      el.tabIndex = 0;
      el.innerHTML = `<div class="desktop-icon-glyph">${ic.glyph}</div><div class="desktop-icon-label">${OS.wm.escapeHtml(ic.label)}</div>`;

      let tapType = "mouse";
      el.addEventListener("pointerdown", (e) => { tapType = e.pointerType || "mouse"; });
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        wrap.querySelectorAll(".desktop-icon").forEach((x) => x.classList.remove("selected"));
        el.classList.add("selected");
        if (tapType === "touch") {
          OS.sound.click();
          ic.action();
        }
      });
      el.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        OS.sound.click();
        ic.action();
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { OS.sound.click(); ic.action(); }
      });
      wrap.appendChild(el);
    });

    const desktop = document.getElementById("desktop");
    desktop.addEventListener("click", () => {
      wrap.querySelectorAll(".desktop-icon").forEach((x) => x.classList.remove("selected"));
    });

    desktop.addEventListener("contextmenu", (e) => {
      if (e.target.closest(".os-window") || e.target.closest(".taskbar")) return;
      e.preventDefault();
      OS.wm.showContextMenu(e.clientX, e.clientY, [
        { label: "Open Explorer (C:\\)", action: () => OS.apps.openExplorer("C:\\") },
        { label: "Open Investigation Board", action: () => OS.apps.openDossier() },
        { label: "Find Files...", action: () => OS.apps.openFindFiles() },
        { label: "Open MS-DOS Prompt", action: () => OS.apps.openTerminal() },
        "---",
        {
          label: OS.vfs.state.showHidden ? "✓ Show Hidden Files" : "Show Hidden Files",
          action: () => { OS.vfs.state.showHidden = !OS.vfs.state.showHidden; OS.vfs.save(); }
        },
        { label: "Display & CRT Settings", action: () => OS.apps.openSettings() }
      ]);
    });
  }

  function buildStartMenu() {
    const list = document.getElementById("start-menu-items");
    list.innerHTML = "";
    START_ITEMS.forEach((item) => {
      if (item === "---") {
        const sep = document.createElement("div");
        sep.className = "start-sep";
        list.appendChild(sep);
        return;
      }
      const div = document.createElement("div");
      div.className = "start-item";
      div.textContent = item.label;
      div.addEventListener("click", () => {
        OS.sound.click();
        OS.wm.closeStartMenu();
        item.action();
      });
      list.appendChild(div);
    });

    document.getElementById("start-btn").addEventListener("click", () => {
      OS.sound.click();
      OS.wm.toggleStartMenu();
    });
  }

  function wireTray() {
    document.getElementById("show-desktop-btn").addEventListener("click", () => {
      OS.sound.click();
      OS.wm.minimizeAll();
    });
    document.getElementById("tray-evidence").addEventListener("click", () => {
      OS.sound.click();
      OS.apps.openDossier();
    });
    document.getElementById("tray-watch").addEventListener("click", () => {
      OS.sound.click();
      OS.apps.openTaskManager();
    });
    document.getElementById("tray-notes").addEventListener("click", () => {
      OS.sound.click();
      OS.apps.openScratchpad();
    });
    document.getElementById("tray-crt").addEventListener("click", () => {
      OS.sound.click();
      OS.setCRT(!OS.vfs.state.crtEnabled);
    });
    const musicBtn = document.getElementById("tray-music");
    const syncMusicBtn = (st) => {
      musicBtn.textContent = st.playing ? "⏸️" : "▶️";
      musicBtn.title = `${st.playing ? "Pause" : "Play"}: ${st.track.title}`;
      if (OS.onAmpRefresh) OS.onAmpRefresh();
    };
    OS.bgm.onChange = syncMusicBtn;
    musicBtn.addEventListener("click", () => OS.bgm.toggle());
    musicBtn.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      OS.apps.openMusicPlayer();
    });

    const sndBtn = document.getElementById("tray-sound");
    sndBtn.addEventListener("click", () => {
      OS.sound.setMuted(!OS.sound.muted);
      sndBtn.textContent = OS.sound.muted ? "🔇" : "🔊";
      syncMusicBtn(OS.bgm.getState());
    });

    let clockTaps = 0;
    document.getElementById("tray-clock").addEventListener("click", () => {
      if (++clockTaps !== 5) return;
      OS.vfs.recordEasterEgg("clock_bios");
      OS.apps.openNotepad(
        null,
        "BIOS_DEBUG_TIME.txt",
        "KESTREL ASSET #KS-0492\nRTC LOCKED: NOV 14, 1999 02:18 AM\nHidden Partition Sector 0x8F00: Z:\\ (NIGHTJAR_VOL)"
      );
    });
  }

  function setupKeyboardAndIdle() {
    let idleTimer = null;
    const resetIdle = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => OS.showScreenSaver(), 45000);
    };
    ["pointerdown", "keydown"].forEach((ev) => window.addEventListener(ev, resetIdle));
    resetIdle();

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        OS.wm.closeStartMenu();
        OS.wm.hideContextMenu();
      }
    });
  }

  function enterDesktop() {
    document.getElementById("boot-screen").classList.add("hidden");
    document.getElementById("desktop").classList.remove("hidden");
    OS.vfs.state.loggedIn = true;
    OS.vfs.save();
    OS.sound.bootChime();
    syncEvidenceTray();

    if (OS.vfs.state.discoveredSecrets.length === 0) {
      setTimeout(() => OS.apps.openNotepad("C:\\Users\\mchen\\Desktop\\README_FIRST.txt"), 240);
    }
  }

  function startBoot() {
    if (OS.vfs.state.loggedIn) return enterDesktop();

    const bios = document.getElementById("bios-stage");
    const splash = document.getElementById("splash-stage");
    const login = document.getElementById("login-stage");
    const logEl = document.getElementById("bios-log");

    const lines = [
      "Award/Kestrel Modular BIOS v4.51PG, An Energy Star Ally",
      "CPU: Pentium II MMX 350MHz — Asset #KS-0492",
      "Memory Test: 131072K OK",
      "",
      "Detecting IDE Primary Master   ... IBM-DARA-206000 (C:\\ 2.1GB)",
      "Detecting IDE Secondary Master ... ATAPI CD-ROM 24X (D:\\ KESTREL_Q3_BAK)",
      "Detecting Encrypted Sector     ... 0x8F00 [PARTITION Z: LOCKED]",
      "Background Service             ... KestrelWatch.exe [ARMED]",
      "",
      "Booting Kestrel OS 98..."
    ];

    let i = 0;
    let skipped = false;

    const showLogin = () => {
      bios.classList.add("hidden");
      splash.classList.add("hidden");
      login.classList.remove("hidden");
      document.getElementById("login-pass").focus();
    };

    document.getElementById("skip-boot-btn").addEventListener("click", () => {
      skipped = true;
      showLogin();
    });

    const timer = setInterval(() => {
      if (skipped) return clearInterval(timer);
      if (i < lines.length) {
        logEl.textContent += lines[i++] + "\n";
        return;
      }
      clearInterval(timer);
      setTimeout(() => {
        if (skipped) return;
        bios.classList.add("hidden");
        splash.classList.remove("hidden");
        setTimeout(showLogin, 1000);
      }, 280);
    }, 105);

    const passIn = document.getElementById("login-pass");
    const errEl = document.getElementById("login-error");
    const tryLogin = () => {
      if (passIn.value.trim().toLowerCase() === "sunflower99") {
        OS.sound.click();
        OS.bgm.play("forgotten_office");
        return enterDesktop();
      }
      OS.sound.error();
      errEl.classList.remove("hidden");
    };

    document.getElementById("login-ok-btn").addEventListener("click", tryLogin);
    document.getElementById("login-help-btn").addEventListener("click", () => {
      errEl.textContent = "Hint: Read the yellow sticky note on the top-right corner!";
      errEl.classList.remove("hidden");
    });
    passIn.addEventListener("keydown", (e) => { if (e.key === "Enter") tryLogin(); });
  }

  function wireEnding() {
    const ov = document.getElementById("ending-overlay");
    const hide = () => ov.classList.add("hidden");
    document.getElementById("ending-close-btn").addEventListener("click", hide);
    document.getElementById("ending-continue-btn").addEventListener("click", hide);
    document.getElementById("ending-reset-btn").addEventListener("click", () => {
      OS.vfs.reset();
      location.reload();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    OS.initWM();
    if (OS.vfs.state.wallpaper) {
      document.documentElement.style.setProperty("--win-desktop", OS.vfs.state.wallpaper);
    }
    OS.setCRT(OS.vfs.state.crtEnabled);
    OS.vfs.onSecretDiscovered = onSecretFound;
    buildDesktop();
    buildStartMenu();
    wireTray();
    setupKeyboardAndIdle();
    wireEnding();
    startBoot();
  });
})(window);
