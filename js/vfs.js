(function (global) {
  const OS = (global.KestrelOS = global.KestrelOS || {});
  const SAVE_KEY = "kestrel_os_98_save_v2";

  const SECRETS = [
    {
      id: "recycle_draft",
      title: "Shredded Resignation Draft",
      hint: "Someone tried to wipe evidence before leaving this laptop. Check the Recycle Bin.",
      summary: "Maya Chen drafted a resignation over falsified water toxicity readings and stashed backups in System32."
    },
    {
      id: "hidden_audit",
      title: "Hidden Audit Discrepancy Log",
      hint: "System files stay invisible by default. Toggle 'Show Hidden' in Explorer or run 'dir /a' in DOS.",
      summary: "Raw telemetry in .audit_cache proves toxicity spikes were clamped to 0.015 mg/L during nightly audits."
    },
    {
      id: "whiteboard_invert",
      title: "Overexposed Lab Whiteboard",
      hint: "A dark BMP scan in Maya's Pictures folder might hide faint ink under Image Filters.",
      summary: "Inverting lab_board_scan.bmp exposes the NIGHTJAR bypass schematic and the zip password rule."
    },
    {
      id: "messenger_clue",
      title: "Julian's Offline Warning",
      hint: "Check Kestrel Messenger for saved colleague chat transcripts.",
      summary: "Dr. Julian Vance named his dog 'biscuit', warned of badge lockouts, and pointed to firmware.cfg & D:\\."
    },
    {
      id: "kzip_decrypt",
      title: "Decrypted Firmware Diff",
      hint: "Unlock aegis_raw_dump.kzip in Mail Drafts / Documents using the whiteboard + Messenger clues.",
      summary: "aegis_raw_dump.kzip reveals A_STERLING's patch clamping lead & benzene alarms at 0.015 mg/L."
    },
    {
      id: "voicemail_tape",
      title: "Intercepted Voicemail Tape",
      hint: "Look inside the D:\\ backup disc for audio recordings and play them in Sound Recorder.",
      summary: "VP Arthur Sterling's voicemail confirms the Z:\\ partition key is split between firmware.cfg and his badge BMP."
    },
    {
      id: "hex_stego",
      title: "Hex Trailer in Badge Bitmap",
      hint: "Inspect Sterling's badge BMP raw bytes with Hex Inspector or the 'strings' command in DOS.",
      summary: "The trailing bytes of badge_sterling.bmp hold KEY_PART_2=JAR_4491, completing key NIGHTJAR_4491."
    },
    {
      id: "telemetry_override",
      title: "Aegis Diagnostic Spike Trace",
      hint: "Open Aegis Telemetry Monitor and unlock Diagnostic Mode using the hex bypass flag from firmware.cfg.",
      summary: "Bypass flag 0x04A0 switches the live sensor console to raw ADC readings, exposing 6x EPA lead spikes."
    },
    {
      id: "regedit_audit",
      title: "Hidden Registry Directive",
      hint: "Poke inside Windows Registry Editor (regedit) under HKLM\\SOFTWARE\\Kestrel.",
      summary: "Registry key Nightjar\\Directive ties CEO M. Halloway directly to the $48M municipal cover-up."
    },
    {
      id: "mount_z",
      title: "Project Nightjar Executive Vault",
      hint: "Mount hidden volume Z:\\ via Disk Manager or 'mount Z: <key>' in MS-DOS Prompt.",
      summary: "Mounted Z:\\NIGHTJAR_VOL, uncovering the 14-city rollout list and enabling the Whistleblower Uplink."
    }
  ];

  const f = (name, opts = {}) => ({
    type: "file",
    name,
    size: opts.content ? opts.content.length : 1024,
    modified: "1999-11-14 02:14",
    hidden: false,
    system: false,
    app: "notepad",
    content: "",
    ...opts
  });

  const d = (name, children = [], opts = {}) => ({
    type: "dir",
    name,
    modified: "1999-11-12 09:30",
    hidden: false,
    system: false,
    children,
    ...opts
  });

  function buildFS() {
    return {
      "C:": d("C:", [
        d("Kestrel", [
          d("Config", [
            f("firmware.cfg", {
              modified: "1999-11-13 23:41",
              content: [
                "# KESTREL SYSTEMS - AEGIS TELEMETRY FIRMWARE v3.4.2",
                "# Target: KS-MUNI-880 Municipal Water Node",
                "[telemetry]",
                "sample_rate_hz = 120",
                "upload_window = 02:00:00Z",
                "lead_alarm_threshold_mgL = 0.015",
                "benzene_alarm_threshold_mgL = 0.005",
                "override_mask = true",
                "mask_clamp_value = 0.015",
                "audit_bypass_flag = 0x04A0",
                "",
                "# Off-books maintenance partition",
                "mount_target = Z:\\",
                "encryption_scheme = XOR-CBC-99",
                "VOL_KEY_P1 = NIGHT",
                "# Part 2 embedded in D:\\BACKUP_Q3\\Badges\\badge_sterling.bmp",
                "# EOF"
              ].join("\n")
            }),
            f("network.ini", {
              modified: "1999-10-08 14:12",
              content: [
                "[LAN]",
                "Workgroup=KESTREL_CORP",
                "Host=KS-LAPTOP-0492",
                "IP=10.44.18.92",
                "Gateway=10.44.18.1",
                "Intranet=http://intranet.kestrel.corp",
                "PressRelay=http://tipdrop.metrochronicle.org",
                "ModemPort=COM3 (56k V.90)"
              ].join("\n")
            })
          ]),
          d("Audio", [
            f("aegis_alarm_sample.wav", {
              modified: "1999-11-11 15:20",
              app: "audio",
              audioId: "alarm_test",
              size: 48120,
              content: "[WAV Audio: Aegis Unit #12 Threshold Breach Tone]"
            })
          ]),
          d("Memos", [
            f("Q3_All_Hands_Summary.txt", {
              modified: "1999-10-29 16:05",
              content: [
                "KESTREL SYSTEMS INC. - INTERNAL MEMO",
                "FROM: A. Sterling, VP of Regulatory Compliance",
                "TO: All Engineering & QA Staff",
                "DATE: Oct 29, 1999",
                "",
                "Team,",
                "Our municipal SmartWater bid is entering final federal review.",
                "Firmware 3.4 resolves sensor noise artifacts automatically.",
                "Do not retain pre-patch calibration logs on local drives.",
                "Legacy backups have been archived to D:\\BACKUP_Q3.",
                "",
                "— Arthur Sterling"
              ].join("\n")
            }),
            f("badge_policy.txt", {
              modified: "1999-11-01 11:20",
              content: [
                "SECURITY NOTICE - BUILDING 4",
                "Effective Nov 15, Lab B badge access requires VP sign-off.",
                "You can verify active badge status on intranet.kestrel.corp/badge-lookup."
              ].join("\n")
            })
          ])
        ]),
        d("Users", [
          d("mchen", [
            d("Desktop", [
              f("README_FIRST.txt", {
                modified: "1999-11-14 01:55",
                content: [
                  "If you found this laptop in Locker 14B:",
                  "Do NOT connect it to the Kestrel corporate ethernet.",
                  "IT revoked Julian's badge and scheduled a wipe of #KS-0492.",
                  "",
                  "Everything needed to expose Project Nightjar is still on",
                  "this machine — check Mail, Messenger, Recycle Bin, D:\\, and",
                  "hidden system folders.",
                  "",
                  "— Maya Chen, Senior QA Auditor (Asset #KS-0492)"
                ].join("\n")
              }),
              f("DO_NOT_OPEN.bat", {
                modified: "1999-11-10 19:02",
                content: [
                  "@echo off",
                  "REM Harmless prank script Julian left on Maya's desktop",
                  "echo ==========================================",
                  "echo   CONGRATULATIONS! YOU CLICKED IT.",
                  "echo   - Julian Vance, Lab B",
                  "echo   P.S. Check my personal page in Browser:",
                  "echo        geo.kestrel.corp/~jvance",
                  "echo =========================================="
                ].join("\n")
              })
            ]),
            d("Documents", [
              f("todo_november.txt", {
                modified: "1999-11-13 18:10",
                content: [
                  "MAYA - NOVEMBER CHECKLIST",
                  "[x] Compare Oakridge Unit #12 raw voltage vs reported PPM",
                  "[x] Scan Lab B whiteboard before facilities erases it",
                  "[x] Export firmware diff to encrypted archive",
                  "[ ] Check HKLM\\SOFTWARE\\Kestrel in regedit for CEO sign-off",
                  "[ ] Mount Z:\\ partition & send package to R. Alvarez"
                ].join("\n")
              }),
              f("oakridge_notes.txt", {
                modified: "1999-11-11 21:05",
                content: [
                  "Field Note - Oakridge Water Treatment Plant (Unit #12)",
                  "Independent lab test at outfall measured 0.084 mg/L lead",
                  "(nearly 6x EPA limit), yet Aegis Monitor reports 0.015 mg/L.",
                  "",
                  "Check Aegis Telemetry Monitor with the bypass flag in",
                  "firmware.cfg (0x04A0) to see the raw ADC spike graph."
                ].join("\n")
              }),
              f("aegis_raw_dump.kzip", {
                modified: "1999-11-13 22:30",
                app: "kzip",
                encrypted: true,
                password: "biscuit99",
                secretId: "kzip_decrypt",
                size: 4820,
                extractedFiles: [
                  {
                    name: "sensor_firmware_diff.txt",
                    content: [
                      "--- a/src/aegis_sensor.c (v3.3-clean)",
                      "+++ b/src/aegis_sensor.c (v3.4-sterling-hotfix)",
                      "@@ -184,8 +184,14 @@ float read_contaminant_ppm(uint16_t raw_adc) {",
                      "   float ppm = calibrate_linear(raw_adc);",
                      "+  /* DIRECTIVE KS-99-NJ: Clamp municipal audit peaks */",
                      "+  if (cfg.override_mask && ppm > cfg.lead_alarm_threshold) {",
                      "+    log_shadow_metric(raw_adc, ppm); /* saved to Z:\\ */",
                      "+    return cfg.mask_clamp_value; /* 0.015 mg/L flat */",
                      "+  }",
                      "   return ppm;",
                      " }",
                      "",
                      "COMMIT AUTHOR: A_STERLING <asterling@kestrel.corp>",
                      "SIGN-OFF: PROJECT NIGHTJAR // DO NOT ARCHIVE IN GIT"
                    ].join("\n")
                  }
                ],
                content: "[KZIP ENCRYPTED ARCHIVE - Double-click to open Archive Extractor]"
              })
            ]),
            d("Pictures", [
              f("team_picnic.bmp", {
                modified: "1999-08-22 15:40",
                app: "imgview",
                imageId: "team_picnic",
                size: 64512,
                content: "[BMP Image: Kestrel QA Team Picnic, Aug 1999]"
              }),
              f("lab_board_scan.bmp", {
                modified: "1999-11-12 23:18",
                app: "imgview",
                imageId: "lab_board",
                size: 98304,
                secretIdOnFilter: "whiteboard_invert",
                content: "[BMP Image: Underexposed Lab B Whiteboard Scan]"
              })
            ])
          ])
        ]),
        d("Windows", [
          f("winmine.ini", {
            modified: "1999-11-09 12:45",
            content: [
              "[Minesweeper]",
              "Difficulty=0",
              "Name1=Maya   Time1=14",
              "Name2=Julian Time2=19",
              "Name3=Arthur Time3=999",
              "; Arthur doesn't play, he just edited this ini file."
            ].join("\n")
          }),
          d("System32", [
            f("kernel32.dll", {
              modified: "1999-05-05 22:22",
              system: true,
              size: 471040,
              critical: true,
              content: "[WIN32 SYSTEM KERNEL BINARY - DO NOT DELETE]"
            }),
            d("drivers", [
              d("etc", [
                f("hosts", {
                  modified: "1999-10-01 09:00",
                  content: [
                    "127.0.0.1       localhost",
                    "10.44.18.10     intranet.kestrel.corp",
                    "10.44.18.99     vault-nas.kestrel.corp",
                    "10.44.18.45     geo.kestrel.corp",
                    "198.51.100.42   tipdrop.metrochronicle.org"
                  ].join("\n")
                })
              ])
            ]),
            d(".audit_cache", [
              f("audit_discrepancy.csv", {
                modified: "1999-11-14 02:04",
                secretId: "hidden_audit",
                content: [
                  "timestamp_utc,unit_id,city,raw_adc_mv,true_lead_mgL,reported_lead_mgL,mask_active",
                  "1999-11-12T02:00Z,KS-012,Oakridge,4120,0.084,0.015,TRUE",
                  "1999-11-12T02:05Z,KS-012,Oakridge,4290,0.091,0.015,TRUE",
                  "1999-11-13T02:00Z,KS-019,Millbrook,3890,0.067,0.015,TRUE",
                  "1999-11-13T02:05Z,KS-044,Cedar_Falls,4510,0.104,0.015,TRUE",
                  "1999-11-14T02:00Z,KS-012,Oakridge,4405,0.096,0.015,TRUE",
                  "# 6.4x EPA limit masked across 3 pilot cities."
                ].join("\n")
              }),
              f("mount_hint.sys", {
                modified: "1999-11-14 02:05",
                system: true,
                content: [
                  "HIDDEN VOLUME ON SECTOR 0x8F00: Z:\\ (NIGHTJAR_VOL)",
                  "STATUS: LOCKED",
                  "Unlock via Disk Manager or 'mount Z: <key>' in DOS."
                ].join("\n")
              })
            ], { hidden: true, system: true })
          ])
        ]),
        d("Recycle Bin", [
          f("resignation_draft.txt", {
            modified: "1999-11-14 01:30",
            secretId: "recycle_draft",
            content: [
              "To: Human Resources & Board of Directors",
              "Date: November 14, 1999",
              "",
              "I am resigning effective immediately. Firmware v3.4 intentionally",
              "suppresses toxic lead & benzene readings under orders from",
              "VP Arthur Sterling.",
              "",
              "I stashed the raw audit CSV inside a hidden folder at:",
              "  C:\\Windows\\System32\\.audit_cache",
              "(Enable 'Show Hidden' in Explorer or run 'dir /a' in DOS.)",
              "",
              "— Maya Chen"
            ].join("\n")
          }),
          f("invoice_4419_redacted.txt", {
            modified: "1999-11-10 17:45",
            content: [
              "VENDOR: Blackwood Security Consulting",
              "AMOUNT: $42,500.00",
              "MEMO: Emergency badge revocation & workstation sweep - Lab B",
              "APPROVED BY: A. Sterling"
            ].join("\n")
          })
        ], { isRecycleBin: true })
      ]),
      "D:": d("D:", [
        d("BACKUP_Q3", [
          f("DISC_MANIFEST.txt", {
            modified: "1999-11-05 10:00",
            content: [
              "KESTREL SYSTEMS ARCHIVE DISC - Q3 1999 (READ-ONLY)",
              "  - Audio/sterling_voicemail_104.wav",
              "  - Badges/badge_sterling.bmp"
            ].join("\n")
          }),
          d("Audio", [
            f("sterling_voicemail_104.wav", {
              modified: "1999-11-12 20:14",
              app: "audio",
              audioId: "sterling_vm",
              secretId: "voicemail_tape",
              size: 142800,
              content: "[WAV Audio: Voicemail #104 - A. Sterling]"
            })
          ]),
          d("Badges", [
            f("badge_sterling.bmp", {
              modified: "1999-11-04 13:22",
              app: "imgview",
              imageId: "badge_sterling",
              secretIdOnHex: "hex_stego",
              size: 49200,
              hexTrailer: "KEY_PART_2=JAR_4491 // NIGHTJAR PARTITION AUTH",
              content: "[BMP Image: Security Badge - Arthur Sterling]"
            })
          ])
        ])
      ], { readonly: true }),
      "Z:": d("Z:", [
        f("PROJECT_NIGHTJAR_EXEC_SUMMARY.txt", {
          modified: "1999-11-13 03:11",
          secretId: "mount_z",
          content: [
            "================================================================",
            "  EYES ONLY // PROJECT NIGHTJAR - EXECUTIVE BRIEFING",
            "  KESTREL SYSTEMS INC. - FEDERAL BID #FED-48M-99",
            "================================================================",
            "",
            "1. OBJECTIVE: Win $48,000,000 National SmartWater Contract.",
            "2. DEFECT: Aegis-880 membranes degrade after 90 days; replacement",
            "   costs $11.4M and would disqualify Q4 federal approval.",
            "3. MITIGATION (A. STERLING & CEO M. HALLOWAY):",
            "   Deploy Firmware v3.4 silent clamp (0.015 mg/L) across all 14",
            "   pilot cities. True readings route exclusively to Z:\\NIGHTJAR_VOL.",
            "4. EXPOSURE: 640,000 residents across 14 municipalities.",
            "================================================================"
          ].join("\n")
        }),
        f("municipal_rollout_list.csv", {
          modified: "1999-11-13 03:12",
          content: [
            "city,state,units_deployed,masked_alerts_suppressed,avg_true_lead_mgL",
            "Oakridge,OH,42,118,0.089",
            "Millbrook,PA,31,74,0.067",
            "Cedar Falls,IA,28,93,0.104",
            "Port Mercer,MI,55,141,0.078",
            "Redwood Basin,WA,19,42,0.052",
            "TOTAL_14_CITIES,-,482,1290,0.079"
          ].join("\n")
        }),
        f("whistleblower_uplink.exe", {
          modified: "1999-11-14 02:10",
          app: "dossier",
          size: 32768,
          content: "[Executable: Whistleblower Uplink]"
        })
      ], { locked: true, passphrase: "NIGHTJAR_4491", label: "NIGHTJAR_VOL" })
    };
  }

  const EMAILS = [
    {
      id: "m1",
      folder: "Inbox",
      from: "Arthur Sterling <asterling@kestrel.corp>",
      to: "Maya Chen <mchen@kestrel.corp>",
      date: "Nov 11, 1999 09:14 AM",
      subject: "RE: Oakridge Sensor Calibration Drift",
      unread: false,
      body: "Maya,\n\nStand down on escalating Oakridge Unit #12. Firmware 3.4 already normalizes those noise spikes. Clear Q3 sign-off by Friday and do NOT copy pre-patch logs to external media.\n\n— Arthur Sterling"
    },
    {
      id: "m2",
      folder: "Inbox",
      from: "Julian Vance <jvance@kestrel.corp>",
      to: "Maya Chen <mchen@kestrel.corp>",
      date: "Nov 12, 1999 06:42 PM",
      subject: "Whiteboard scan + check Messenger",
      unread: true,
      body: "Maya,\n\nFacilities is erasing Lab B tomorrow so I scanned the board into your Pictures folder. Exposure came out pitch black, so invert/boost contrast in Image Viewer.\n\nAlso check Kestrel Messenger, and inspect D:\\BACKUP_Q3 — IT accidentally dumped Sterling's voicemail onto that disc.\n\n— J"
    },
    {
      id: "m3",
      folder: "Inbox",
      from: "IT Helpdesk <helpdesk@kestrel.corp>",
      to: "All Staff <staff@kestrel.corp>",
      date: "Nov 13, 1999 08:00 AM",
      subject: "Reminder: Mandatory Laptop Return / Locker Audit",
      unread: false,
      body: "All Building 4 personnel:\n\nLeave laptops in assigned lockers by 6 PM Friday for weekend refresh. Sticky notes with passwords violate Policy 4.2."
    },
    {
      id: "m4",
      folder: "Sent",
      from: "Maya Chen <mchen@kestrel.corp>",
      to: "Julian Vance <jvance@kestrel.corp>",
      date: "Nov 12, 1999 11:18 PM",
      subject: "Re: Whiteboard scan + check Messenger",
      unread: false,
      body: "Got it. Encrypted the raw firmware diff in Documents using our usual joke password.\n\nAlso check regedit under HKLM\\SOFTWARE\\Kestrel — I spotted a hidden Nightjar entry earlier."
    },
    {
      id: "m5",
      folder: "Drafts",
      from: "Maya Chen <mchen@kestrel.corp>",
      to: "R. Alvarez <ralvarez@metrochronicle.org>",
      date: "Nov 14, 1999 01:48 AM",
      subject: "[DRAFT] Oakridge Water Telemetry Cover-Up",
      unread: false,
      attachment: "C:\\Users\\mchen\\Documents\\aegis_raw_dump.kzip",
      body: "Rosa,\n\nAttached is aegis_raw_dump.kzip proving Kestrel suppresses municipal lead alerts. Sterling split the Z:\\ partition passphrase between firmware.cfg and his badge BMP on D:\\.\n\n— Maya"
    },
    {
      id: "m6",
      folder: "Deleted Items",
      from: "Arthur Sterling <asterling@kestrel.corp>",
      to: "M. Halloway <ceo@kestrel.corp>",
      date: "Nov 13, 1999 04:55 PM",
      subject: "FWD: Chen & Vance Badge Revocation",
      unread: false,
      body: "[Recovered from local cache]\n\nMarcus,\nBlackwood Security revoked Vance's badge at 16:30. Laptop #KS-0492 is flagged in Locker 14B. Once IT wipes it Monday morning, Project Nightjar is clean ahead of the $48M signing.\n\n— Arthur"
    }
  ];

  const CHATS = [
    {
      id: "julian",
      name: "j.vance (Julian Vance)",
      status: "Offline (Last seen Nov 13, 16:28)",
      messages: [
        { sender: "j.vance", time: "22:14", text: "still in Lab B?" },
        { sender: "m.chen", time: "22:15", text: "yeah. Oakridge #12 numbers make zero sense." },
        { sender: "j.vance", time: "22:16", text: "3.4 is clamping them. check C:\\Kestrel\\Config\\firmware.cfg — flag 0x04A0 unlocks raw ADC view in Aegis Monitor." },
        { sender: "m.chen", time: "22:18", text: "override_mask = true... god. how do we lock the diff?" },
        { sender: "j.vance", time: "22:19", text: "use my dog's name + 99, all lowercase." },
        { sender: "m.chen", time: "22:20", text: "biscuit99. got it." },
        { sender: "j.vance", time: "22:22", text: "also check the whiteboard scan in Pictures, and D:\\BACKUP_Q3 for Sterling's voicemail + badge BMP." },
        { sender: "j.vance", time: "16:28 [NEXT DAY]", text: "MAYA — Blackwood just killed my badge at the turnstile. Hide #0492 in Locker 14B and keep it offline!" }
      ]
    },
    {
      id: "it_bot",
      name: "it_alerts (Automated)",
      status: "Disconnected",
      messages: [
        { sender: "it_alerts", time: "09:00", text: "KS-0492: Scheduled wipe queued for Monday 08:00 AM." },
        { sender: "it_alerts", time: "16:31", text: "ALERT: j.vance badge suspended by COMPLIANCE_ADMIN." }
      ]
    }
  ];

  const REGISTRY = {
    "HKEY_LOCAL_MACHINE\\SOFTWARE\\Kestrel\\Workstation": {
      AssetTag: "KS-0492",
      Owner: "mchen",
      Domain: "KESTREL_CORP",
      WipeScheduled: "1999-11-15 08:00:00"
    },
    "HKEY_LOCAL_MACHINE\\SOFTWARE\\Kestrel\\Nightjar": {
      _secretId: "regedit_audit",
      ProjectCode: "NIGHTJAR-FED48M",
      AuditMaskEnabled: "1 (0x00000001)",
      BypassPin: "0x04A0",
      Directive: "AUTHORIZED BY M. HALLOWAY (CEO) & A. STERLING (VP) — SUPPRESS > 0.015 mg/L",
      ShadowVolume: "Sector 0x8F00 -> Z:\\"
    },
    "HKEY_CURRENT_USER\\Software\\Kestrel\\UI": {
      Theme: "Win98 Classic Teal",
      CrtScanlines: "1",
      LastUser: "mchen"
    }
  };

  const TELEMETRY_NODES = [
    { id: "KS-012", city: "Oakridge, OH", rawMv: 4290, truePpm: 0.091, maskedPpm: 0.015 },
    { id: "KS-019", city: "Millbrook, PA", rawMv: 3890, truePpm: 0.067, maskedPpm: 0.015 },
    { id: "KS-044", city: "Cedar Falls, IA", rawMv: 4510, truePpm: 0.104, maskedPpm: 0.015 },
    { id: "KS-071", city: "Port Mercer, MI", rawMv: 4050, truePpm: 0.078, maskedPpm: 0.015 },
    { id: "KS-088", city: "Redwood Basin, WA", rawMv: 3320, truePpm: 0.052, maskedPpm: 0.015 }
  ];

  const INITIAL_EVENTS = [
    { time: "1999-11-13 16:30", level: "WARN", source: "BadgeAuth", msg: "Access revoked for j.vance (Auth: A. Sterling / Blackwood Sec)" },
    { time: "1999-11-13 23:41", level: "INFO", source: "AegisSvc", msg: "Firmware v3.4.2 applied: override_mask=true, bypass=0x04A0" },
    { time: "1999-11-14 01:32", level: "WARN", source: "FSFilter", msg: "2 files moved to Recycle Bin by mchen" },
    { time: "1999-11-14 02:00", level: "CRIT", source: "NightjarVol", msg: "Shadow telemetry flushed to locked partition Z:\\ (Sector 0x8F00)" },
    { time: "1999-11-14 02:14", level: "INFO", source: "NetAdapter", msg: "Ethernet link down — workstation running in offline locker mode" }
  ];

  class VFS {
    constructor() {
      this.state = this.load();
    }

    defaults() {
      return {
        fs: buildFS(),
        showHidden: false,
        crtEnabled: true,
        wallpaper: "#008080",
        zMounted: false,
        diagUnlocked: false,
        discoveredSecrets: [],
        easterEggs: [],
        events: INITIAL_EVENTS.slice(),
        userNotes: "Case Scratchpad:\n- Check sticky note clues & Messenger\n",
        transmitted: false,
        loggedIn: false
      };
    }

    load() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.fs?.["C:"]) return { ...this.defaults(), ...parsed };
        }
      } catch (_) {}
      return this.defaults();
    }

    save() {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch (_) {}
    }

    reset() {
      localStorage.removeItem(SAVE_KEY);
      this.state = this.defaults();
      this.save();
    }

    logEvent(level, source, msg) {
      this.state.events.unshift({ time: "1999-11-14 02:18", level, source, msg });
      if (this.state.events.length > 40) this.state.events.pop();
      this.save();
    }

    getSecretsMeta() { return SECRETS; }
    getEmails() { return EMAILS; }
    getChats() { return CHATS; }
    getRegistry() { return REGISTRY; }
    getTelemetryNodes() { return TELEMETRY_NODES; }

    discoverSecret(id) {
      if (!id || !SECRETS.some((s) => s.id === id)) return false;
      if (this.state.discoveredSecrets.includes(id)) return false;
      this.state.discoveredSecrets.push(id);
      this.logEvent("INFO", "AuditTrail", `Evidence logged: ${id}`);
      this.save();
      if (typeof this.onSecretDiscovered === "function") {
        const meta = SECRETS.find((s) => s.id === id);
        this.onSecretDiscovered(meta, this.state.discoveredSecrets.length, SECRETS.length);
      }
      return true;
    }

    recordEasterEgg(id) {
      if (this.state.easterEggs.includes(id)) return false;
      this.state.easterEggs.push(id);
      this.save();
      return true;
    }

    normalizePath(path) {
      if (!path) return "C:\\";
      let p = path.replace(/\//g, "\\").trim();
      if (/^[a-zA-Z]:$/.test(p)) p += "\\";
      p = p.replace(/\\+/g, "\\");
      if (p.length > 3 && p.endsWith("\\")) p = p.slice(0, -1);
      return p;
    }

    resolve(path) {
      const parts = this.normalizePath(path).split("\\").filter(Boolean);
      if (!parts.length) return null;
      const driveKey = parts[0].toUpperCase();
      const drive = this.state.fs[driveKey];
      if (!drive) return null;
      if (driveKey === "Z:" && !this.state.zMounted) return { lockedDrive: true, node: drive };

      let cur = drive;
      for (let i = 1; i < parts.length; i++) {
        if (!cur || cur.type !== "dir") return null;
        const seg = parts[i].toLowerCase();
        cur = (cur.children || []).find((c) => c.name.toLowerCase() === seg);
        if (!cur) return null;
      }
      return cur;
    }

    listDir(path, includeHidden = this.state.showHidden) {
      const node = this.resolve(path);
      if (!node || node.lockedDrive || node.type !== "dir") return [];
      return (node.children || []).filter((c) => includeHidden || !c.hidden);
    }

    getParentPath(path) {
      const norm = this.normalizePath(path);
      if (/^[a-zA-Z]:\\$/.test(norm)) return norm;
      const idx = norm.lastIndexOf("\\");
      return idx <= 2 ? norm.slice(0, 2) + "\\" : norm.slice(0, idx);
    }

    joinPath(base, name) {
      const norm = this.normalizePath(base);
      return norm.endsWith("\\") ? norm + name : norm + "\\" + name;
    }

    writeFile(path, content) {
      const norm = this.normalizePath(path);
      const parentPath = this.getParentPath(norm);
      const fileName = norm.split("\\").pop();
      const parent = this.resolve(parentPath);
      if (!parent || parent.type !== "dir" || parent.readonly || parent.lockedDrive) {
        return { ok: false, error: "Destination folder is read-only or invalid." };
      }
      const existing = parent.children.find((c) => c.name.toLowerCase() === fileName.toLowerCase());
      if (existing && existing.type === "dir") return { ok: false, error: "Target is a directory." };
      if (existing) {
        existing.content = content;
        existing.size = content.length;
        existing.modified = "1999-11-14 02:19";
      } else {
        parent.children.push(f(fileName, { content, modified: "1999-11-14 02:19" }));
      }
      this.save();
      return { ok: true };
    }

    mkdir(path) {
      const norm = this.normalizePath(path);
      const parentPath = this.getParentPath(norm);
      const name = norm.split("\\").pop();
      const parent = this.resolve(parentPath);
      if (!parent || parent.type !== "dir" || parent.readonly || parent.lockedDrive) return false;
      if (parent.children.some((c) => c.name.toLowerCase() === name.toLowerCase())) return false;
      parent.children.push(d(name, [], { modified: "1999-11-14 02:19" }));
      this.save();
      return true;
    }

    deleteNode(path) {
      const norm = this.normalizePath(path);
      const parent = this.resolve(this.getParentPath(norm));
      const name = norm.split("\\").pop();
      if (!parent || parent.type !== "dir" || parent.readonly) return { ok: false, error: "Cannot delete." };
      const idx = parent.children.findIndex((c) => c.name.toLowerCase() === name.toLowerCase());
      if (idx === -1) return { ok: false, error: "File not found." };
      const target = parent.children[idx];
      if (target.critical) return { ok: false, bsod: true };
      parent.children.splice(idx, 1);
      this.save();
      return { ok: true };
    }

    mountZ(passphrase) {
      const z = this.state.fs["Z:"];
      if (!z) return { ok: false, error: "Partition not found." };
      if (this.state.zMounted) return { ok: true, already: true };
      if ((passphrase || "").trim().toUpperCase() !== z.passphrase) {
        this.logEvent("WARN", "NightjarVol", "Failed mount attempt on Z:\\");
        return { ok: false, error: "Invalid volume key. Check firmware.cfg and badge metadata." };
      }
      this.state.zMounted = true;
      this.logEvent("INFO", "NightjarVol", "Partition Z:\\ (NIGHTJAR_VOL) mounted");
      this.save();
      this.discoverSecret("mount_z");
      return { ok: true };
    }

    extractKzip(path, password) {
      const node = this.resolve(path);
      if (!node || node.type !== "file" || !node.encrypted) {
        return { ok: false, error: "Not an encrypted .kzip archive." };
      }
      if ((password || "").trim().toLowerCase() !== node.password.toLowerCase()) {
        return { ok: false, error: "Incorrect passphrase." };
      }
      const parentPath = this.getParentPath(path);
      const parent = this.resolve(parentPath);
      if (parent?.type === "dir") {
        node.extractedFiles.forEach((ef) => {
          if (!parent.children.some((c) => c.name.toLowerCase() === ef.name.toLowerCase())) {
            parent.children.push(f(ef.name, { modified: "1999-11-14 02:16", content: ef.content }));
          }
        });
      }
      this.logEvent("INFO", "KZip", `Extracted ${node.name}`);
      this.save();
      if (node.secretId) this.discoverSecret(node.secretId);
      return { ok: true, files: node.extractedFiles, parentPath };
    }

    restoreFromRecycle(fileName) {
      const bin = this.resolve("C:\\Recycle Bin");
      const docs = this.resolve("C:\\Users\\mchen\\Documents");
      if (!bin || !docs) return false;
      const idx = bin.children.findIndex((c) => c.name === fileName);
      if (idx === -1) return false;
      const [item] = bin.children.splice(idx, 1);
      docs.children.push(item);
      this.save();
      return true;
    }

    search(query) {
      const q = (query || "").trim().toLowerCase();
      if (!q) return [];
      const hits = [];
      const walk = (node, path) => {
        if (node.lockedDrive) return;
        if (node.hidden && !this.state.showHidden) return;
        if (node.type === "file") {
          const inName = node.name.toLowerCase().includes(q);
          const inBody = (node.content || "").toLowerCase().includes(q);
          if (inName || inBody) hits.push({ path, node, match: inName ? "Filename" : "Content" });
          return;
        }
        (node.children || []).forEach((c) => walk(c, this.joinPath(path, c.name)));
      };
      ["C:", "D:", "Z:"].forEach((drv) => {
        const root = this.resolve(drv + "\\");
        if (root && !root.lockedDrive) walk(root, drv + "\\");
      });
      return hits;
    }
  }

  OS.vfs = new VFS();
})(window);
