(function (global) {
  const OS = (global.KestrelOS = global.KestrelOS || {});

  function notifyWatch(title, bodyText) {
    OS.sound.error();
    const toast = document.getElementById("secret-toast");
    const msg = document.getElementById("secret-toast-msg");
    if (!toast || !msg) return;
    toast.querySelector(".secret-toast-icon").textContent = "👁️";
    toast.querySelector(".secret-toast-title").textContent = "KESTRELWATCH.EXE ALERT";
    msg.innerHTML = `<b>${OS.wm.escapeHtml(title)}</b><br/>${OS.wm.escapeHtml(bodyText)}`;
    toast.classList.remove("hidden");
    setTimeout(() => {
      toast.classList.add("hidden");
      toast.querySelector(".secret-toast-icon").textContent = "🔎";
      toast.querySelector(".secret-toast-title").textContent = "EVIDENCE DISCOVERED";
    }, 5500);
  }

  OS.watch = {
    getStatus() {
      const n = OS.vfs.state.discoveredSecrets.length;
      if (n >= 8) return { label: "CRITICAL TRACE", cpu: "64%", color: "#ff5252" };
      if (n >= 6) return { label: "ANOMALY LOCK", cpu: "38%", color: "#ff9800" };
      if (n >= 4) return { label: "ACTIVE ALERT", cpu: "19%", color: "#ffd54f" };
      if (n >= 2) return { label: "SCANNING", cpu: "8%", color: "#81c784" };
      return { label: "IDLE", cpu: "1%", color: "#b0bec5" };
    },

    evaluate(count) {
      const done = OS.vfs.state.watchMilestones;
      const hit = (id) => !done.includes(id);

      if (count >= 2 && hit("m2")) {
        done.push("m2");
        OS.vfs.logEvent("WARN", "KestrelWatch", "Unusual file access pattern flagged on Asset #KS-0492.");
        OS.vfs.save();
        notifyWatch("Background Audit Triggered", "KestrelWatch.exe logged an anomalous read event. Check Event Viewer.");
      }

      if (count >= 4 && hit("m4")) {
        done.push("m4");
        OS.vfs.state.emails.unshift({
          id: "watch_mail_" + Date.now(),
          folder: "Inbox",
          from: "KestrelWatch Daemon <watch@kestrel.corp>",
          to: "mchen@kestrel.corp",
          date: "Nov 14, 1999 02:21 AM",
          subject: "ALERT: Wipe Countdown Accelerated on #KS-0492",
          unread: true,
          body: [
            "AUTOMATED COMPLIANCE INTERCEPT",
            "",
            "Asset #KS-0492 has exceeded passive inspection thresholds.",
            "VP Arthur Sterling has been paged. If network link is restored,",
            "remote sector wipe will execute immediately.",
            "",
            "— KestrelWatch.exe (PID 0404)"
          ].join("\n")
        });
        OS.vfs.logEvent("CRIT", "KestrelWatch", "Suspicious compliance intercept message delivered to Mail Inbox.");
        OS.vfs.save();
        notifyWatch("New Intercepted Email", "KestrelWatch dropped a warning into Kestrel Mail -> Inbox.");
      }

      if (count >= 6 && hit("m6")) {
        done.push("m6");
        OS.vfs.writeFile(
          "C:\\Users\\mchen\\Desktop\\WATCHDOG_ALERT.txt",
          [
            "KESTRELWATCH.EXE // LOCAL CONTAINMENT NOTICE",
            "We know someone unlocked this ThinkPad in Locker 14B.",
            "Registry & telemetry probes have been recorded.",
            "Disconnect immediately or face federal trade-secret litigation."
          ].join("\n")
        );
        OS.vfs.logEvent("CRIT", "KestrelWatch", "Watchdog dropped WATCHDOG_ALERT.txt on Desktop.");
        document.body.classList.add("watch-glitch");
        setTimeout(() => document.body.classList.remove("watch-glitch"), 450);
        OS.vfs.save();
        notifyWatch("System Interference", "WATCHDOG_ALERT.txt appeared on Desktop. Check Task Manager.");
      }

      if (count >= 8 && hit("m8")) {
        done.push("m8");
        OS.vfs.mkdir("C:\\Kestrel\\.blackbox", { hidden: true, system: true });
        OS.vfs.writeFile(
          "C:\\Kestrel\\.blackbox\\blackbox_transcript.txt",
          [
            "KESTRELWATCH VOICE INTERCEPT // NOV 14 02:24 AM",
            "STERLING: Someone's actually reading Maya's ThinkPad right now.",
            "HALLOWAY: Did they mount Z:\\? Tell Blackwood to sweep Locker 14B.",
            "STERLING: If those raw lead numbers hit Metro Chronicle before Monday,",
            "          the $48M SmartWater bid is dead and we're both indicted."
          ].join("\n")
        );
        OS.vfs.logEvent("CRIT", "KestrelWatch", "Emergency buffer flushed to C:\\Kestrel\\.blackbox (hidden).");
        OS.vfs.save();
        notifyWatch("Hidden Folder Created", "KestrelWatch flushed an emergency transcript to C:\\Kestrel\\.blackbox.");
      }

      if (OS.refreshWatchUI) OS.refreshWatchUI();
    }
  };
})(window);
