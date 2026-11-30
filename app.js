(() => {
  'use strict';

  const AST_TIMEZONE = 'Asia/Riyadh';
  const DAY_MS = 24 * 60 * 60 * 1000;
  const HOUR_MS = 60 * 60 * 1000;
  const MIN_MS = 60 * 1000;
  const PAST_DUE_WINDOW_MS = 5 * DAY_MS;
  const WEEK_MS = 7 * DAY_MS;
  const RECENT_FILE_WINDOW_MS = 7 * DAY_MS;

  // Static course final exams (fixed official schedule, never overwritten by LMS sync)
  const STATIC_FINAL_EXAMS = [
    {
      id: 'final-exam-605-csc',
      title: 'Final Exam',
      course_slug: '605-csc',
      course_code: '605 CSC',
      course_short_name: 'البرمجة المتقدمة وإطارات برمجة',
      course_full_name: 'البرمجة المتقدمة وإطارات برمجة 605 CSC',
      doctor: 'د. أحمد مباركي',
      due_iso: '2026-12-20T16:30:00+03:00',
      end_iso: '2026-12-20T18:30:00+03:00',
      hijri_date: '1448-07-11',
      time_range: '16:30 – 18:30',
      location: 'الدراسات العليا - طلاب',
      accent_index: 2,
      lms_url: '',
    },
    {
      id: 'final-exam-601-csc',
      title: 'Final Exam',
      course_slug: '601-csc',
      course_code: '601 CSC',
      course_short_name: 'أساسيات الذكاء الاصطناعي',
      course_full_name: 'أساسيات الذكاء الاصطناعي 601 CSC',
      doctor: 'د. عماد الحربي',
      due_iso: '2026-12-23T16:30:00+03:00',
      end_iso: '2026-12-23T18:30:00+03:00',
      hijri_date: '1448-07-14',
      time_range: '16:30 – 18:30',
      location: 'الدراسات العليا - طلاب',
      accent_index: 0,
      lms_url: '',
    },
    {
      id: 'final-exam-602-csc',
      title: 'Final Exam',
      course_slug: '602-csc',
      course_code: '602 CSC',
      course_short_name: 'الرياضيات الحاسوبية',
      course_full_name: 'الرياضيات الحاسوبية 602 CSC',
      doctor: 'د. محمد زيشان عالم',
      due_iso: '2026-12-27T16:30:00+03:00',
      end_iso: '2026-12-27T18:30:00+03:00',
      hijri_date: '1448-07-18',
      time_range: '16:30 – 18:30',
      location: 'الدراسات العليا - طلاب',
      accent_index: 1,
      lms_url: '',
    },
  ].map((item) => ({
    ...item,
    dueMs: Date.parse(item.due_iso),
    endMs: Date.parse(item.end_iso),
  }));

  // Static weekly class schedule (Term 1 1448/1449, Sunday–Wednesday 5:00–7:30 PM AST)
  const STATIC_WEEKLY_SCHEDULE = [
    {
      id: 'sched-601-csc',
      course_slug: '601-csc',
      course_code: '601 CSC',
      course_short_name: 'أساسيات الذكاء الاصطناعي',
      course_full_name: 'أساسيات الذكاء الاصطناعي 601 CSC',
      doctor: 'د. عماد الحربي',
      section: '231',
      credits: 3,
      day_of_week: 0, // Sunday
      day_name: 'Sunday',
      start_hour: 17,
      start_minute: 0,
      end_hour: 19,
      end_minute: 30,
      time_range: '5:00 PM – 7:30 PM',
      room: '1-4-1-17',
      accent_index: 0,
    },
    {
      id: 'sched-602-csc',
      course_slug: '602-csc',
      course_code: '602 CSC',
      course_short_name: 'الرياضيات الحاسوبية',
      course_full_name: 'الرياضيات الحاسوبية 602 CSC',
      doctor: 'د. محمد زيشان عالم',
      section: '227',
      credits: 3,
      day_of_week: 1, // Monday
      day_name: 'Monday',
      start_hour: 17,
      start_minute: 0,
      end_hour: 19,
      end_minute: 30,
      time_range: '5:00 PM – 7:30 PM',
      room: '1-4-1-14',
      accent_index: 1,
    },
    {
      id: 'sched-605-csc',
      course_slug: '605-csc',
      course_code: '605 CSC',
      course_short_name: 'البرمجة المتقدمة وإطارات برمجة',
      course_full_name: 'البرمجة المتقدمة وإطارات برمجة 605 CSC',
      doctor: 'د. أحمد مباركي',
      section: '228',
      credits: 3,
      day_of_week: 2, // Tuesday
      day_name: 'Tuesday',
      start_hour: 17,
      start_minute: 0,
      end_hour: 19,
      end_minute: 30,
      time_range: '5:00 PM – 7:30 PM',
      room: '1-4-2-13',
      accent_index: 2,
    },
    {
      id: 'sched-608-csc',
      course_slug: '608-csc',
      course_code: '608 CSC',
      course_short_name: 'طرق بحث',
      course_full_name: 'طرق بحث 608 CSC',
      doctor: 'د. محمد الوكيل',
      section: '229',
      credits: 3,
      day_of_week: 3, // Wednesday
      day_name: 'Wednesday',
      start_hour: 17,
      start_minute: 0,
      end_hour: 19,
      end_minute: 30,
      time_range: '5:00 PM – 7:30 PM',
      room: '1-4-2-18',
      accent_index: 3,
    },
  ];

  const state = {
    activeView: 'deadlines', // 'deadlines' | 'announcements' | 'final-exams' | 'files' | 'schedule'
    viewMenuOpen: false,
    courses: [],
    deadlines: [],
    announcements: [],
    fileTrees: [],
    finalExams: STATIC_FINAL_EXAMS,
    weeklySchedule: STATIC_WEEKLY_SCHEDULE,
    deadlinesGeneratedAt: null,
    announcementsGeneratedAt: null,
    filesGeneratedAt: null,
    deadlinesRetentionDays: 5,
    deadlinesError: null,
    announcementsError: null,
    filesError: null,
    selectedCourse: null, // null = All Courses
    showPastDue: true,
    onlyRecentFiles: false,
    searchQuery: '',
    collapsedFolders: new Set(),
    openAnnouncementId: null,
    lastFocusedCard: null,
  };

  const els = {
    syncStatus: document.getElementById('sync-status'),
    syncText: document.getElementById('sync-text'),
    viewSwitcher: document.getElementById('view-switcher'),
    btnViewMenu: document.getElementById('btn-view-menu'),
    viewMenuLabel: document.getElementById('view-menu-label'),
    viewMenuList: document.getElementById('view-menu-list'),
    btnPastDue: document.getElementById('btn-past-due'),
    pastDueBtnCount: document.getElementById('past-due-btn-count'),
    btnRecentFiles: document.getElementById('btn-recent-files'),
    recentFilesBtnCount: document.getElementById('recent-files-btn-count'),
    btnTheme: document.getElementById('btn-theme'),
    themeIcon: document.getElementById('theme-icon'),
    themeLabel: document.getElementById('theme-label'),
    btnExportAll: document.getElementById('btn-export-all'),
    btnInstallApp: document.getElementById('btn-install-app'),
    installModal: document.getElementById('install-modal'),
    btnCloseInstallModal: document.getElementById('btn-close-install-modal'),
    installModalSteps: document.getElementById('install-modal-steps'),
    statLabel1: document.getElementById('stat-label-1'),
    statLabel2: document.getElementById('stat-label-2'),
    statLabel3: document.getElementById('stat-label-3'),
    statSub1: document.getElementById('stat-sub-1'),
    statSub2: document.getElementById('stat-sub-2'),
    statSub3: document.getElementById('stat-sub-3'),
    statWell2: document.getElementById('stat-well-2'),
    statUpcoming: document.getElementById('stat-upcoming'),
    statSoon: document.getElementById('stat-soon'),
    statPast: document.getElementById('stat-past'),
    searchLabel: document.getElementById('search-label'),
    searchInput: document.getElementById('search-input'),
    btnClearSearch: document.getElementById('btn-clear-search'),
    courseRack: document.getElementById('course-rack'),
    loadingState: document.getElementById('loading-state'),
    errorState: document.getElementById('error-state'),
    errorTitle: document.getElementById('error-title'),
    errorMessage: document.getElementById('error-message'),
    btnRetry: document.getElementById('btn-retry'),
    upcomingSection: document.getElementById('upcoming-section'),
    upcomingCountBadge: document.getElementById('upcoming-count-badge'),
    upcomingGrid: document.getElementById('upcoming-grid'),
    pastSection: document.getElementById('past-section'),
    pastCountBadge: document.getElementById('past-count-badge'),
    pastGrid: document.getElementById('past-grid'),
    announcementsSection: document.getElementById('announcements-section'),
    announcementsCountBadge: document.getElementById('announcements-count-badge'),
    announcementsGrid: document.getElementById('announcements-grid'),
    examsSection: document.getElementById('exams-section'),
    examsCountBadge: document.getElementById('exams-count-badge'),
    examsGrid: document.getElementById('exams-grid'),
    filesSection: document.getElementById('files-section'),
    filesCountBadge: document.getElementById('files-count-badge'),
    filesGrid: document.getElementById('files-grid'),
    btnToggleFolders: document.getElementById('btn-toggle-folders'),
    scheduleSection: document.getElementById('schedule-section'),
    scheduleCountBadge: document.getElementById('schedule-count-badge'),
    scheduleGrid: document.getElementById('schedule-grid'),
    emptyState: document.getElementById('empty-state'),
    emptyTitle: document.getElementById('empty-title'),
    emptyDesc: document.getElementById('empty-desc'),
    btnResetFilters: document.getElementById('btn-reset-filters'),
    footerSyncMeta: document.getElementById('footer-sync-meta'),
    annModal: document.getElementById('ann-modal'),
    annModalDialog: document.getElementById('ann-modal-dialog'),
    annModalCode: document.getElementById('ann-modal-code'),
    annModalCourse: document.getElementById('ann-modal-course'),
    annModalKind: document.getElementById('ann-modal-kind'),
    annModalAge: document.getElementById('ann-modal-age'),
    btnCloseModal: document.getElementById('btn-close-modal'),
    annModalTitle: document.getElementById('ann-modal-title'),
    annModalBodyWell: document.getElementById('ann-modal-body-well'),
    annModalBody: document.getElementById('ann-modal-body'),
    annModalExtras: document.getElementById('ann-modal-extras'),
    annModalDoctor: document.getElementById('ann-modal-doctor'),
    annModalDate: document.getElementById('ann-modal-date'),
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isSafeHttpUrl(url) {
    return typeof url === 'string' && /^https?:\/\//i.test(url.trim());
  }

  /* ------------------------------------------------------------------------
     Preferences Persistence (Theme only)
     ------------------------------------------------------------------------ */
  function getSystemTheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme, persist = true) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolved === 'dark' ? '#1b1a18' : '#ece9e4');

    const isDark = resolved === 'dark';
    els.btnTheme.classList.toggle('is-active', isDark);
    els.btnTheme.setAttribute('aria-pressed', String(isDark));
    els.themeIcon.textContent = isDark ? '☀' : '◐';
    els.themeLabel.textContent = isDark ? 'Light Mode' : 'Dark Mode';
    if (persist) {
      try {
        localStorage.setItem('lms_deadlines_theme', resolved);
      } catch (e) {}
    }
  }

  function loadPreferences() {
    let savedTheme = null;
    try {
      const raw = localStorage.getItem('lms_deadlines_theme');
      if (raw === 'dark' || raw === 'light') savedTheme = raw;
    } catch (e) {}
    applyTheme(savedTheme || getSystemTheme(), false);

    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onSystemChange = (e) => {
        let hasManual = false;
        try {
          const raw = localStorage.getItem('lms_deadlines_theme');
          hasManual = raw === 'dark' || raw === 'light';
        } catch (err) {}
        if (!hasManual) {
          applyTheme(e.matches ? 'dark' : 'light', false);
        }
      };
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', onSystemChange);
      } else if (typeof mq.addListener === 'function') {
        mq.addListener(onSystemChange);
      }
    }
  }

  /* ------------------------------------------------------------------------
     Title Pull-Down View Switcher
     ------------------------------------------------------------------------ */
  function parseViewFromHash() {
    const raw = (window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
    if (raw === 'announcements') return 'announcements';
    if (raw === 'final-exams' || raw === 'exams') return 'final-exams';
    if (raw === 'files') return 'files';
    if (raw === 'schedule') return 'schedule';
    return 'deadlines';
  }

  function setViewMenuOpen(open) {
    state.viewMenuOpen = Boolean(open);
    els.btnViewMenu.setAttribute('aria-expanded', String(state.viewMenuOpen));
    els.viewMenuList.classList.toggle('is-hidden', !state.viewMenuOpen);
  }

  function syncViewChrome() {
    const isAnn = state.activeView === 'announcements';
    const isExams = state.activeView === 'final-exams';
    const isFiles = state.activeView === 'files';
    const isSchedule = state.activeView === 'schedule';
    els.viewMenuLabel.textContent = isAnn
      ? 'Announcements'
      : isExams
        ? 'Final Exams'
        : isFiles
          ? 'Files'
          : isSchedule
            ? 'Schedule'
            : 'Deadlines';
    document.title = isAnn
      ? 'Course Announcements — LMS Board'
      : isExams
        ? 'Course Final Exams — LMS Board'
        : isFiles
          ? 'Course Files — LMS Board'
          : isSchedule
            ? 'Weekly Schedule — LMS Board'
            : 'Course Deadlines — LMS Board';

    const options = els.viewMenuList.querySelectorAll('.title-dropdown-option');
    for (const opt of options) {
      const selected = opt.dataset.view === state.activeView;
      opt.classList.toggle('is-active', selected);
      opt.setAttribute('aria-selected', String(selected));
    }

    // Hide past-due toggle outside Deadlines; show New (7d) only in Files; keep Export .ics in Deadlines and Final Exams
    els.btnPastDue.classList.toggle('is-hidden', isAnn || isExams || isFiles || isSchedule);
    if (els.btnRecentFiles) {
      els.btnRecentFiles.classList.toggle('is-hidden', !isFiles);
    }
    els.btnExportAll.classList.toggle('is-hidden', isAnn || isFiles || isSchedule);

    // Update search prompt & telemetry labels
    if (isAnn) {
      els.searchLabel.textContent = 'Search announcements by title, body, course, or lecturer';
      els.searchInput.placeholder = 'Search announcements by title, body, course, or lecturer…';
      els.statLabel1.textContent = 'TOTAL';
      els.statSub1.textContent = 'posted';
      els.statLabel2.textContent = 'THIS WEEK';
      els.statSub2.textContent = '≤ 7 days';
      els.statLabel3.textContent = 'COURSES';
      els.statSub3.textContent = 'active';
      els.statWell2.classList.remove('lcd-well-warn');
      els.statWell2.classList.add('lcd-well-accent');
    } else if (isExams) {
      els.searchLabel.textContent = 'Filter final exams by course, date, or instructor';
      els.searchInput.placeholder = 'Filter final exams by course, date, or instructor…';
      els.statLabel1.textContent = 'EXAMS';
      els.statSub1.textContent = 'scheduled';
      els.statLabel2.textContent = 'UPCOMING';
      els.statSub2.textContent = 'remaining';
      els.statLabel3.textContent = 'COURSES';
      els.statSub3.textContent = 'covered';
      els.statWell2.classList.remove('lcd-well-warn');
      els.statWell2.classList.add('lcd-well-accent');
    } else if (isFiles) {
      els.searchLabel.textContent = 'Filter files by filename, folder, course, or instructor';
      els.searchInput.placeholder = 'Filter files by name, folder, course, or instructor…';
      els.statLabel1.textContent = 'FILES';
      els.statSub1.textContent = 'available';
      els.statLabel2.textContent = 'FOLDERS';
      els.statSub2.textContent = 'sections';
      els.statLabel3.textContent = 'COURSES';
      els.statSub3.textContent = 'active';
      els.statWell2.classList.remove('lcd-well-warn');
      els.statWell2.classList.add('lcd-well-accent');
    } else if (isSchedule) {
      els.searchLabel.textContent = 'Filter weekly schedule by course, day, room, or instructor';
      els.searchInput.placeholder = 'Filter schedule by course, day, room, or instructor…';
      els.statLabel1.textContent = 'CLASSES';
      els.statSub1.textContent = 'weekly';
      els.statLabel2.textContent = 'TODAY';
      els.statSub2.textContent = 'sessions';
      els.statLabel3.textContent = 'CREDITS';
      els.statSub3.textContent = 'hours';
      els.statWell2.classList.remove('lcd-well-warn');
      els.statWell2.classList.add('lcd-well-accent');
    } else {
      els.searchLabel.textContent = 'Filter deadlines by title, course, or instructor';
      els.searchInput.placeholder = 'Filter by task, course code, or instructor…';
      els.statLabel1.textContent = 'UPCOMING';
      els.statSub1.textContent = 'active';
      els.statLabel2.textContent = 'DUE ≤ 48H';
      els.statSub2.textContent = 'priority';
      els.statLabel3.textContent = 'PAST DUE ≤ 5D';
      els.statSub3.textContent = 'retained';
      els.statWell2.classList.add('lcd-well-warn');
      els.statWell2.classList.remove('lcd-well-accent');
    }

    updateFeedMetaChrome();
  }

  function setActiveView(view, updateHash = true) {
    const next =
      view === 'announcements'
        ? 'announcements'
        : view === 'final-exams'
          ? 'final-exams'
          : view === 'files'
            ? 'files'
            : view === 'schedule'
              ? 'schedule'
              : 'deadlines';
    state.activeView = next;
    setViewMenuOpen(false);
    syncViewChrome();
    if (updateHash) {
      const desiredHash =
        next === 'announcements'
          ? '#announcements'
          : next === 'final-exams'
            ? '#final-exams'
            : next === 'files'
              ? '#files'
              : next === 'schedule'
                ? '#schedule'
                : '#deadlines';
      if (window.location.hash !== desiredHash) {
        try {
          window.history.replaceState(null, '', desiredHash);
        } catch (e) {}
      }
    }
    renderAll();
  }

  /* ------------------------------------------------------------------------
     Date & Countdown Formatting
     ------------------------------------------------------------------------ */
  function formatAstTimestamp(ms) {
    if (!Number.isFinite(ms)) return '';
    const dt = new Date(ms);
    const dateFmt = new Intl.DateTimeFormat('en-US', {
      timeZone: AST_TIMEZONE,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const timeFmt = new Intl.DateTimeFormat('en-US', {
      timeZone: AST_TIMEZONE,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return `${dateFmt.format(dt)} · ${timeFmt.format(dt)} AST`;
  }

  function formatShortAstDate(ms) {
    if (!Number.isFinite(ms)) return 'Posted';
    const nowMs = Date.now();
    const diff = nowMs - ms;
    if (diff >= 0 && diff < HOUR_MS) {
      const m = Math.max(1, Math.floor(diff / MIN_MS));
      return `${m}m ago`;
    }
    if (diff >= 0 && diff < DAY_MS) {
      const h = Math.floor(diff / HOUR_MS);
      return `${h}h ago`;
    }
    if (diff >= 0 && diff < 7 * DAY_MS) {
      const d = Math.floor(diff / DAY_MS);
      return `${d}d ago`;
    }
    return new Intl.DateTimeFormat('en-US', {
      timeZone: AST_TIMEZONE,
      month: 'short',
      day: 'numeric',
    }).format(new Date(ms));
  }

  function formatRelativeUpdated(isoStr) {
    if (!isoStr) return 'Up to date';
    const ms = Date.parse(isoStr);
    if (Number.isNaN(ms)) return 'Up to date';
    const diffMin = Math.max(0, Math.round((Date.now() - ms) / MIN_MS));
    if (diffMin < 1) return 'Updated just now';
    if (diffMin < 60) return `Updated ${diffMin}m ago`;
    const diffHr = Math.round(diffMin / 60);
    if (diffHr < 24) return `Updated ${diffHr}h ago`;
    return `Updated ${Math.round(diffHr / 24)}d ago`;
  }

  function getActiveGeneratedAt() {
    if (state.activeView === 'announcements') {
      return state.announcementsGeneratedAt || state.deadlinesGeneratedAt;
    }
    if (state.activeView === 'files') {
      return state.filesGeneratedAt || state.deadlinesGeneratedAt;
    }
    return state.deadlinesGeneratedAt || state.announcementsGeneratedAt;
  }

  function updateFeedMetaChrome() {
    const isAnn = state.activeView === 'announcements';
    const isExams = state.activeView === 'final-exams';
    const isFiles = state.activeView === 'files';
    const isSchedule = state.activeView === 'schedule';
    if (isExams) {
      els.syncStatus.classList.remove('is-error');
      els.syncText.textContent = 'Fixed schedule';
      els.footerSyncMeta.textContent =
        'Official final exam schedule · 16:30 – 18:30 AST · الدراسات العليا - طلاب';
      return;
    }
    if (isSchedule) {
      els.syncStatus.classList.remove('is-error');
      els.syncText.textContent = 'Term 1 · 1448/1449';
      els.footerSyncMeta.textContent =
        'Weekly class timetable · Sun–Wed · 5:00 PM – 7:30 PM AST';
      return;
    }

    const activeErr = isAnn
      ? state.announcementsError
      : isFiles
        ? state.filesError
        : state.deadlinesError;
    const genAt = getActiveGeneratedAt();

    if (activeErr) {
      els.syncStatus.classList.add('is-error');
      els.syncText.textContent = 'Feed offline';
    } else if (genAt) {
      els.syncStatus.classList.remove('is-error');
      els.syncText.textContent = formatRelativeUpdated(genAt);
    }

    if (genAt && !Number.isNaN(Date.parse(genAt))) {
      const stamp = formatAstTimestamp(Date.parse(genAt));
      if (isAnn) {
        els.footerSyncMeta.textContent = `Last change: ${stamp} · Current-term course announcements`;
      } else if (isFiles) {
        els.footerSyncMeta.textContent = `Last change: ${stamp} · Direct Blackboard links (requires LMS sign-in)`;
      } else {
        els.footerSyncMeta.textContent = `Last change: ${stamp} · Retention: ${state.deadlinesRetentionDays} days past due`;
      }
    } else {
      els.footerSyncMeta.textContent = isAnn
        ? 'Current-term course announcements'
        : isFiles
          ? 'Direct Blackboard links (requires LMS sign-in)'
          : `Retention window: ${state.deadlinesRetentionDays} days past due`;
    }
  }

  function pad2(n) {
    return String(Math.floor(n)).padStart(2, '0');
  }

  const SEG_MAP = {
    0: [1, 1, 1, 1, 1, 1, 0],
    1: [0, 1, 1, 0, 0, 0, 0],
    2: [1, 1, 0, 1, 1, 0, 1],
    3: [1, 1, 1, 1, 0, 0, 1],
    4: [0, 1, 1, 0, 0, 1, 1],
    5: [1, 0, 1, 1, 0, 1, 1],
    6: [1, 0, 1, 1, 1, 1, 1],
    7: [1, 1, 1, 0, 0, 0, 0],
    8: [1, 1, 1, 1, 1, 1, 1],
    9: [1, 1, 1, 1, 0, 1, 1],
  };

  const SEG_POLYS = [
    '4.8,1.5 21.2,1.5 17.5,5.8 8.5,5.8',
    '22.5,2.8 24.5,4.8 24.5,19.4 22.1,21.1 19.3,18.4 19.3,6.9',
    '22.1,22.9 24.5,24.6 24.5,39.2 22.5,41.2 19.3,37.1 19.3,25.6',
    '8.5,38.2 17.5,38.2 21.2,42.5 4.8,42.5',
    '3.9,22.9 6.7,25.6 6.7,37.1 3.5,41.2 1.5,39.2 1.5,24.6',
    '3.5,2.8 6.7,6.9 6.7,18.4 3.9,21.1 1.5,19.4 1.5,4.8',
    '5.2,22 7.8,19.6 18.2,19.6 20.8,22 18.2,24.4 7.8,24.4',
  ];

  function build7SegSvg(timeStr, blinkColon) {
    let x = 0;
    const parts = [];
    for (const ch of timeStr) {
      if (ch === ':') {
        const cClass = blinkColon ? 'hw-seg-on' : 'hw-seg-off';
        parts.push(`<g transform="translate(${x},0) skewX(-7)">`);
        parts.push(`<rect x="3.2" y="12.5" width="4.4" height="4.4" rx="0.8" class="${cClass}"/>`);
        parts.push(`<rect x="3.2" y="27.1" width="4.4" height="4.4" rx="0.8" class="${cClass}"/>`);
        parts.push('</g>');
        x += 12.5;
      } else {
        const bits = SEG_MAP[ch] || SEG_MAP[0];
        const segs = SEG_POLYS.map(
          (pts, i) => `<polygon points="${pts}" class="${bits[i] ? 'hw-seg-on' : 'hw-seg-off'}"/>`
        ).join('');
        parts.push(`<g transform="translate(${x},0) skewX(-7)">${segs}</g>`);
        x += 29.5;
      }
    }
    return `<svg viewBox="-6 -1 ${x + 9} 46" class="hw-seg-svg" aria-label="${escapeHtml(timeStr)}">${parts.join('')}</svg>`;
  }

  function renderCountdownHtml(timing, nowMs) {
    if (!timing.isHwActive || !timing.hwTimeStr) {
      return escapeHtml(timing.countdown);
    }
    const blinkColon = Math.floor(nowMs / 1000) % 2 === 0;
    const tagHtml = timing.hwTag ? `<span class="hw-seg-tag">${escapeHtml(timing.hwTag)}</span>` : '';
    return `<span class="hw-seg-wrap">${build7SegSvg(timing.hwTimeStr, blinkColon)}${tagHtml}</span>`;
  }

  function syncCardLcdDisplay(card, timing, nowMs, cdSelector) {
    const lcd = card.querySelector('.card-lcd');
    if (lcd) {
      lcd.classList.toggle('is-hw-active', Boolean(timing.isHwActive));
      lcd.classList.toggle('is-hw-critical', Boolean(timing.isHwCritical));
    }
    const cdEl = card.querySelector(cdSelector);
    if (cdEl) {
      if (timing.isHwActive && timing.hwTimeStr) {
        cdEl.innerHTML = renderCountdownHtml(timing, nowMs);
      } else {
        cdEl.textContent = timing.countdown;
      }
    }
  }

  function describeTiming(dueMs, nowMs) {
    const diff = dueMs - nowMs;
    if (diff >= 0) {
      let countdown;
      let isHwActive = false;
      let isHwCritical = false;
      let hwTimeStr = '';
      let hwTag = '';
      if (diff < HOUR_MS) {
        const m = Math.floor(diff / MIN_MS);
        const s = Math.floor((diff % MIN_MS) / 1000);
        hwTimeStr = `00:${pad2(m)}:${pad2(s)}`;
        countdown = `${hwTimeStr} left`;
        isHwActive = true;
        isHwCritical = true;
        hwTag = 'LEFT';
      } else if (diff < DAY_MS) {
        const h = Math.floor(diff / HOUR_MS);
        const m = Math.floor((diff % HOUR_MS) / MIN_MS);
        const s = Math.floor((diff % MIN_MS) / 1000);
        hwTimeStr = `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
        countdown = `${hwTimeStr} left`;
        isHwActive = true;
        hwTag = 'LEFT';
      } else {
        const days = Math.floor(diff / DAY_MS);
        const hours = Math.floor((diff % DAY_MS) / HOUR_MS);
        countdown = `${days}d ${hours}h left`;
      }

      let urgencyClass = 'urgency-normal';
      let urgencyLabel = 'Scheduled';
      if (diff <= 24 * HOUR_MS) {
        urgencyClass = 'urgency-urgent';
        urgencyLabel = 'Due < 24h';
      } else if (diff <= 72 * HOUR_MS) {
        urgencyClass = 'urgency-soon';
        urgencyLabel = 'Due Soon';
      }

      return {
        isPast: false,
        countdown,
        isHwActive,
        isHwCritical,
        hwTimeStr,
        hwTag,
        retentionText: '',
        urgencyClass,
        urgencyLabel,
      };
    }

    const elapsed = nowMs - dueMs;
    const daysAgo = Math.floor(elapsed / DAY_MS);
    const hoursAgo = Math.floor((elapsed % DAY_MS) / HOUR_MS);
    const minsAgo = Math.floor((elapsed % HOUR_MS) / MIN_MS);

    let agoStr;
    if (elapsed < HOUR_MS) {
      agoStr = `${Math.max(1, minsAgo)}m ago`;
    } else if (elapsed < DAY_MS) {
      agoStr = `${hoursAgo}h ${minsAgo}m ago`;
    } else {
      agoStr = `${daysAgo}d ${hoursAgo}h ago`;
    }

    const hideLeft = Math.max(0, PAST_DUE_WINDOW_MS - elapsed);
    const hideDays = Math.floor(hideLeft / DAY_MS);
    const hideHours = Math.floor((hideLeft % DAY_MS) / HOUR_MS);

    return {
      isPast: true,
      countdown: `PAST DUE · ${agoStr}`,
      retentionText: `Hides in ${hideDays}d ${hideHours}h`,
      urgencyClass: 'urgency-past',
      urgencyLabel: 'Past Due',
    };
  }

  /* ------------------------------------------------------------------------
     Filtering & Windowing
     ------------------------------------------------------------------------ */
  function getActiveWindowItems(nowMs = Date.now()) {
    return state.deadlines.filter((item) => {
      const age = nowMs - item.dueMs;
      return age <= PAST_DUE_WINDOW_MS;
    });
  }

  function matchesDeadlineSearch(item, query) {
    if (!query) return true;
    const haystack = `${item.title} ${item.course_code} ${item.course_short_name} ${item.course_full_name} ${item.doctor}`.toLowerCase();
    return haystack.includes(query);
  }

  function matchesAnnouncementSearch(item, query) {
    if (!query) return true;
    const attText = Array.isArray(item.attachments)
      ? item.attachments
          .map((att) => (typeof att === 'string' ? att : (att && att.name) || ''))
          .join(' ')
      : '';
    const haystack = `${item.title} ${item.body} ${item.course_code} ${item.course_short_name} ${item.course_full_name} ${item.doctor} ${attText}`.toLowerCase();
    return haystack.includes(query);
  }

  /* ------------------------------------------------------------------------
     ICS Calendar Generator (Deadlines view)
     ------------------------------------------------------------------------ */
  function escapeIcsText(text) {
    return String(text || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');
  }

  function toIcsUtc(ms) {
    const d = new Date(ms);
    return (
      d.getUTCFullYear() +
      pad2(d.getUTCMonth() + 1) +
      pad2(d.getUTCDate()) +
      'T' +
      pad2(d.getUTCHours()) +
      pad2(d.getUTCMinutes()) +
      pad2(d.getUTCSeconds()) +
      'Z'
    );
  }

  function downloadIcs(items, filename) {
    if (!items.length) return;
    const stamp = toIcsUtc(Date.now());
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Hermes LMS Deadlines//7adel32//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
    ];

    for (const item of items) {
      const start = toIcsUtc(item.dueMs);
      const end = toIcsUtc(Number.isFinite(item.endMs) ? item.endMs : item.dueMs + 15 * MIN_MS);
      const summary = `[${item.course_code}] ${item.title}`;
      const desc = `${item.course_full_name}${item.doctor ? ' — ' + item.doctor : ''}${item.hijri_date ? ' (' + item.hijri_date + ' H)' : ''}`;
      lines.push(
        'BEGIN:VEVENT',
        `UID:${item.id}@lms-deadlines.7adel32`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${start}`,
        `DTEND:${end}`,
        `SUMMARY:${escapeIcsText(summary)}`,
        `DESCRIPTION:${escapeIcsText(desc)}`
      );
      if (item.location) {
        lines.push(`LOCATION:${escapeIcsText(item.location)}`);
      }
      if (isSafeHttpUrl(item.lms_url)) {
        lines.push(`URL:${item.lms_url.trim()}`);
      }
      lines.push(
        'BEGIN:VALARM',
        'TRIGGER:-PT24H',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeIcsText(summary)} due in 24 hours`,
        'END:VALARM',
        'END:VEVENT'
      );
    }

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ------------------------------------------------------------------------
     Rendering
     ------------------------------------------------------------------------ */
  function renderCourseChips(itemsForCounts) {
    const countBySlug = new Map();
    for (const item of itemsForCounts) {
      countBySlug.set(item.course_slug, (countBySlug.get(item.course_slug) || 0) + 1);
    }

    const totalCount = itemsForCounts.length;
    const allActive = state.selectedCourse === null;

    const chips = [
      `<button type="button" class="squishy-btn course-chip${allActive ? ' is-active' : ''}" data-course="" aria-pressed="${allActive}">
        <span class="chip-led chip-all-led" aria-hidden="true"></span>
        <span class="chip-name">All Courses</span>
        <span class="chip-count">${totalCount}</span>
      </button>`,
    ];

    for (const course of state.courses) {
      const isSelected = state.selectedCourse === course.slug;
      const count = countBySlug.get(course.slug) || 0;
      const accentClass = `accent-${course.accent_index % 6}`;
      chips.push(
        `<button type="button" class="squishy-btn course-chip ${accentClass}${isSelected ? ' is-active' : ''}" data-course="${escapeHtml(course.slug)}" aria-pressed="${isSelected}" title="${escapeHtml(course.full_name)}">
          <span class="chip-led" aria-hidden="true"></span>
          <span class="chip-code">${escapeHtml(course.code)}</span>
          <span class="chip-name" dir="auto">${escapeHtml(course.short_name)}</span>
          <span class="chip-count">${count}</span>
        </button>`
      );
    }

    els.courseRack.innerHTML = chips.join('');
  }

  function renderDeadlineCardHtml(item, nowMs, staggerIndex) {
    const timing = describeTiming(item.dueMs, nowMs);
    const accentClass = `accent-${item.accent_index % 6}`;
    const pastClass = timing.isPast ? ' is-past' : '';
    const formattedDate = formatAstTimestamp(item.dueMs);
    const lmsUrl = isSafeHttpUrl(item.lms_url) ? item.lms_url.trim() : '';
    const lmsLinkHtml = lmsUrl
      ? `
          <a
            class="squishy-btn card-lms-link"
            href="${escapeHtml(lmsUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            title="Open submission page in LMS"
          >
            <span>Open in LMS</span>
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>`
      : '';

    return `
      <article
        class="deadline-card ${accentClass}${pastClass}"
        style="--stagger: ${Math.min(staggerIndex, 10)}"
        data-deadline-id="${escapeHtml(item.id)}"
        data-due-ms="${item.dueMs}"
      >
        <div class="card-top-row">
          <div class="course-tag">
            <span class="course-bar" aria-hidden="true"></span>
            <div class="course-meta-text">
              <span class="course-code-inline">${escapeHtml(item.course_code)}</span>
              <span class="course-short-inline" dir="auto">${escapeHtml(item.course_short_name)}</span>
            </div>
          </div>
          <span class="urgency-pill ${timing.urgencyClass}">
            <span class="urgency-dot" aria-hidden="true"></span>
            <span class="js-urgency-label">${timing.urgencyLabel}</span>
          </span>
        </div>

        <h3 class="card-title" dir="auto">${escapeHtml(item.title)}</h3>

        <div class="card-lcd${timing.isHwActive ? ' is-hw-active' : ''}${timing.isHwCritical ? ' is-hw-critical' : ''}">
          <div class="lcd-countdown-row">
            <span class="lcd-countdown js-countdown">${renderCountdownHtml(timing, nowMs)}</span>
            <span class="lcd-retention js-retention">${escapeHtml(timing.retentionText)}</span>
          </div>
          <div class="lcd-datetime">${escapeHtml(formattedDate)}</div>
        </div>

        <div class="card-footer-row">
          <span class="doctor-label" dir="auto">${escapeHtml(item.doctor || 'Course Instructor')}</span>
          ${lmsLinkHtml}
        </div>
      </article>
    `;
  }

  function buildAnnouncementExtrasHtml(item) {
    const linkChips = (item.links || [])
      .filter((lnk) => lnk && isSafeHttpUrl(lnk.url))
      .map(
        (lnk) => `
          <a
            class="squishy-btn ann-link-chip"
            href="${escapeHtml(lnk.url)}"
            target="_blank"
            rel="noopener noreferrer"
            title="${escapeHtml(lnk.url)}"
          >
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
            <span class="ann-link-text" dir="auto">${escapeHtml(lnk.title || 'External Link')}</span>
          </a>
        `
      )
      .join('');

    const attBadges = (item.attachments || [])
      .map((att) => {
        const fname = typeof att === 'string' ? att : (att && att.name) || '';
        const rawUrl = att && typeof att === 'object' ? att.url : '';
        if (!fname) return '';
        const safeUrl = rawUrl ? buildLmsFileDownloadUrl(rawUrl) : '';
        if (safeUrl) {
          return `
            <a
              class="squishy-btn card-lms-link ann-attachment-link"
              href="${escapeHtml(safeUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              title="Download from Blackboard: ${escapeHtml(fname)}"
            >
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
              </svg>
              <span class="ann-attachment-text" dir="auto">${escapeHtml(fname)}</span>
            </a>
          `;
        }
        return `
          <span class="ann-attachment-pill" title="Attachment on Blackboard: ${escapeHtml(fname)}">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
            </svg>
            <span class="ann-attachment-text" dir="auto">${escapeHtml(fname)}</span>
          </span>
        `;
      })
      .join('');

    return `${linkChips}${attBadges}`;
  }

  function renderAnnouncementCardHtml(item, staggerIndex) {
    const accentClass = `accent-${item.accent_index % 6}`;
    const shortAge = Number.isFinite(item.postedMs) ? formatShortAstDate(item.postedMs) : 'Posted';
    const fullDate = Number.isFinite(item.postedMs) ? formatAstTimestamp(item.postedMs) : '';
    const extrasInner = buildAnnouncementExtrasHtml(item);
    const extrasHtml = extrasInner ? `<div class="announcement-extras">${extrasInner}</div>` : '';

    const isCourseMessage = item.kind === 'course_message';
    const kindBadgeHtml = isCourseMessage
      ? `
        <div class="ann-kind-row">
          <span class="course-msg-pill" title="Lecturer course message addressed to all students">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <span>Course Message · All</span>
          </span>
        </div>
      `
      : '';

    const bodyHtml = item.body
      ? `
        <div class="announcement-body-well">
          <p class="announcement-body-text" dir="auto">${escapeHtml(item.body)}</p>
          <div class="ann-scoop-fade" aria-hidden="true">
            <span class="ann-thumb-scoop">
              <svg viewBox="0 0 16 10" width="11" height="7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="2 2 8 8 14 2"/></svg>
            </span>
          </div>
        </div>
      `
      : '';

    return `
      <article
        class="announcement-card ${accentClass}"
        style="--stagger: ${Math.min(staggerIndex, 10)}"
        data-announcement-id="${escapeHtml(item.id)}"
        tabindex="0"
        role="button"
        aria-label="Open announcement: ${escapeHtml(item.title)}"
      >
        <div class="card-top-row">
          <div class="course-tag">
            <span class="course-bar" aria-hidden="true"></span>
            <div class="course-meta-text">
              <span class="course-code-inline">${escapeHtml(item.course_code)}</span>
              <span class="course-short-inline" dir="auto">${escapeHtml(item.course_short_name)}</span>
            </div>
          </div>
          <span class="posted-pill" title="${escapeHtml(fullDate)}">${escapeHtml(shortAge)}</span>
        </div>

        ${kindBadgeHtml}
        <h3 class="card-title" dir="auto">${escapeHtml(item.title)}</h3>

        ${bodyHtml}
        ${extrasHtml}

        <div class="card-footer-row">
          <span class="doctor-label" dir="auto">${escapeHtml(item.doctor || 'Course Lecturer')}</span>
          ${fullDate ? `<span class="ann-date-full">${escapeHtml(fullDate)}</span>` : ''}
        </div>
      </article>
    `;
  }

  function measureTruncatedAnnouncements() {
    const wells = els.announcementsGrid.querySelectorAll('.announcement-body-well');
    for (const well of wells) {
      well.classList.remove('is-truncated');
      if (well.scrollHeight > well.clientHeight + 2) {
        well.classList.add('is-truncated');
      }
    }
  }

  function openAnnouncementModal(annId, triggerCard = null) {
    const item = state.announcements.find((a) => a.id === annId);
    if (!item) return;

    state.openAnnouncementId = annId;
    state.lastFocusedCard = triggerCard;

    const accentClass = `accent-${item.accent_index % 6}`;
    els.annModalDialog.className = `ann-modal-dialog ${accentClass}`;
    els.annModalCode.textContent = item.course_code;
    els.annModalCourse.textContent = item.course_short_name;

    const shortAge = Number.isFinite(item.postedMs) ? formatShortAstDate(item.postedMs) : 'Posted';
    const fullDate = Number.isFinite(item.postedMs) ? formatAstTimestamp(item.postedMs) : '';
    if (els.annModalKind) {
      els.annModalKind.classList.toggle('is-hidden', item.kind !== 'course_message');
    }
    els.annModalAge.textContent = shortAge;
    els.annModalAge.title = fullDate;
    els.annModalTitle.textContent = item.title;

    if (item.body) {
      els.annModalBodyWell.classList.remove('is-hidden');
      els.annModalBody.textContent = item.body;
      els.annModalBodyWell.scrollTop = 0;
    } else {
      els.annModalBodyWell.classList.add('is-hidden');
      els.annModalBody.textContent = '';
    }

    const extrasInner = buildAnnouncementExtrasHtml(item);
    if (extrasInner) {
      els.annModalExtras.innerHTML = extrasInner;
      els.annModalExtras.classList.remove('is-hidden');
    } else {
      els.annModalExtras.innerHTML = '';
      els.annModalExtras.classList.add('is-hidden');
    }

    els.annModalDoctor.textContent = item.doctor || 'Course Lecturer';
    els.annModalDate.textContent = fullDate;

    els.annModal.classList.remove('is-hidden');
    document.body.classList.add('modal-open');
    els.btnCloseModal.focus();
  }

  function closeAnnouncementModal() {
    if (!state.openAnnouncementId) return;
    state.openAnnouncementId = null;
    els.annModal.classList.add('is-hidden');
    document.body.classList.remove('modal-open');
    if (state.lastFocusedCard && document.contains(state.lastFocusedCard)) {
      state.lastFocusedCard.focus();
    }
    state.lastFocusedCard = null;
  }

  function renderDeadlinesView() {
    els.announcementsSection.classList.add('is-hidden');
    els.announcementsGrid.innerHTML = '';
    els.examsSection.classList.add('is-hidden');
    els.examsGrid.innerHTML = '';
    els.filesSection.classList.add('is-hidden');
    els.filesGrid.innerHTML = '';
    if (els.scheduleSection) {
      els.scheduleSection.classList.add('is-hidden');
      els.scheduleGrid.innerHTML = '';
    }

    if (state.deadlinesError) {
      els.upcomingSection.classList.add('is-hidden');
      els.pastSection.classList.add('is-hidden');
      els.emptyState.classList.add('is-hidden');
      els.errorState.classList.remove('is-hidden');
      els.errorTitle.textContent = 'Could not load deadlines feed';
      els.errorMessage.textContent = state.deadlinesError;
      return;
    }

    els.errorState.classList.add('is-hidden');
    const nowMs = Date.now();
    const windowItems = getActiveWindowItems(nowMs);
    const query = state.searchQuery.trim().toLowerCase();

    const visibleForCounts = windowItems.filter((item) => {
      if (!state.showPastDue && item.dueMs < nowMs) return false;
      return matchesDeadlineSearch(item, query);
    });
    renderCourseChips(visibleForCounts);

    const courseAndQueryItems = windowItems.filter((item) => {
      if (state.selectedCourse && item.course_slug !== state.selectedCourse) return false;
      return matchesDeadlineSearch(item, query);
    });

    const upcomingAll = courseAndQueryItems
      .filter((item) => item.dueMs >= nowMs)
      .sort((a, b) => a.dueMs - b.dueMs);

    const pastAll = courseAndQueryItems
      .filter((item) => item.dueMs < nowMs)
      .sort((a, b) => b.dueMs - a.dueMs);

    const soonCount = upcomingAll.filter((item) => item.dueMs - nowMs <= 48 * HOUR_MS).length;

    els.statUpcoming.textContent = String(upcomingAll.length);
    els.statSoon.textContent = String(soonCount);
    els.statPast.textContent = String(pastAll.length);
    els.pastDueBtnCount.textContent = String(pastAll.length);
    els.btnExportAll.disabled = upcomingAll.length === 0;

    if (upcomingAll.length > 0) {
      els.upcomingSection.classList.remove('is-hidden');
      els.upcomingCountBadge.textContent = `${upcomingAll.length} item${upcomingAll.length === 1 ? '' : 's'}`;
      els.upcomingGrid.innerHTML = upcomingAll
        .map((item, idx) => renderDeadlineCardHtml(item, nowMs, idx))
        .join('');
    } else {
      els.upcomingSection.classList.add('is-hidden');
      els.upcomingGrid.innerHTML = '';
    }

    const visiblePast = state.showPastDue ? pastAll : [];
    if (visiblePast.length > 0) {
      els.pastSection.classList.remove('is-hidden');
      els.pastCountBadge.textContent = `${visiblePast.length} item${visiblePast.length === 1 ? '' : 's'}`;
      els.pastGrid.innerHTML = visiblePast
        .map((item, idx) => renderDeadlineCardHtml(item, nowMs, idx))
        .join('');
    } else {
      els.pastSection.classList.add('is-hidden');
      els.pastGrid.innerHTML = '';
    }

    const nothingVisible = upcomingAll.length === 0 && visiblePast.length === 0;
    const hasFilters = Boolean(state.selectedCourse || query || !state.showPastDue);
    if (nothingVisible) {
      els.emptyState.classList.remove('is-hidden');
      els.emptyTitle.textContent = 'No matching deadlines';
      els.btnResetFilters.classList.toggle('is-hidden', !hasFilters);
      if (!state.showPastDue && pastAll.length > 0) {
        els.emptyDesc.textContent = `No upcoming deadlines match right now, and ${pastAll.length} recently past-due item${pastAll.length === 1 ? ' is' : 's are'} hidden.`;
      } else if (hasFilters) {
        els.emptyDesc.textContent = 'No deadlines match the selected course or search filter.';
      } else {
        els.emptyDesc.textContent = 'No upcoming or 5-day past-due deadlines are currently posted.';
      }
    } else {
      els.emptyState.classList.add('is-hidden');
    }
  }

  function renderAnnouncementsView() {
    els.upcomingSection.classList.add('is-hidden');
    els.upcomingGrid.innerHTML = '';
    els.pastSection.classList.add('is-hidden');
    els.pastGrid.innerHTML = '';
    els.examsSection.classList.add('is-hidden');
    els.examsGrid.innerHTML = '';
    els.filesSection.classList.add('is-hidden');
    els.filesGrid.innerHTML = '';
    if (els.scheduleSection) {
      els.scheduleSection.classList.add('is-hidden');
      els.scheduleGrid.innerHTML = '';
    }

    if (state.announcementsError) {
      els.announcementsSection.classList.add('is-hidden');
      els.emptyState.classList.add('is-hidden');
      els.errorState.classList.remove('is-hidden');
      els.errorTitle.textContent = 'Could not load announcements feed';
      els.errorMessage.textContent = state.announcementsError;
      return;
    }

    els.errorState.classList.add('is-hidden');
    const nowMs = Date.now();
    const query = state.searchQuery.trim().toLowerCase();

    const queryMatched = state.announcements.filter((item) => matchesAnnouncementSearch(item, query));
    renderCourseChips(queryMatched);

    const filtered = queryMatched
      .filter((item) => !state.selectedCourse || item.course_slug === state.selectedCourse)
      .sort((a, b) => (b.postedMs || 0) - (a.postedMs || 0));

    const recentWeekCount = filtered.filter(
      (item) => Number.isFinite(item.postedMs) && nowMs - item.postedMs <= WEEK_MS
    ).length;
    const activeCoursesCount = new Set(filtered.map((item) => item.course_slug)).size;

    els.statUpcoming.textContent = String(filtered.length);
    els.statSoon.textContent = String(recentWeekCount);
    els.statPast.textContent = String(activeCoursesCount);

    if (filtered.length > 0) {
      els.announcementsSection.classList.remove('is-hidden');
      els.announcementsCountBadge.textContent = `${filtered.length} post${filtered.length === 1 ? '' : 's'}`;
      els.announcementsGrid.innerHTML = filtered
        .map((item, idx) => renderAnnouncementCardHtml(item, idx))
        .join('');
      els.emptyState.classList.add('is-hidden');
      measureTruncatedAnnouncements();
    } else {
      els.announcementsSection.classList.add('is-hidden');
      els.announcementsGrid.innerHTML = '';
      const hasFilters = Boolean(state.selectedCourse || query);
      els.emptyState.classList.remove('is-hidden');
      els.emptyTitle.textContent = 'No matching announcements';
      els.btnResetFilters.classList.toggle('is-hidden', !hasFilters);
      els.emptyDesc.textContent = hasFilters
        ? 'No lecturer announcements match the selected course or search filter.'
        : 'No current-term lecturer announcements are currently posted.';
    }
  }

  function matchesFinalExamSearch(item, query) {
    if (!query) return true;
    const haystack = [
      item.title,
      item.course_code,
      item.course_short_name,
      item.course_full_name,
      item.doctor,
      item.hijri_date,
      item.due_iso,
      item.time_range,
      item.location,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  }

  function renderFinalExamCardHtml(item, nowMs, staggerIndex) {
    const timing = describeTiming(item.dueMs, nowMs);
    const accentClass = `accent-${item.accent_index % 6}`;
    const pastClass = timing.isPast ? ' is-past' : '';
    const dateFmt = new Intl.DateTimeFormat('en-US', {
      timeZone: AST_TIMEZONE,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const formattedDate = `${dateFmt.format(new Date(item.dueMs))} · ${item.time_range} AST`;

    return `
      <article
        class="deadline-card subject-row-card ${accentClass}${pastClass}"
        style="--stagger: ${Math.min(staggerIndex, 10)}"
        data-deadline-id="${escapeHtml(item.id)}"
        data-due-ms="${item.dueMs}"
      >
        <div class="subject-row-main">
          <div class="course-tag">
            <span class="course-bar" aria-hidden="true"></span>
            <div class="course-meta-text">
              <span class="course-code-inline">${escapeHtml(item.course_code)}</span>
              <span class="course-short-inline" dir="auto">${escapeHtml(item.course_short_name)}</span>
            </div>
          </div>
          <div class="subject-row-submeta">
            <span class="doctor-label" dir="auto">${escapeHtml(item.doctor || 'Course Instructor')}</span>
            ${item.location ? `<span class="subject-row-dot" aria-hidden="true">·</span><span class="ann-date-full" dir="auto">${escapeHtml(item.location)}</span>` : ''}
          </div>
        </div>

        <div class="subject-row-center">
          <h3 class="subject-row-title" dir="auto">${escapeHtml(item.title)}</h3>
          <span class="urgency-pill ${timing.urgencyClass}">
            <span class="urgency-dot" aria-hidden="true"></span>
            <span class="js-urgency-label">${escapeHtml(timing.urgencyLabel)}</span>
          </span>
        </div>

        <div class="card-lcd subject-row-lcd${timing.isHwActive ? ' is-hw-active' : ''}${timing.isHwCritical ? ' is-hw-critical' : ''}">
          <div class="lcd-countdown-row">
            <span class="lcd-countdown js-countdown">${renderCountdownHtml(timing, nowMs)}</span>
            <span class="lcd-retention">${escapeHtml(item.hijri_date)} HIJRI</span>
          </div>
          <div class="lcd-datetime">${escapeHtml(formattedDate)}</div>
        </div>
      </article>
    `;
  }

  function renderFinalExamsView() {
    els.upcomingSection.classList.add('is-hidden');
    els.upcomingGrid.innerHTML = '';
    els.pastSection.classList.add('is-hidden');
    els.pastGrid.innerHTML = '';
    els.announcementsSection.classList.add('is-hidden');
    els.announcementsGrid.innerHTML = '';
    els.filesSection.classList.add('is-hidden');
    els.filesGrid.innerHTML = '';
    if (els.scheduleSection) {
      els.scheduleSection.classList.add('is-hidden');
      els.scheduleGrid.innerHTML = '';
    }
    els.errorState.classList.add('is-hidden');

    const nowMs = Date.now();
    const query = state.searchQuery.trim().toLowerCase();

    const queryMatched = state.finalExams.filter((item) => matchesFinalExamSearch(item, query));
    renderCourseChips(queryMatched);

    const filtered = queryMatched
      .filter((item) => !state.selectedCourse || item.course_slug === state.selectedCourse)
      .sort((a, b) => a.dueMs - b.dueMs);

    const upcomingCount = filtered.filter((item) => item.dueMs >= nowMs).length;
    const coursesCount = new Set(filtered.map((item) => item.course_slug)).size;

    els.statUpcoming.textContent = String(filtered.length);
    els.statSoon.textContent = String(upcomingCount);
    els.statPast.textContent = String(coursesCount);
    els.btnExportAll.disabled = filtered.length === 0;

    if (filtered.length > 0) {
      els.examsSection.classList.remove('is-hidden');
      els.examsCountBadge.textContent = `${filtered.length} exam${filtered.length === 1 ? '' : 's'}`;
      els.examsGrid.innerHTML = filtered
        .map((item, idx) => renderFinalExamCardHtml(item, nowMs, idx))
        .join('');
      els.emptyState.classList.add('is-hidden');
    } else {
      els.examsSection.classList.add('is-hidden');
      els.examsGrid.innerHTML = '';
      const hasFilters = Boolean(state.selectedCourse || query);
      els.emptyState.classList.remove('is-hidden');
      els.emptyTitle.textContent = 'No matching final exams';
      els.btnResetFilters.classList.toggle('is-hidden', !hasFilters);
      els.emptyDesc.textContent = hasFilters
        ? 'No final exams match the selected course or search filter.'
        : 'No final exams are currently scheduled.';
    }
  }

  function getFileExtBadge(filename) {
    const clean = String(filename || '').trim();
    const dotIdx = clean.lastIndexOf('.');
    if (dotIdx > 0 && dotIdx < clean.length - 1) {
      const ext = clean.slice(dotIdx + 1).toUpperCase();
      return ext.length <= 5 ? ext : ext.slice(0, 5);
    }
    return 'FILE';
  }

  function isRecentFile(node, nowMs) {
    if (!node || !node.modified_iso) return false;
    const ms = Date.parse(node.modified_iso);
    if (Number.isNaN(ms)) return false;
    const age = nowMs - ms;
    return age >= -DAY_MS && age <= RECENT_FILE_WINDOW_MS;
  }

  function formatFileModifiedChip(isoStr) {
    if (!isoStr) return { shortText: '', fullText: '' };
    const ms = Date.parse(isoStr);
    if (Number.isNaN(ms)) return { shortText: '', fullText: '' };
    const shortText = new Intl.DateTimeFormat('en-US', {
      timeZone: AST_TIMEZONE,
      month: 'short',
      day: 'numeric',
    }).format(new Date(ms));
    return {
      shortText,
      fullText: formatAstTimestamp(ms),
    };
  }

  function countTreeStats(nodes, nowMs = Date.now()) {
    let files = 0;
    let folders = 0;
    let recent = 0;
    for (const node of nodes || []) {
      if (!node) continue;
      if (node.type === 'folder') {
        const sub = countTreeStats(node.children || [], nowMs);
        files += sub.files;
        folders += 1 + sub.folders;
        recent += sub.recent;
      } else if (node.type === 'file' && isSafeHttpUrl(node.url)) {
        files += 1;
        if (isRecentFile(node, nowMs)) recent += 1;
      }
    }
    return { files, folders, recent };
  }

  function filterFileTreeNodes(nodes, query, onlyRecent = false, nowMs = Date.now()) {
    if (!query && !onlyRecent) return nodes || [];
    const out = [];
    for (const node of nodes || []) {
      if (!node) continue;
      if (node.type === 'folder') {
        const nameMatches = Boolean(query) && String(node.name || '').toLowerCase().includes(query);
        const childQuery = nameMatches ? '' : query;
        const filteredChildren = filterFileTreeNodes(node.children || [], childQuery, onlyRecent, nowMs);
        if (filteredChildren.length > 0) {
          out.push({
            ...node,
            children: filteredChildren,
          });
        }
      } else if (node.type === 'file' && isSafeHttpUrl(node.url)) {
        const matchesQuery = !query || String(node.name || '').toLowerCase().includes(query);
        const matchesRecent = !onlyRecent || isRecentFile(node, nowMs);
        if (matchesQuery && matchesRecent) {
          out.push(node);
        }
      }
    }
    return out;
  }

  function collectAllFolderKeys(courseTrees) {
    const keys = [];
    function walk(nodes, prefix) {
      (nodes || []).forEach((node, idx) => {
        if (node && node.type === 'folder') {
          const fkey = `${prefix}/${idx}`;
          keys.push(fkey);
          walk(node.children || [], fkey);
        }
      });
    }
    for (const ct of courseTrees || []) {
      walk(ct.items || [], ct.course_slug);
    }
    return keys;
  }

  function buildLmsFileDownloadUrl(rawUrl) {
    const clean = typeof rawUrl === 'string' ? rawUrl.trim() : '';
    if (!isSafeHttpUrl(clean)) return '';
    try {
      const parsed = new URL(clean);
      if (
        parsed.hostname.toLowerCase() === 'lms.ut.edu.sa' &&
        !parsed.pathname.toLowerCase().startsWith('/webapps/login')
      ) {
        const targetPath = `${parsed.pathname}${parsed.search}`;
        return `${parsed.origin}/webapps/login/?new_loc=${encodeURIComponent(targetPath)}`;
      }
    } catch (e) {}
    return clean;
  }

  function renderFileTreeNodesHtml(nodes, prefix, forceExpand, nowMs) {
    const rows = [];
    (nodes || []).forEach((node, idx) => {
      if (!node) return;
      if (node.type === 'folder') {
        const fkey = `${prefix}/${idx}`;
        const isCollapsed = !forceExpand && state.collapsedFolders.has(fkey);
        const stats = countTreeStats(node.children || [], nowMs);
        rows.push(`
          <li class="file-tree-branch${isCollapsed ? ' is-collapsed' : ''}">
            <button
              type="button"
              class="file-folder-toggle"
              data-folder-key="${escapeHtml(fkey)}"
              aria-expanded="${String(!isCollapsed)}"
            >
              <svg class="file-folder-chevron" viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m6 8 4 4 4-4"></path>
              </svg>
              <svg class="file-folder-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
              </svg>
              <span class="file-folder-name" dir="auto">${escapeHtml(node.name)}</span>
              <span class="file-folder-count">${stats.files}</span>
            </button>
            <ul class="file-tree-children">
              ${renderFileTreeNodesHtml(node.children || [], fkey, forceExpand, nowMs)}
            </ul>
          </li>
        `);
      } else if (node.type === 'file' && isSafeHttpUrl(node.url)) {
        const fileUrl = buildLmsFileDownloadUrl(node.url);
        const extLabel = getFileExtBadge(node.name);
        const recent = isRecentFile(node, nowMs);
        const dateChip = formatFileModifiedChip(node.modified_iso);
        const badgesHtml =
          recent || dateChip.shortText
            ? `<span class="file-leaf-badges">
                ${recent ? '<span class="file-new-badge" title="Uploaded within the last 7 days">NEW</span>' : ''}
                ${dateChip.shortText ? `<span class="file-date-chip" title="${escapeHtml(dateChip.fullText)}">${escapeHtml(dateChip.shortText)}</span>` : ''}
              </span>`
            : '';
        rows.push(`
          <li class="file-leaf-row">
            <div class="file-leaf-meta">
              <span class="file-ext-badge">${escapeHtml(extLabel)}</span>
              <span class="file-leaf-name" dir="auto">${escapeHtml(node.name)}</span>
              ${badgesHtml}
            </div>
            <a
              class="squishy-btn card-lms-link file-download-btn"
              href="${escapeHtml(fileUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              title="Download from Blackboard: ${escapeHtml(node.name)}"
            >
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              <span>Download</span>
            </a>
          </li>
        `);
      }
    });
    return rows.join('');
  }

  function renderFileCourseCardHtml(courseTree, forceExpand, staggerIndex, nowMs) {
    const accentClass = `accent-${courseTree.accent_index % 6}`;
    const stats = countTreeStats(courseTree.items || [], nowMs);
    return `
      <section class="file-course-card ${accentClass}" style="--stagger: ${Math.min(staggerIndex, 10)}">
        <div class="card-top-row">
          <div class="course-tag">
            <span class="course-bar" aria-hidden="true"></span>
            <div class="course-meta-text">
              <span class="course-code-inline">${escapeHtml(courseTree.course_code)}</span>
              <span class="course-short-inline" dir="auto">${escapeHtml(courseTree.course_short_name)}</span>
            </div>
          </div>
          <span class="posted-pill">${stats.files} file${stats.files === 1 ? '' : 's'}</span>
        </div>

        <div class="file-tree-well">
          <ul class="file-tree-list">
            ${renderFileTreeNodesHtml(courseTree.items || [], courseTree.course_slug, forceExpand, nowMs)}
          </ul>
        </div>

        <div class="card-footer-row">
          <span class="doctor-label" dir="auto">${escapeHtml(courseTree.doctor || 'Course Instructor')}</span>
          <span class="ann-date-full">${stats.folders} folder${stats.folders === 1 ? '' : 's'}</span>
        </div>
      </section>
    `;
  }

  function renderFilesView() {
    els.upcomingSection.classList.add('is-hidden');
    els.upcomingGrid.innerHTML = '';
    els.pastSection.classList.add('is-hidden');
    els.pastGrid.innerHTML = '';
    els.announcementsSection.classList.add('is-hidden');
    els.announcementsGrid.innerHTML = '';
    els.examsSection.classList.add('is-hidden');
    els.examsGrid.innerHTML = '';
    if (els.scheduleSection) {
      els.scheduleSection.classList.add('is-hidden');
      els.scheduleGrid.innerHTML = '';
    }

    if (state.filesError) {
      els.filesSection.classList.add('is-hidden');
      els.filesGrid.innerHTML = '';
      els.emptyState.classList.add('is-hidden');
      els.errorState.classList.remove('is-hidden');
      els.errorTitle.textContent = 'Could not load course files';
      els.errorMessage.textContent = state.filesError;
      return;
    }

    els.errorState.classList.add('is-hidden');
    const nowMs = Date.now();
    const query = state.searchQuery.trim().toLowerCase();
    const forceExpand = Boolean(query || state.onlyRecentFiles);

    let allRecentCount = 0;
    const queryMatchedTrees = [];
    const chipCountItems = [];
    for (const ct of state.fileTrees) {
      const courseStats = countTreeStats(ct.items || [], nowMs);
      allRecentCount += courseStats.recent;
      const courseText = `${ct.course_code} ${ct.course_short_name} ${ct.course_full_name} ${ct.doctor}`.toLowerCase();
      const courseMatches = Boolean(query) && courseText.includes(query);
      const matchedItems = filterFileTreeNodes(
        ct.items || [],
        courseMatches ? '' : query,
        state.onlyRecentFiles,
        nowMs
      );
      const stats = countTreeStats(matchedItems, nowMs);
      if (stats.files > 0) {
        queryMatchedTrees.push({
          ...ct,
          items: matchedItems,
          _stats: stats,
        });
        for (let i = 0; i < stats.files; i += 1) {
          chipCountItems.push({ course_slug: ct.course_slug });
        }
      }
    }

    if (els.recentFilesBtnCount) {
      els.recentFilesBtnCount.textContent = String(allRecentCount);
    }

    renderCourseChips(chipCountItems);

    const filteredTrees = queryMatchedTrees.filter(
      (ct) => !state.selectedCourse || ct.course_slug === state.selectedCourse
    );

    let totalFiles = 0;
    let totalFolders = 0;
    for (const ct of filteredTrees) {
      totalFiles += ct._stats.files;
      totalFolders += ct._stats.folders;
    }

    els.statUpcoming.textContent = String(totalFiles);
    els.statSoon.textContent = String(totalFolders);
    els.statPast.textContent = String(filteredTrees.length);

    if (els.btnToggleFolders) {
      const allFolderKeys = collectAllFolderKeys(filteredTrees);
      els.btnToggleFolders.classList.toggle('is-hidden', forceExpand || allFolderKeys.length === 0);
      const allCollapsed = allFolderKeys.length > 0 && allFolderKeys.every((k) => state.collapsedFolders.has(k));
      els.btnToggleFolders.textContent = allCollapsed ? 'Expand All' : 'Collapse All';
    }

    if (filteredTrees.length > 0) {
      els.filesSection.classList.remove('is-hidden');
      els.filesCountBadge.textContent = `${totalFiles} file${totalFiles === 1 ? '' : 's'}`;
      els.filesGrid.innerHTML = filteredTrees
        .map((ct, idx) => renderFileCourseCardHtml(ct, forceExpand, idx, nowMs))
        .join('');
      els.emptyState.classList.add('is-hidden');
    } else {
      els.filesSection.classList.add('is-hidden');
      els.filesGrid.innerHTML = '';
      const hasFilters = Boolean(state.selectedCourse || query || state.onlyRecentFiles);
      els.emptyState.classList.remove('is-hidden');
      els.emptyTitle.textContent = 'No matching course files';
      els.btnResetFilters.classList.toggle('is-hidden', !hasFilters);
      els.emptyDesc.textContent = state.onlyRecentFiles
        ? 'No files were uploaded in the last 7 days for this selection.'
        : hasFilters
          ? 'No Blackboard files match the selected course or search filter.'
          : 'No course files are currently synced from Blackboard.';
    }
  }

  function describeWeeklyClass(item, nowMs) {
    // AST is UTC+3 year-round (no DST)
    const AST_OFFSET_MS = 3 * HOUR_MS;
    const astNow = new Date(nowMs + AST_OFFSET_MS);
    const todayDow = astNow.getUTCDay();
    const startSec = item.start_hour * 3600 + item.start_minute * 60;
    const endSec = item.end_hour * 3600 + item.end_minute * 60;
    const nowSec =
      astNow.getUTCHours() * 3600 + astNow.getUTCMinutes() * 60 + astNow.getUTCSeconds();

    let dayDiff = (item.day_of_week - todayDow + 7) % 7;
    if (dayDiff === 0 && nowSec < endSec) {
      if (nowSec >= startSec) {
        const remSec = endSec - nowSec;
        const h = Math.floor(remSec / 3600);
        const m = Math.floor((remSec % 3600) / 60);
        const s = remSec % 60;
        const hwTimeStr = `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
        return {
          isToday: true,
          inClass: true,
          isHwActive: true,
          isHwCritical: remSec < 3600,
          hwTimeStr,
          hwTag: 'ENDS IN',
          sortMs: 0,
          countdown: `Ends in ${hwTimeStr}`,
          urgencyClass: 'urgency-normal',
          urgencyLabel: 'In Class',
        };
      }
      const remSec = startSec - nowSec;
      const h = Math.floor(remSec / 3600);
      const m = Math.floor((remSec % 3600) / 60);
      const s = remSec % 60;
      const hwTimeStr = `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
      return {
        isToday: true,
        inClass: false,
        isHwActive: true,
        isHwCritical: remSec < 3600,
        hwTimeStr,
        hwTag: 'STARTS IN',
        sortMs: remSec * 1000,
        countdown: `Starts in ${hwTimeStr}`,
        urgencyClass: 'urgency-soon',
        urgencyLabel: 'Today',
      };
    }

    if (dayDiff === 0) {
      dayDiff = 7;
    }
    const secUntilStart = dayDiff * 86400 + (startSec - nowSec);
    const d = Math.floor(secUntilStart / 86400);
    const h = Math.floor((secUntilStart % 86400) / 3600);
    const m = Math.floor((secUntilStart % 3600) / 60);
    const s = secUntilStart % 60;
    const isHwActive = secUntilStart < 86400;
    const hwTimeStr = isHwActive ? `${pad2(h)}:${pad2(m)}:${pad2(s)}` : '';
    const countdown = isHwActive ? `Starts in ${hwTimeStr}` : `In ${d}d ${h}h`;
    return {
      isToday: false,
      inClass: false,
      isHwActive,
      isHwCritical: isHwActive && secUntilStart < 3600,
      hwTimeStr,
      hwTag: isHwActive ? 'STARTS IN' : '',
      sortMs: secUntilStart * 1000,
      countdown,
      urgencyClass: dayDiff === 1 ? 'urgency-soon' : 'urgency-normal',
      urgencyLabel: dayDiff === 1 ? 'Tomorrow' : 'Weekly',
    };
  }

  function matchesScheduleSearch(item, query) {
    if (!query) return true;
    const haystack = [
      item.course_code,
      item.course_short_name,
      item.course_full_name,
      item.doctor,
      item.day_name,
      item.room,
      item.section,
      item.time_range,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  }

  function renderScheduleCardHtml(item, nowMs, staggerIndex) {
    const timing = describeWeeklyClass(item, nowMs);
    const accentClass = `accent-${item.accent_index % 6}`;
    return `
      <article
        class="deadline-card schedule-card subject-row-card ${accentClass}"
        style="--stagger: ${Math.min(staggerIndex, 10)}"
        data-schedule-id="${escapeHtml(item.id)}"
      >
        <div class="subject-row-main">
          <div class="course-tag">
            <span class="course-bar" aria-hidden="true"></span>
            <div class="course-meta-text">
              <span class="course-code-inline">${escapeHtml(item.course_code)}</span>
              <span class="course-short-inline" dir="auto">${escapeHtml(item.course_short_name)}</span>
            </div>
          </div>
          <div class="subject-row-submeta">
            <span class="doctor-label" dir="auto">${escapeHtml(item.doctor)}</span>
            <span class="subject-row-dot" aria-hidden="true">·</span>
            <span class="ann-date-full">Section ${escapeHtml(item.section)} · ${item.credits}h</span>
          </div>
        </div>

        <div class="subject-row-center">
          <h3 class="subject-row-title" dir="auto">${escapeHtml(item.day_name)}</h3>
          <span class="urgency-pill ${timing.urgencyClass}">
            <span class="urgency-dot" aria-hidden="true"></span>
            <span class="js-sched-label">${escapeHtml(timing.urgencyLabel)}</span>
          </span>
        </div>

        <div class="card-lcd subject-row-lcd${timing.isHwActive ? ' is-hw-active' : ''}${timing.isHwCritical ? ' is-hw-critical' : ''}">
          <div class="lcd-countdown-row">
            <span class="lcd-countdown js-sched-countdown">${renderCountdownHtml(timing, nowMs)}</span>
            <span class="lcd-retention">Room ${escapeHtml(item.room)}</span>
          </div>
          <div class="lcd-datetime">${escapeHtml(item.time_range)} AST</div>
        </div>
      </article>
    `;
  }

  function renderScheduleView() {
    els.upcomingSection.classList.add('is-hidden');
    els.upcomingGrid.innerHTML = '';
    els.pastSection.classList.add('is-hidden');
    els.pastGrid.innerHTML = '';
    els.announcementsSection.classList.add('is-hidden');
    els.announcementsGrid.innerHTML = '';
    els.examsSection.classList.add('is-hidden');
    els.examsGrid.innerHTML = '';
    els.filesSection.classList.add('is-hidden');
    els.filesGrid.innerHTML = '';
    els.errorState.classList.add('is-hidden');

    const nowMs = Date.now();
    const query = state.searchQuery.trim().toLowerCase();
    const queryMatched = state.weeklySchedule.filter((item) => matchesScheduleSearch(item, query));
    renderCourseChips(queryMatched);

    const filtered = queryMatched
      .filter((item) => !state.selectedCourse || item.course_slug === state.selectedCourse)
      .map((item) => ({ item, timing: describeWeeklyClass(item, nowMs) }))
      .sort((a, b) => a.timing.sortMs - b.timing.sortMs)
      .map((entry) => entry.item);

    const todayCount = filtered.filter((item) => describeWeeklyClass(item, nowMs).isToday).length;
    const totalCredits = filtered.reduce((acc, item) => acc + (item.credits || 0), 0);

    els.statUpcoming.textContent = String(filtered.length);
    els.statSoon.textContent = String(todayCount);
    els.statPast.textContent = String(totalCredits);

    if (filtered.length > 0) {
      els.scheduleSection.classList.remove('is-hidden');
      els.scheduleCountBadge.textContent = `${filtered.length} class${filtered.length === 1 ? '' : 'es'}`;
      els.scheduleGrid.innerHTML = filtered
        .map((item, idx) => renderScheduleCardHtml(item, nowMs, idx))
        .join('');
      els.emptyState.classList.add('is-hidden');
    } else {
      els.scheduleSection.classList.add('is-hidden');
      els.scheduleGrid.innerHTML = '';
      const hasFilters = Boolean(state.selectedCourse || query);
      els.emptyState.classList.remove('is-hidden');
      els.emptyTitle.textContent = 'No matching classes';
      els.btnResetFilters.classList.toggle('is-hidden', !hasFilters);
      els.emptyDesc.textContent = hasFilters
        ? 'No scheduled classes match the selected course or search filter.'
        : 'No weekly classes are configured.';
    }
  }

  function renderAll() {
    updateFeedMetaChrome();
    if (state.activeView === 'announcements') {
      renderAnnouncementsView();
    } else if (state.activeView === 'final-exams') {
      renderFinalExamsView();
    } else if (state.activeView === 'files') {
      renderFilesView();
    } else if (state.activeView === 'schedule') {
      renderScheduleView();
    } else {
      renderDeadlinesView();
    }
    els.btnClearSearch.classList.toggle('is-hidden', !state.searchQuery);
  }

  /* Lightweight 1-second ticker that updates deadline & final exam countdowns in-place */
  function tickCountdowns() {
    if (state.activeView === 'deadlines' || state.activeView === 'final-exams') {
      const nowMs = Date.now();
      const cards = document.querySelectorAll('.deadline-card');
      let needsStructuralReflow = false;

      for (const card of cards) {
        const dueMs = Number(card.dataset.dueMs);
        const wasPast = card.classList.contains('is-past');
        const age = nowMs - dueMs;

        if (state.activeView === 'deadlines' && age > PAST_DUE_WINDOW_MS) {
          needsStructuralReflow = true;
          continue;
        }

        const timing = describeTiming(dueMs, nowMs);
        if (timing.isPast !== wasPast) {
          needsStructuralReflow = true;
          continue;
        }

        syncCardLcdDisplay(card, timing, nowMs, '.js-countdown');

        const retEl = card.querySelector('.js-retention');
        if (retEl) retEl.textContent = timing.retentionText;

        const pill = card.querySelector('.urgency-pill');
        if (pill && !pill.classList.contains(timing.urgencyClass)) {
          pill.className = `urgency-pill ${timing.urgencyClass}`;
          const label = pill.querySelector('.js-urgency-label');
          if (label) label.textContent = timing.urgencyLabel;
        }
      }

      if (needsStructuralReflow) {
        renderAll();
        return;
      }
    } else if (state.activeView === 'schedule') {
      const nowMs = Date.now();
      const cards = document.querySelectorAll('.schedule-card');
      for (const card of cards) {
        const sid = card.dataset.scheduleId;
        const item = state.weeklySchedule.find((s) => s.id === sid);
        if (!item) continue;
        const timing = describeWeeklyClass(item, nowMs);
        syncCardLcdDisplay(card, timing, nowMs, '.js-sched-countdown');
        const lblEl = card.querySelector('.js-sched-label');
        if (lblEl) lblEl.textContent = timing.urgencyLabel;
        const pill = card.querySelector('.urgency-pill');
        if (pill && !pill.classList.contains(timing.urgencyClass)) {
          pill.className = `urgency-pill ${timing.urgencyClass}`;
        }
      }
    }

    const genAt = getActiveGeneratedAt();
    if (genAt && !els.syncStatus.classList.contains('is-error')) {
      els.syncText.textContent = formatRelativeUpdated(genAt);
    }
  }

  /* ------------------------------------------------------------------------
     Feed Fetching (Deadlines + Announcements in parallel)
     ------------------------------------------------------------------------ */
  function mergeCourses(...courseLists) {
    const bySlug = new Map();
    for (const list of courseLists) {
      for (const c of list || []) {
        if (c && c.slug && !bySlug.has(c.slug)) {
          bySlug.set(c.slug, c);
        }
      }
    }
    return Array.from(bySlug.values()).sort((a, b) => (a.accent_index || 0) - (b.accent_index || 0));
  }

  async function fetchJsonFeed(path) {
    const cacheBuster = Math.floor(Date.now() / 60000);
    const resp = await fetch(`${path}?t=${cacheBuster}`, { cache: 'no-store' });
    if (!resp.ok) {
      throw new Error(`Feed returned HTTP ${resp.status}`);
    }
    return resp.json();
  }

  async function loadFeed() {
    els.loadingState.classList.remove('is-hidden');
    els.errorState.classList.add('is-hidden');
    els.syncStatus.classList.remove('is-error');
    els.syncText.textContent = 'Loading feed…';

    const [dlRes, annRes, filesRes] = await Promise.allSettled([
      fetchJsonFeed('./deadlines.json'),
      fetchJsonFeed('./announcements.json'),
      fetchJsonFeed('./files.json'),
    ]);

    let dlCourses = [];
    let annCourses = [];
    let filesCourses = [];

    if (dlRes.status === 'fulfilled') {
      const data = dlRes.value || {};
      dlCourses = Array.isArray(data.courses) ? data.courses : [];
      const rawDeadlines = Array.isArray(data.deadlines) ? data.deadlines : [];
      const parsedDeadlines = [];
      for (const item of rawDeadlines) {
        const dueMs = Date.parse(item.due_iso);
        if (Number.isNaN(dueMs)) continue;
        parsedDeadlines.push({
          id: String(item.id || `${item.course_slug}-${item.title}-${item.due_iso}`),
          title: String(item.title || 'Untitled Deadline'),
          course_slug: String(item.course_slug || 'course'),
          course_code: String(item.course_code || 'COURSE'),
          course_short_name: String(item.course_short_name || item.course_full_name || 'Course'),
          course_full_name: String(item.course_full_name || item.course_short_name || 'Course'),
          doctor: String(item.doctor || ''),
          due_iso: String(item.due_iso),
          dueMs,
          accent_index: Number.isFinite(Number(item.accent_index)) ? Number(item.accent_index) : 0,
          lms_url: isSafeHttpUrl(item.lms_url) ? item.lms_url.trim() : '',
        });
      }
      state.deadlines = parsedDeadlines;
      state.deadlinesGeneratedAt = data.generated_at || null;
      state.deadlinesRetentionDays = Number(data.past_due_retention_days) || 5;
      state.deadlinesError = null;
    } else {
      state.deadlinesError =
        (dlRes.reason && dlRes.reason.message) || 'Could not fetch deadlines.json';
    }

    if (annRes.status === 'fulfilled') {
      const data = annRes.value || {};
      annCourses = Array.isArray(data.courses) ? data.courses : [];
      const rawAnns = Array.isArray(data.announcements) ? data.announcements : [];
      const parsedAnns = [];
      for (const item of rawAnns) {
        const parsedMs = item.posted_iso ? Date.parse(item.posted_iso) : NaN;
        parsedAnns.push({
          id: String(item.id || `${item.course_slug}-${item.title}-${item.posted_iso || ''}`),
          title: String(item.title || 'Course Announcement'),
          body: String(item.body || ''),
          course_slug: String(item.course_slug || 'course'),
          course_code: String(item.course_code || 'COURSE'),
          course_short_name: String(item.course_short_name || item.course_full_name || 'Course'),
          course_full_name: String(item.course_full_name || item.course_short_name || 'Course'),
          doctor: String(item.doctor || ''),
          posted_iso: String(item.posted_iso || ''),
          postedMs: Number.isNaN(parsedMs) ? NaN : parsedMs,
          accent_index: Number.isFinite(Number(item.accent_index)) ? Number(item.accent_index) : 0,
          kind: item.kind === 'course_message' ? 'course_message' : 'announcement',
          links: Array.isArray(item.links) ? item.links : [],
          attachments: Array.isArray(item.attachments) ? item.attachments : [],
        });
      }
      state.announcements = parsedAnns;
      state.announcementsGeneratedAt = data.generated_at || null;
      state.announcementsError = null;
    } else {
      state.announcementsError =
        (annRes.reason && annRes.reason.message) || 'Could not fetch announcements.json';
    }

    if (filesRes.status === 'fulfilled') {
      const data = filesRes.value || {};
      filesCourses = Array.isArray(data.courses) ? data.courses : [];
      state.fileTrees = Array.isArray(data.course_trees) ? data.course_trees : [];
      state.filesGeneratedAt = data.generated_at || null;
      state.filesError = null;
    } else {
      state.fileTrees = [];
      state.filesError =
        (filesRes.reason && filesRes.reason.message) || 'Could not fetch files.json';
    }

    state.courses = mergeCourses(dlCourses, annCourses, filesCourses);
    els.loadingState.classList.add('is-hidden');
    renderAll();
  }

  /* ------------------------------------------------------------------------
     Event Wiring
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Title Pull-Down Switcher
    els.btnViewMenu.addEventListener('click', (e) => {
      e.stopPropagation();
      setViewMenuOpen(!state.viewMenuOpen);
    });

    els.viewMenuList.addEventListener('click', (e) => {
      const opt = e.target.closest('.title-dropdown-option');
      if (!opt) return;
      setActiveView(opt.dataset.view);
    });

    els.viewSwitcher.addEventListener('keydown', (e) => {
      const options = Array.from(els.viewMenuList.querySelectorAll('.title-dropdown-option'));
      if (e.key === 'Escape' && state.viewMenuOpen) {
        e.preventDefault();
        setViewMenuOpen(false);
        els.btnViewMenu.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!state.viewMenuOpen) {
          setViewMenuOpen(true);
          options[0]?.focus();
        } else {
          const idx = options.indexOf(document.activeElement);
          options[(idx + 1) % options.length]?.focus();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!state.viewMenuOpen) {
          setViewMenuOpen(true);
          options[options.length - 1]?.focus();
        } else {
          const idx = options.indexOf(document.activeElement);
          options[(idx - 1 + options.length) % options.length]?.focus();
        }
      }
    });

    document.addEventListener('click', (e) => {
      if (state.viewMenuOpen && !els.viewSwitcher.contains(e.target)) {
        setViewMenuOpen(false);
      }
    });

    window.addEventListener('hashchange', () => {
      const next = parseViewFromHash();
      if (next !== state.activeView) {
        setActiveView(next, false);
      }
    });

    els.btnPastDue.addEventListener('click', () => {
      state.showPastDue = !state.showPastDue;
      els.btnPastDue.classList.toggle('is-active', state.showPastDue);
      els.btnPastDue.setAttribute('aria-pressed', String(state.showPastDue));
      renderAll();
    });

    if (els.btnRecentFiles) {
      els.btnRecentFiles.addEventListener('click', () => {
        state.onlyRecentFiles = !state.onlyRecentFiles;
        els.btnRecentFiles.classList.toggle('is-active', state.onlyRecentFiles);
        els.btnRecentFiles.setAttribute('aria-pressed', String(state.onlyRecentFiles));
        renderAll();
      });
    }

    els.btnTheme.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    els.btnExportAll.addEventListener('click', () => {
      const nowMs = Date.now();
      const query = state.searchQuery.trim().toLowerCase();
      const suffix = state.selectedCourse || 'all-courses';

      if (state.activeView === 'final-exams') {
        const filteredExams = state.finalExams
          .filter((item) => {
            if (state.selectedCourse && item.course_slug !== state.selectedCourse) return false;
            return matchesFinalExamSearch(item, query);
          })
          .sort((a, b) => a.dueMs - b.dueMs);
        downloadIcs(filteredExams, `lms-final-exams-${suffix}.ics`);
        return;
      }

      const filteredUpcoming = getActiveWindowItems(nowMs)
        .filter((item) => {
          if (item.dueMs < nowMs) return false;
          if (state.selectedCourse && item.course_slug !== state.selectedCourse) return false;
          return matchesDeadlineSearch(item, query);
        })
        .sort((a, b) => a.dueMs - b.dueMs);
      downloadIcs(filteredUpcoming, `lms-deadlines-${suffix}.ics`);
    });

    els.searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderAll();
    });

    els.btnClearSearch.addEventListener('click', () => {
      state.searchQuery = '';
      els.searchInput.value = '';
      els.searchInput.focus();
      renderAll();
    });

    els.btnResetFilters.addEventListener('click', () => {
      state.selectedCourse = null;
      state.searchQuery = '';
      state.showPastDue = true;
      state.onlyRecentFiles = false;
      els.searchInput.value = '';
      els.btnPastDue.classList.add('is-active');
      els.btnPastDue.setAttribute('aria-pressed', 'true');
      if (els.btnRecentFiles) {
        els.btnRecentFiles.classList.remove('is-active');
        els.btnRecentFiles.setAttribute('aria-pressed', 'false');
      }
      renderAll();
    });

    els.btnRetry.addEventListener('click', () => {
      loadFeed();
    });

    if (els.filesGrid) {
      els.filesGrid.addEventListener('click', (e) => {
        const toggle = e.target.closest('.file-folder-toggle');
        if (!toggle) return;
        const fkey = toggle.dataset.folderKey;
        if (!fkey) return;
        const branch = toggle.closest('.file-tree-branch');
        if (state.collapsedFolders.has(fkey)) {
          state.collapsedFolders.delete(fkey);
          if (branch) branch.classList.remove('is-collapsed');
          toggle.setAttribute('aria-expanded', 'true');
        } else {
          state.collapsedFolders.add(fkey);
          if (branch) branch.classList.add('is-collapsed');
          toggle.setAttribute('aria-expanded', 'false');
        }
        if (els.btnToggleFolders) {
          const visibleKeys = Array.from(els.filesGrid.querySelectorAll('.file-folder-toggle')).map(
            (btn) => btn.dataset.folderKey
          );
          const allCollapsed = visibleKeys.length > 0 && visibleKeys.every((k) => state.collapsedFolders.has(k));
          els.btnToggleFolders.textContent = allCollapsed ? 'Expand All' : 'Collapse All';
        }
      });
    }

    if (els.btnToggleFolders) {
      els.btnToggleFolders.addEventListener('click', () => {
        const query = state.searchQuery.trim().toLowerCase();
        if (query) return;
        const visibleKeys = Array.from(els.filesGrid.querySelectorAll('.file-folder-toggle'))
          .map((btn) => btn.dataset.folderKey)
          .filter(Boolean);
        if (!visibleKeys.length) return;
        const allCollapsed = visibleKeys.every((k) => state.collapsedFolders.has(k));
        if (allCollapsed) {
          for (const k of visibleKeys) state.collapsedFolders.delete(k);
        } else {
          for (const k of visibleKeys) state.collapsedFolders.add(k);
        }
        renderFilesView();
      });
    }

    // Course Filter Chip clicks (delegated)
    els.courseRack.addEventListener('click', (e) => {
      const chip = e.target.closest('.course-chip');
      if (!chip) return;
      const slug = chip.dataset.course || '';
      if (!slug || state.selectedCourse === slug) {
        state.selectedCourse = null;
      } else {
        state.selectedCourse = slug;
      }
      renderAll();
    });

    // Clicking an announcement card opens it in the foreground modal
    els.announcementsGrid.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      const card = e.target.closest('.announcement-card');
      if (!card) return;
      openAnnouncementModal(card.dataset.announcementId, card);
    });

    els.announcementsGrid.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (e.target.closest('a')) return;
      const card = e.target.closest('.announcement-card');
      if (!card) return;
      e.preventDefault();
      openAnnouncementModal(card.dataset.announcementId, card);
    });

    els.btnCloseModal.addEventListener('click', () => {
      closeAnnouncementModal();
    });

    els.annModal.addEventListener('click', (e) => {
      if (e.target === els.annModal) {
        closeAnnouncementModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.openAnnouncementId) {
        e.preventDefault();
        closeAnnouncementModal();
      } else if (e.key === 'Escape' && els.installModal && !els.installModal.classList.contains('is-hidden')) {
        e.preventDefault();
        closeInstallModal();
      }
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (state.activeView !== 'announcements') return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(measureTruncatedAnnouncements, 120);
    });
  }

  let deferredInstallPrompt = null;

  function isRunningStandalone() {
    return (
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
  }

  function isMobileDevice() {
    const ua = navigator.userAgent || '';
    const touchMac = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || touchMac;
  }

  function isIosDevice() {
    const ua = navigator.userAgent || '';
    const touchMac = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    return /iPhone|iPad|iPod/i.test(ua) || touchMac;
  }

  function updateInstallButtonVisibility() {
    if (!els.btnInstallApp) return;
    if (isRunningStandalone()) {
      els.btnInstallApp.classList.add('is-hidden');
      return;
    }
    const shouldShow = Boolean(deferredInstallPrompt) || isMobileDevice();
    els.btnInstallApp.classList.toggle('is-hidden', !shouldShow);
  }

  function openInstallModal() {
    if (!els.installModal || !els.installModalSteps) return;
    const steps = isIosDevice()
      ? [
          'Tap the <strong>Share</strong> button (square with up arrow) in Safari.',
          'Scroll down and tap <strong>Add to Home Screen</strong>.',
          'Tap <strong>Add</strong> in the top-right corner.',
        ]
      : [
          'Open your browser menu (<strong>⋮</strong> or <strong>⋯</strong>).',
          'Tap <strong>Add to Home screen</strong> or <strong>Install app</strong>.',
          'Confirm to pin <strong>LMS Board</strong> to your home screen.',
        ];
    els.installModalSteps.innerHTML = steps
      .map(
        (txt, i) => `
          <div class="install-step-row">
            <span class="install-step-num">${i + 1}</span>
            <span>${txt}</span>
          </div>
        `
      )
      .join('');
    els.installModal.classList.remove('is-hidden');
    document.body.classList.add('modal-open');
    els.btnCloseInstallModal?.focus();
  }

  function closeInstallModal() {
    if (!els.installModal || els.installModal.classList.contains('is-hidden')) return;
    els.installModal.classList.add('is-hidden');
    document.body.classList.remove('modal-open');
  }

  function initPwaInstall() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      updateInstallButtonVisibility();
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      updateInstallButtonVisibility();
      closeInstallModal();
    });

    updateInstallButtonVisibility();

    if (els.btnInstallApp) {
      els.btnInstallApp.addEventListener('click', async () => {
        if (deferredInstallPrompt) {
          try {
            deferredInstallPrompt.prompt();
            const choice = await deferredInstallPrompt.userChoice;
            if (choice && choice.outcome === 'accepted') {
              deferredInstallPrompt = null;
            }
          } catch (err) {}
          updateInstallButtonVisibility();
          return;
        }
        openInstallModal();
      });
    }

    els.btnCloseInstallModal?.addEventListener('click', closeInstallModal);
    els.installModal?.addEventListener('click', (e) => {
      if (e.target === els.installModal) closeInstallModal();
    });
  }

  function init() {
    loadPreferences();
    state.activeView = parseViewFromHash();
    syncViewChrome();
    bindEvents();
    initPwaInstall();
    loadFeed();
    setInterval(tickCountdowns, 1000);
  }

  init();
})();
