(() => {
  'use strict';

  const AST_TIMEZONE = 'Asia/Riyadh';
  const DAY_MS = 24 * 60 * 60 * 1000;
  const HOUR_MS = 60 * 60 * 1000;
  const MIN_MS = 60 * 1000;
  const PAST_DUE_WINDOW_MS = 5 * DAY_MS;
  const WEEK_MS = 7 * DAY_MS;
  const RECENT_FILE_WINDOW_MS = 5 * DAY_MS;
  const FLAGGED_BANNER_WINDOW_MS = 14 * DAY_MS;
  const HEARTBEAT_GIST_URL =
    'https://gist.githubusercontent.com/7adel32/1fe89feb5d0592812b2b6fea91910980/raw/heartbeat.json';
  const HEARTBEAT_OFFLINE_THRESHOLD_MS = HOUR_MS;
  const AUTO_REFRESH_INTERVAL_MS = 20 * MIN_MS;
  const AUTO_REFRESH_CHECK_MS = MIN_MS;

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
      location: '',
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
      location: '',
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
      location: '',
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
    lang: 'en', // 'en' | 'ar'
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
    lastCheckedAt: null,
    deadlinesRetentionDays: 5,
    deadlinesError: null,
    announcementsError: null,
    filesError: null,
    deadlinesCached: false,
    announcementsCached: false,
    filesCached: false,
    selectedCourse: null, // null = All Courses
    showPastDue: true,
    flaggedOnly: false,
    onlyRecentFiles: false,
    searchQuery: '',
    collapsedFolders: new Set(),
    openAnnouncementId: null,
    lastFocusedCard: null,
  };

  function arUnit(n, one, two, few, many, singular = one) {
    if (n === 0) return `0 ${singular}`;
    if (n === 1) return one;
    if (n === 2) return two;
    const mod100 = n % 100;
    if (mod100 >= 3 && mod100 <= 10) return `${n} ${few}`;
    if (mod100 >= 11) return `${n} ${many}`;
    return `${n} ${singular}`;
  }

  function arDays(d) {
    return arUnit(d, 'يوم', 'يومين', 'أيام', 'يوماً');
  }

  function arHours(h) {
    return arUnit(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة');
  }

  function arMins(m) {
    return arUnit(m, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة');
  }

  function arDayHour(d, h) {
    if (d <= 0 && h <= 0) return 'أقل من ساعة';
    if (d > 0 && h <= 0) return arDays(d);
    if (d <= 0 && h > 0) return arHours(h);
    return `${arDays(d)} و${arHours(h)}`;
  }

  function arHourMin(h, m) {
    if (h <= 0) return arMins(m);
    if (m <= 0) return arHours(h);
    return `${arHours(h)} و${arMins(m)}`;
  }

  const I18N = {
    en: {
      titlePrefix: 'Course',
      viewDeadlines: 'Deadlines',
      viewAnnouncements: 'Announcements',
      viewExams: 'Final Exams',
      viewFiles: 'Files',
      viewSchedule: 'Schedule',
      pageTitleDeadlines: 'Course Deadlines — LMS Board',
      pageTitleAnnouncements: 'Course Announcements — LMS Board',
      pageTitleExams: 'Course Final Exams — LMS Board',
      pageTitleFiles: 'Course Files — LMS Board',
      pageTitleSchedule: 'Weekly Schedule — LMS Board',
      pastDueBtn: (days) => `Past Due (${days}d)`,
      pastDueTitle: (days) => `Toggle past-due items kept for ${days} days`,
      flaggedBtn: 'Quiz / Exam',
      flaggedBtnTitle: 'Show only announcements mentioning quizzes or exams',
      recentFilesBtn: 'New (5d)',
      recentFilesTitle: 'Show only files uploaded in the last 5 days',
      langBadge: 'AR',
      langLabel: 'عربي',
      langTitle: 'Switch to Arabic (العربية)',
      darkMode: 'Dark Mode',
      lightMode: 'Light Mode',
      themeTitle: 'Switch between Light Mode and Dark Mode',
      exportIcs: 'Export .ics',
      exportTitle: 'Download .ics calendar file for currently filtered upcoming deadlines',
      addToHome: 'Add to Home',
      addToHomeTitle: 'Add LMS Board shortcut to your home screen',
      filterLabel: 'FILTER',
      allCourses: 'All Courses',
      clearSearch: 'Clear',
      retryFeed: 'Retry Feed',
      resetFilters: 'Reset Filters',
      collapseAll: 'Collapse All',
      expandAll: 'Expand All',
      loadingFeed: 'Loading feed…',
      feedOffline: 'Offline',
      offlineCached: 'Offline',
      offlineCachedWithTime: (rel) => `Offline · ${rel}`,
      fixedSchedule: 'Fixed schedule',
      termBadge: 'Term 1 · 1448/1449',
      upToDate: 'Up to date',
      updatedJustNow: 'Updated just now',
      updatedMinAgo: (m) => `Updated ${m}m ago`,
      updatedHrAgo: (h) => `Updated ${h}h ago`,
      updatedDayAgo: (d) => `Updated ${d}d ago`,
      lastSyncJustNow: 'Last sync just now',
      lastSyncMinAgo: (m) => `Last sync ${m}m ago`,
      syncOfflineHr: (h) => `Offline for ${h}h`,
      syncOfflineDay: (d) => `Offline for ${d}d`,
      statUpcoming: 'UPCOMING',
      statUpcomingSub: 'active',
      statSoon: 'DUE ≤ 48H',
      statSoonSub: 'priority',
      statPast: (days) => `PAST DUE ≤ ${days}D`,
      statPastSub: 'retained',
      statAnnTotal: 'TOTAL',
      statAnnTotalSub: 'posted',
      statAnnWeek: 'THIS WEEK',
      statAnnWeekSub: '≤ 7 days',
      statAnnCourses: 'COURSES',
      statAnnCoursesSub: 'active',
      statExams: 'EXAMS',
      statExamsSub: 'scheduled',
      statExamsUpcoming: 'UPCOMING',
      statExamsUpcomingSub: 'remaining',
      statExamsCourses: 'COURSES',
      statExamsCoursesSub: 'covered',
      statFiles: 'FILES',
      statFilesSub: 'available',
      statFolders: 'FOLDERS',
      statFoldersSub: 'sections',
      statFilesCourses: 'COURSES',
      statFilesCoursesSub: 'active',
      statClasses: 'CLASSES',
      statClassesSub: 'weekly',
      statToday: 'TODAY',
      statTodaySub: 'sessions',
      statCredits: 'CREDITS',
      statCreditsSub: 'hours',
      searchDeadlinesLabel: 'Filter deadlines by title, course, or instructor',
      searchDeadlinesPlaceholder: 'Filter by task, course code, or instructor…',
      searchAnnsLabel: 'Search announcements by title, body, course, or lecturer',
      searchAnnsPlaceholder: 'Search announcements by title, body, course, or lecturer…',
      searchExamsLabel: 'Filter final exams by course, date, or instructor',
      searchExamsPlaceholder: 'Filter final exams by course, date, or instructor…',
      searchFilesLabel: 'Filter files by filename, folder, course, or instructor',
      searchFilesPlaceholder: 'Filter files by name, folder, course, or instructor…',
      searchScheduleLabel: 'Filter weekly schedule by course, day, room, or instructor',
      searchSchedulePlaceholder: 'Filter schedule by course, day, room, or instructor…',
      upcomingHeading: 'Upcoming Deadlines',
      pastHeading: 'Recently Past Due',
      keptDays: (days) => `Kept ${days} Days`,
      announcementsHeading: 'Lecturer Announcements',
      flaggedBannerHeading: 'Quizzes & Exams in Announcements',
      flaggedBannerViewAll: 'View all',
      examsHeading: 'Final Exams',
      filesHeading: 'Course Files',
      scheduleHeading: 'Weekly Class Schedule',
      itemCount: (n) => `${n} item${n === 1 ? '' : 's'}`,
      postCount: (n) => `${n} post${n === 1 ? '' : 's'}`,
      examCount: (n) => `${n} exam${n === 1 ? '' : 's'}`,
      fileCount: (n) => `${n} file${n === 1 ? '' : 's'}`,
      folderCount: (n) => `${n} folder${n === 1 ? '' : 's'}`,
      classCount: (n) => `${n} class${n === 1 ? '' : 'es'}`,
      urgencyUrgent: 'Due < 24h',
      urgencySoon: 'Due Soon',
      urgencyNormal: 'Scheduled',
      urgencyPast: 'Past Due',
      hwTagLeft: 'LEFT',
      hwTagEndsIn: 'ENDS IN',
      countdownLeft: (str) => `${str} left`,
      countdownDaysHours: (d, h) => `${d}d ${h}h left`,
      schedEndsIn: (str) => `Ends in ${str}`,
      schedInDaysHours: (d, h) => `In ${d}d ${h}h`,
      schedInClass: 'In Class',
      schedToday: 'Today',
      schedTomorrow: 'Tomorrow',
      schedWeekly: 'Weekly',
      dayNames: {
        Sunday: 'Sunday',
        Monday: 'Monday',
        Tuesday: 'Tuesday',
        Wednesday: 'Wednesday',
        Thursday: 'Thursday',
        Friday: 'Friday',
        Saturday: 'Saturday',
      },
      finalExamTitle: 'Final Exam',
      hijriSuffix: 'HIJRI',
      sectionMeta: (sec, cr) => `Section ${sec} · ${cr}h`,
      roomLabel: (room) => `Room ${room}`,
      agoMin: (m) => `${m}m ago`,
      agoHrMin: (h, m) => `${h}h ${m}m ago`,
      agoHr: (h) => `${h}h ago`,
      agoDayHr: (d, h) => `${d}d ${h}h ago`,
      agoDay: (d) => `${d}d ago`,
      pastDuePrefix: (ago) => `PAST DUE · ${ago}`,
      hidesIn: (d, h) => `Hides in ${d}d ${h}h`,
      postedFallback: 'Posted',
      openInLms: 'Open in LMS',
      openInLmsTitle: 'Open submission page in LMS',
      downloadBtn: 'Download',
      downloadBbPrefix: 'Download from Blackboard: ',
      newBadge: 'NEW',
      newFileTitle: 'Uploaded within the last 5 days',
      courseMessageAll: 'Course Message · All',
      courseMessageTitle: 'Lecturer course message addressed to all students',
      flagQuiz: 'Quiz / Exam',
      flagQuizTitle: 'This announcement mentions a quiz or exam',
      defaultInstructor: 'Course Instructor',
      defaultLecturer: 'Course Lecturer',
      externalLink: 'External Link',
      attachmentPrefix: 'Attachment on Blackboard: ',
      openAnnAria: (title) => `Open announcement: ${title}`,
      closeAnnAria: 'Close announcement',
      errDeadlinesTitle: 'Could not load deadlines feed',
      errAnnsTitle: 'Could not load announcements feed',
      errFilesTitle: 'Could not load course files',
      emptyDeadlinesTitle: 'No matching deadlines',
      emptyDeadlinesHiddenPast: (n) =>
        `No upcoming deadlines match right now, and ${n} recently past-due item${n === 1 ? ' is' : 's are'} hidden.`,
      emptyDeadlinesFiltered: 'No deadlines match the selected course or search filter.',
      emptyDeadlinesDefault: 'No upcoming or 5-day past-due deadlines are currently posted.',
      emptyAnnsTitle: 'No matching announcements',
      emptyAnnsFlagged: 'No quiz or exam announcements match this filter.',
      emptyAnnsFiltered: 'No lecturer announcements match the selected course or search filter.',
      emptyAnnsDefault: 'No current-term lecturer announcements are currently posted.',
      emptyExamsTitle: 'No matching final exams',
      emptyExamsFiltered: 'No final exams match the selected course or search filter.',
      emptyExamsDefault: 'No final exams are currently scheduled.',
      emptyFilesTitle: 'No matching course files',
      emptyFilesRecent: 'No files were uploaded in the last 5 days for this selection.',
      emptyFilesFiltered: 'No Blackboard files match the selected course or search filter.',
      emptyFilesDefault: 'No course files are currently synced from Blackboard.',
      emptyScheduleTitle: 'No matching classes',
      emptyScheduleFiltered: 'No scheduled classes match the selected course or search filter.',
      emptyScheduleDefault: 'No weekly classes are configured.',
      footerExams: 'Official final exam schedule · 16:30 – 18:30',
      footerSchedule: 'Weekly class timetable · Sun–Wed · 5:00 PM – 7:30 PM',
      footerAnnsWithDate: (stamp) => `Last change: ${stamp} · Current-term course announcements`,
      footerFilesWithDate: (stamp) =>
        `Last change: ${stamp} · Direct Blackboard links (requires LMS sign-in)`,
      footerDeadlinesWithDate: (stamp, days) =>
        `Last change: ${stamp} · Retention: ${days} days past due`,
      footerAnnsDefault: 'Current-term course announcements',
      footerFilesDefault: 'Direct Blackboard links (requires LMS sign-in)',
      footerDeadlinesDefault: (days) => `Retention window: ${days} days past due`,
    },
    ar: {
      titlePrefix: 'المقررات',
      viewDeadlines: 'مواعيد',
      viewAnnouncements: 'إعلانات',
      viewExams: 'اختبارات',
      viewFiles: 'ملفات',
      viewSchedule: 'جدول',
      pageTitleDeadlines: 'مواعيد المقررات',
      pageTitleAnnouncements: 'إعلانات المقررات',
      pageTitleExams: 'اختبارات المقررات النهائية',
      pageTitleFiles: 'ملفات المقررات',
      pageTitleSchedule: 'جدول المقررات الأسبوعي',
      pastDueBtn: (days) => `متأخرة (${days} أيام)`,
      pastDueTitle: (days) => `إظهار أو إخفاء المواعيد المتأخرة المحفوظة لمدة ${days} أيام`,
      flaggedBtn: 'اختبار / كويز',
      flaggedBtnTitle: 'عرض الإعلانات التي تذكر اختبارات أو كويزات فقط',
      recentFilesBtn: 'جديد (5 أيام)',
      recentFilesTitle: 'عرض الملفات المرفوعة خلال آخر 5 أيام فقط',
      langBadge: 'EN',
      langLabel: 'English',
      langTitle: 'Switch to English',
      darkMode: 'الوضع الداكن',
      lightMode: 'الوضع الفاتح',
      themeTitle: 'التبديل بين الوضع الفاتح والوضع الداكن',
      exportIcs: 'تصدير .ics',
      exportTitle: 'تنزيل ملف التقويم .ics للمواعيد القادمة المصفّاة حالياً',
      addToHome: 'إضافة للشاشة',
      addToHomeTitle: 'إضافة اختصار لوحة المقررات إلى الشاشة الرئيسية',
      filterLabel: 'تصفية',
      allCourses: 'جميع المقررات',
      clearSearch: 'مسح',
      retryFeed: 'إعادة المحاولة',
      resetFilters: 'إعادة ضبط التصفية',
      collapseAll: 'طي الكل',
      expandAll: 'توسيع الكل',
      loadingFeed: 'جارٍ تحميل البيانات…',
      feedOffline: 'غير متصل',
      offlineCached: 'غير متصل',
      offlineCachedWithTime: (rel) => `غير متصل · ${rel}`,
      fixedSchedule: 'جدول ثابت',
      termBadge: 'الفصل الأول · 1448/1449',
      upToDate: 'محدّث',
      updatedJustNow: 'محدّث الآن',
      updatedMinAgo: (m) => `تحديث قبل ${arMins(m)}`,
      updatedHrAgo: (h) => `تحديث قبل ${arHours(h)}`,
      updatedDayAgo: (d) => `تحديث قبل ${arDays(d)}`,
      lastSyncJustNow: 'آخر مزامنة الآن',
      lastSyncMinAgo: (m) => `آخر مزامنة قبل ${arMins(m)}`,
      syncOfflineHr: (h) => `غير متصل منذ ${arHours(h)}`,
      syncOfflineDay: (d) => `غير متصل منذ ${arDays(d)}`,
      statUpcoming: 'القادمة',
      statUpcomingSub: 'نشط',
      statSoon: 'خلال 48 ساعة',
      statSoonSub: 'أولوية',
      statPast: (days) => `متأخرة ≤ ${days} أيام`,
      statPastSub: 'محفوظة',
      statAnnTotal: 'الإجمالي',
      statAnnTotalSub: 'منشور',
      statAnnWeek: 'هذا الأسبوع',
      statAnnWeekSub: '≤ 7 أيام',
      statAnnCourses: 'المقررات',
      statAnnCoursesSub: 'نشط',
      statExams: 'الاختبارات',
      statExamsSub: 'مجدول',
      statExamsUpcoming: 'القادمة',
      statExamsUpcomingSub: 'متبقي',
      statExamsCourses: 'المقررات',
      statExamsCoursesSub: 'مشمول',
      statFiles: 'الملفات',
      statFilesSub: 'متاح',
      statFolders: 'المجلدات',
      statFoldersSub: 'أقسام',
      statFilesCourses: 'المقررات',
      statFilesCoursesSub: 'نشط',
      statClasses: 'المحاضرات',
      statClassesSub: 'أسبوعياً',
      statToday: 'اليوم',
      statTodaySub: 'حصص',
      statCredits: 'الساعات',
      statCreditsSub: 'معتمدة',
      searchDeadlinesLabel: 'تصفية المواعيد حسب العنوان أو المقرر أو الأستاذ',
      searchDeadlinesPlaceholder: 'ابحث بعنوان المهمة أو رمز المقرر أو الأستاذ…',
      searchAnnsLabel: 'البحث في الإعلانات حسب العنوان أو النص أو المقرر أو المحاضر',
      searchAnnsPlaceholder: 'ابحث في الإعلانات حسب العنوان أو النص أو المقرر أو المحاضر…',
      searchExamsLabel: 'تصفية الاختبارات النهائية حسب المقرر أو التاريخ أو الأستاذ',
      searchExamsPlaceholder: 'ابحث في الاختبارات حسب المقرر أو التاريخ أو الأستاذ…',
      searchFilesLabel: 'تصفية الملفات حسب اسم الملف أو المجلد أو المقرر أو الأستاذ',
      searchFilesPlaceholder: 'ابحث في الملفات بالاسم أو المجلد أو المقرر أو الأستاذ…',
      searchScheduleLabel: 'تصفية الجدول الأسبوعي حسب المقرر أو اليوم أو القاعة أو الأستاذ',
      searchSchedulePlaceholder: 'ابحث في الجدول حسب المقرر أو اليوم أو القاعة أو الأستاذ…',
      upcomingHeading: 'المواعيد القادمة',
      pastHeading: 'متأخرة مؤخراً',
      keptDays: (days) => `محفوظة ${days} أيام`,
      announcementsHeading: 'إعلانات المحاضرين',
      flaggedBannerHeading: 'اختبارات مذكورة في الإعلانات',
      flaggedBannerViewAll: 'عرض الكل',
      examsHeading: 'الاختبارات النهائية',
      filesHeading: 'ملفات المقررات',
      scheduleHeading: 'الجدول الدراسي الأسبوعي',
      itemCount: (n) => arUnit(n, 'عنصر واحد', 'عنصران', 'عناصر', 'عنصراً', 'عنصر'),
      postCount: (n) => arUnit(n, 'إعلان واحد', 'إعلانان', 'إعلانات', 'إعلاناً', 'إعلان'),
      examCount: (n) => arUnit(n, 'اختبار واحد', 'اختباران', 'اختبارات', 'اختباراً', 'اختبار'),
      fileCount: (n) => arUnit(n, 'ملف واحد', 'ملفان', 'ملفات', 'ملفاً', 'ملف'),
      folderCount: (n) => arUnit(n, 'مجلد واحد', 'مجلدان', 'مجلدات', 'مجلداً', 'مجلد'),
      classCount: (n) => arUnit(n, 'محاضرة واحدة', 'محاضرتان', 'محاضرات', 'محاضرة', 'محاضرة'),
      urgencyUrgent: 'أقل من 24 ساعة',
      urgencySoon: 'قريباً',
      urgencyNormal: 'مجدول',
      urgencyPast: 'فات الموعد',
      hwTagLeft: 'متبقي',
      hwTagEndsIn: 'ينتهي خلال',
      countdownLeft: (str) => `متبقي ${str}`,
      countdownDaysHours: (d, h) => `متبقي ${arDayHour(d, h)}`,
      schedEndsIn: (str) => `ينتهي خلال ${str}`,
      schedInDaysHours: (d, h) => `بعد ${arDayHour(d, h)}`,
      schedInClass: 'جارية الآن',
      schedToday: 'اليوم',
      schedTomorrow: 'غداً',
      schedWeekly: 'أسبوعي',
      dayNames: {
        Sunday: 'الأحد',
        Monday: 'الاثنين',
        Tuesday: 'الثلاثاء',
        Wednesday: 'الأربعاء',
        Thursday: 'الخميس',
        Friday: 'الجمعة',
        Saturday: 'السبت',
      },
      finalExamTitle: 'الاختبار النهائي',
      hijriSuffix: 'هجري',
      sectionMeta: (sec, cr) => `شعبة ${sec} · ${cr} ساعات`,
      roomLabel: (room) => `قاعة ${room}`,
      agoMin: (m) => `منذ ${arMins(m)}`,
      agoHrMin: (h, m) => `منذ ${arHourMin(h, m)}`,
      agoHr: (h) => `منذ ${arHours(h)}`,
      agoDayHr: (d, h) => `منذ ${arDayHour(d, h)}`,
      agoDay: (d) => `منذ ${arDays(d)}`,
      pastDuePrefix: (ago) => `فات الموعد · ${ago}`,
      hidesIn: (d, h) => `يختفي خلال ${arDayHour(d, h)}`,
      postedFallback: 'منشور',
      openInLms: 'فتح في البلاكبورد',
      openInLmsTitle: 'فتح صفحة التسليم في البلاكبورد',
      downloadBtn: 'تنزيل',
      downloadBbPrefix: 'تنزيل من البلاكبورد: ',
      newBadge: 'جديد',
      newFileTitle: 'مرفوع خلال آخر 5 أيام',
      courseMessageAll: 'رسالة المقرر · للجميع',
      courseMessageTitle: 'رسالة من محاضر المقرر موجّهة لجميع الطلبة',
      flagQuiz: 'اختبار / كويز',
      flagQuizTitle: 'يتضمن هذا الإعلان إشارة إلى اختبار أو كويز',
      defaultInstructor: 'أستاذ المقرر',
      defaultLecturer: 'محاضر المقرر',
      externalLink: 'رابط خارجي',
      attachmentPrefix: 'مرفق على البلاكبورد: ',
      openAnnAria: (title) => `فتح الإعلان: ${title}`,
      closeAnnAria: 'إغلاق الإعلان',
      errDeadlinesTitle: 'تعذّر تحميل بيانات المواعيد',
      errAnnsTitle: 'تعذّر تحميل بيانات الإعلانات',
      errFilesTitle: 'تعذّر تحميل ملفات المقررات',
      emptyDeadlinesTitle: 'لا توجد مواعيد مطابقة',
      emptyDeadlinesHiddenPast: (n) =>
        `لا توجد مواعيد قادمة مطابقة حالياً، ويوجد ${n} ${n === 1 ? 'موعد متأخر مخفي' : 'مواعيد متأخرة مخفية'}.`,
      emptyDeadlinesFiltered: 'لا توجد مواعيد تطابق المقرر أو البحث المحدد.',
      emptyDeadlinesDefault: 'لا توجد مواعيد قادمة أو متأخرة خلال آخر 5 أيام حالياً.',
      emptyAnnsTitle: 'لا توجد إعلانات مطابقة',
      emptyAnnsFlagged: 'لا توجد إعلانات تتضمن اختبارات تطابق التصفية الحالية.',
      emptyAnnsFiltered: 'لا توجد إعلانات تطابق المقرر أو البحث المحدد.',
      emptyAnnsDefault: 'لا توجد إعلانات منشورة للمقررات في الفصل الحالي.',
      emptyExamsTitle: 'لا توجد اختبارات نهائية مطابقة',
      emptyExamsFiltered: 'لا توجد اختبارات نهائية تطابق المقرر أو البحث المحدد.',
      emptyExamsDefault: 'لا توجد اختبارات نهائية مجدولة حالياً.',
      emptyFilesTitle: 'لا توجد ملفات مطابقة',
      emptyFilesRecent: 'لم تُرفع ملفات خلال آخر 5 أيام لهذا التحديد.',
      emptyFilesFiltered: 'لا توجد ملفات تطابق المقرر أو البحث المحدد.',
      emptyFilesDefault: 'لا توجد ملفات متاحة حالياً من البلاكبورد.',
      emptyScheduleTitle: 'لا توجد محاضرات مطابقة',
      emptyScheduleFiltered: 'لا توجد محاضرات تطابق المقرر أو البحث المحدد.',
      emptyScheduleDefault: 'لا توجد محاضرات أسبوعية مضافة حالياً.',
      footerExams: 'جدول الاختبارات النهائية الرسمي · 16:30 – 18:30',
      footerSchedule: 'الجدول الدراسي الأسبوعي · الأحد–الأربعاء · 5:00 م – 7:30 م',
      footerAnnsWithDate: (stamp) => `آخر تحديث: ${stamp} · إعلانات المقررات للفصل الحالي`,
      footerFilesWithDate: (stamp) =>
        `آخر تحديث: ${stamp} · روابط مباشرة للبلاكبورد (يتطلب تسجيل الدخول)`,
      footerDeadlinesWithDate: (stamp, days) =>
        `آخر تحديث: ${stamp} · حفظ المتأخر: ${days} أيام`,
      footerAnnsDefault: 'إعلانات المقررات للفصل الحالي',
      footerFilesDefault: 'روابط مباشرة للبلاكبورد (يتطلب تسجيل الدخول)',
      footerDeadlinesDefault: (days) => `مدة حفظ المواعيد المتأخرة: ${days} أيام`,
    },
  };

  function tr() {
    return I18N[state.lang] || I18N.en;
  }

  const els = {
    syncStatus: document.getElementById('sync-status'),
    syncText: document.getElementById('sync-text'),
    heartbeatStatus: document.getElementById('heartbeat-status'),
    heartbeatText: document.getElementById('heartbeat-text'),
    siteTitlePrefix: document.getElementById('site-title-prefix'),
    viewSwitcher: document.getElementById('view-switcher'),
    btnViewMenu: document.getElementById('btn-view-menu'),
    viewMenuLabel: document.getElementById('view-menu-label'),
    viewMenuList: document.getElementById('view-menu-list'),
    viewOptDeadlines: document.getElementById('view-opt-deadlines'),
    viewOptAnnouncements: document.getElementById('view-opt-announcements'),
    viewOptExams: document.getElementById('view-opt-exams'),
    viewOptFiles: document.getElementById('view-opt-files'),
    viewOptSchedule: document.getElementById('view-opt-schedule'),
    btnPastDue: document.getElementById('btn-past-due'),
    pastDueBtnLabel: document.getElementById('past-due-btn-label'),
    pastDueBtnCount: document.getElementById('past-due-btn-count'),
    btnFlaggedOnly: document.getElementById('btn-flagged-only'),
    flaggedBtnLabel: document.getElementById('flagged-btn-label'),
    flaggedBtnCount: document.getElementById('flagged-btn-count'),
    btnRecentFiles: document.getElementById('btn-recent-files'),
    recentFilesBtnLabel: document.getElementById('recent-files-btn-label'),
    recentFilesBtnCount: document.getElementById('recent-files-btn-count'),
    btnLang: document.getElementById('btn-lang'),
    langBadge: document.getElementById('lang-badge'),
    langLabel: document.getElementById('lang-label'),
    btnTheme: document.getElementById('btn-theme'),
    themeIcon: document.getElementById('theme-icon'),
    themeLabel: document.getElementById('theme-label'),
    btnExportAll: document.getElementById('btn-export-all'),
    exportBtnLabel: document.getElementById('export-btn-label'),
    btnInstallApp: document.getElementById('btn-install-app'),
    installBtnLabel: document.getElementById('install-btn-label'),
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
    filterDeck: document.getElementById('filter-deck'),
    btnToggleFilters: document.getElementById('btn-toggle-filters'),
    filterSectionLabel: document.getElementById('filter-section-label'),
    filterActiveSummary: document.getElementById('filter-active-summary'),
    courseRack: document.getElementById('course-rack'),
    loadingState: document.getElementById('loading-state'),
    errorState: document.getElementById('error-state'),
    errorTitle: document.getElementById('error-title'),
    errorMessage: document.getElementById('error-message'),
    btnRetry: document.getElementById('btn-retry'),
    flaggedAnnBanner: document.getElementById('flagged-ann-banner'),
    flaggedBannerHeading: document.getElementById('flagged-banner-heading'),
    flaggedBannerBadge: document.getElementById('flagged-banner-badge'),
    btnViewFlaggedAnns: document.getElementById('btn-view-flagged-anns'),
    flaggedBannerList: document.getElementById('flagged-banner-list'),
    upcomingSection: document.getElementById('upcoming-section'),
    upcomingHeadingText: document.getElementById('upcoming-heading-text'),
    upcomingCountBadge: document.getElementById('upcoming-count-badge'),
    upcomingGrid: document.getElementById('upcoming-grid'),
    pastSection: document.getElementById('past-section'),
    pastHeadingText: document.getElementById('past-heading-text'),
    pastRetentionPill: document.getElementById('past-retention-pill'),
    pastCountBadge: document.getElementById('past-count-badge'),
    pastGrid: document.getElementById('past-grid'),
    announcementsSection: document.getElementById('announcements-section'),
    announcementsHeadingText: document.getElementById('announcements-heading-text'),
    announcementsCountBadge: document.getElementById('announcements-count-badge'),
    announcementsGrid: document.getElementById('announcements-grid'),
    examsSection: document.getElementById('exams-section'),
    examsHeadingText: document.getElementById('exams-heading-text'),
    examsCountBadge: document.getElementById('exams-count-badge'),
    examsGrid: document.getElementById('exams-grid'),
    filesSection: document.getElementById('files-section'),
    filesHeadingText: document.getElementById('files-heading-text'),
    filesCountBadge: document.getElementById('files-count-badge'),
    filesGrid: document.getElementById('files-grid'),
    btnToggleFolders: document.getElementById('btn-toggle-folders'),
    scheduleSection: document.getElementById('schedule-section'),
    scheduleHeadingText: document.getElementById('schedule-heading-text'),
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
    annModalFlag: document.getElementById('ann-modal-flag'),
    annModalFlagLabel: document.getElementById('ann-modal-flag-label'),
    annModalKind: document.getElementById('ann-modal-kind'),
    annModalKindLabel: document.getElementById('ann-modal-kind-label'),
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
     Preferences Persistence (Theme & Language)
     ------------------------------------------------------------------------ */
  function getSystemTheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function detectDeviceLanguage() {
    try {
      const langs =
        Array.isArray(navigator.languages) && navigator.languages.length
          ? navigator.languages
          : [navigator.language || navigator.userLanguage || 'en'];
      for (const raw of langs) {
        const code = String(raw || '').trim();
        if (/^ar\b/i.test(code)) return 'ar';
        if (/^en\b/i.test(code)) return 'en';
      }
    } catch (e) {}
    return 'en';
  }

  function getSavedLanguage() {
    try {
      const saved = localStorage.getItem('lms_deadlines_lang');
      if (saved === 'ar' || saved === 'en') return saved;
    } catch (e) {}
    return null;
  }

  function applyTheme(theme, persist = true) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolved === 'dark' ? '#1b1a18' : '#ece9e4');

    const isDark = resolved === 'dark';
    const copy = tr();
    els.btnTheme.classList.toggle('is-active', isDark);
    els.btnTheme.setAttribute('aria-pressed', String(isDark));
    els.btnTheme.title = copy.themeTitle;
    els.themeIcon.textContent = isDark ? '☀' : '◐';
    els.themeLabel.textContent = isDark ? copy.lightMode : copy.darkMode;
    if (persist) {
      try {
        localStorage.setItem('lms_deadlines_theme', resolved);
      } catch (e) {}
    }
  }

  function applyLanguage(lang, { rerender = true, persist = true } = {}) {
    const resolved = lang === 'ar' ? 'ar' : 'en';
    state.lang = resolved;
    document.documentElement.setAttribute('lang', resolved);
    document.documentElement.setAttribute('dir', resolved === 'ar' ? 'rtl' : 'ltr');

    const copy = tr();
    const isAr = resolved === 'ar';
    els.btnLang.classList.toggle('is-active', isAr);
    els.btnLang.setAttribute('aria-pressed', String(isAr));
    els.btnLang.title = copy.langTitle;
    els.langBadge.textContent = copy.langBadge;
    els.langLabel.textContent = copy.langLabel;

    els.siteTitlePrefix.textContent = copy.titlePrefix;
    els.viewOptDeadlines.textContent = copy.viewDeadlines;
    els.viewOptAnnouncements.textContent = copy.viewAnnouncements;
    els.viewOptExams.textContent = copy.viewExams;
    els.viewOptFiles.textContent = copy.viewFiles;
    els.viewOptSchedule.textContent = copy.viewSchedule;

    els.pastDueBtnLabel.textContent = copy.pastDueBtn(state.deadlinesRetentionDays);
    els.btnPastDue.title = copy.pastDueTitle(state.deadlinesRetentionDays);
    els.flaggedBtnLabel.textContent = copy.flaggedBtn;
    els.btnFlaggedOnly.title = copy.flaggedBtnTitle;
    if (els.recentFilesBtnLabel && els.btnRecentFiles) {
      els.recentFilesBtnLabel.textContent = copy.recentFilesBtn;
      els.btnRecentFiles.title = copy.recentFilesTitle;
    }
    els.exportBtnLabel.textContent = copy.exportIcs;
    els.btnExportAll.title = copy.exportTitle;
    if (els.installBtnLabel && els.btnInstallApp) {
      els.installBtnLabel.textContent = copy.addToHome;
      els.btnInstallApp.title = copy.addToHomeTitle;
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    els.btnTheme.title = copy.themeTitle;
    els.themeLabel.textContent = isDark ? copy.lightMode : copy.darkMode;

    if (els.filterSectionLabel) {
      els.filterSectionLabel.textContent = copy.filterLabel;
    }
    els.btnClearSearch.textContent = copy.clearSearch;
    els.btnRetry.textContent = copy.retryFeed;
    els.btnResetFilters.textContent = copy.resetFilters;

    els.flaggedBannerHeading.textContent = copy.flaggedBannerHeading;
    els.btnViewFlaggedAnns.textContent = copy.flaggedBannerViewAll;
    els.upcomingHeadingText.textContent = copy.upcomingHeading;
    els.pastHeadingText.textContent = copy.pastHeading;
    els.pastRetentionPill.textContent = copy.keptDays(state.deadlinesRetentionDays);
    els.announcementsHeadingText.textContent = copy.announcementsHeading;
    els.examsHeadingText.textContent = copy.examsHeading;
    els.filesHeadingText.textContent = copy.filesHeading;
    els.scheduleHeadingText.textContent = copy.scheduleHeading;

    els.annModalKindLabel.textContent = copy.courseMessageAll;
    els.annModalKind.title = copy.courseMessageTitle;
    els.btnCloseModal.setAttribute('aria-label', copy.closeAnnAria);

    if (persist) {
      try {
        localStorage.setItem('lms_deadlines_lang', resolved);
      } catch (e) {}
    }

    syncViewChrome();
    if (rerender) {
      renderAll();
      if (state.openAnnouncementId) {
        openAnnouncementModal(state.openAnnouncementId, state.lastFocusedCard);
      }
    }
  }

  function loadPreferences() {
    let savedTheme = null;
    try {
      const raw = localStorage.getItem('lms_deadlines_theme');
      if (raw === 'dark' || raw === 'light') savedTheme = raw;
    } catch (e) {}
    const initialLang = getSavedLanguage() || detectDeviceLanguage();
    applyLanguage(initialLang, { rerender: false, persist: false });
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
    const copy = tr();
    els.viewMenuLabel.textContent = isAnn
      ? copy.viewAnnouncements
      : isExams
        ? copy.viewExams
        : isFiles
          ? copy.viewFiles
          : isSchedule
            ? copy.viewSchedule
            : copy.viewDeadlines;
    document.title = isAnn
      ? copy.pageTitleAnnouncements
      : isExams
        ? copy.pageTitleExams
        : isFiles
          ? copy.pageTitleFiles
          : isSchedule
            ? copy.pageTitleSchedule
            : copy.pageTitleDeadlines;

    const options = els.viewMenuList.querySelectorAll('.title-dropdown-option');
    for (const opt of options) {
      const selected = opt.dataset.view === state.activeView;
      opt.classList.toggle('is-active', selected);
      opt.setAttribute('aria-selected', String(selected));
    }

    // View-specific toolbar controls
    els.btnPastDue.classList.toggle('is-hidden', isAnn || isExams || isFiles || isSchedule);
    els.btnFlaggedOnly.classList.toggle('is-hidden', !isAnn);
    els.btnFlaggedOnly.classList.toggle('is-active', state.flaggedOnly);
    els.btnFlaggedOnly.setAttribute('aria-pressed', String(state.flaggedOnly));
    if (els.btnRecentFiles) {
      els.btnRecentFiles.classList.toggle('is-hidden', !isFiles);
    }
    els.btnExportAll.classList.toggle('is-hidden', isAnn || isFiles || isSchedule);

    // Update search prompt & telemetry labels
    if (isAnn) {
      els.searchLabel.textContent = copy.searchAnnsLabel;
      els.searchInput.placeholder = copy.searchAnnsPlaceholder;
      els.statLabel1.textContent = copy.statAnnTotal;
      els.statSub1.textContent = copy.statAnnTotalSub;
      els.statLabel2.textContent = copy.statAnnWeek;
      els.statSub2.textContent = copy.statAnnWeekSub;
      els.statLabel3.textContent = copy.statAnnCourses;
      els.statSub3.textContent = copy.statAnnCoursesSub;
      els.statWell2.classList.remove('lcd-well-warn');
      els.statWell2.classList.add('lcd-well-accent');
    } else if (isExams) {
      els.searchLabel.textContent = copy.searchExamsLabel;
      els.searchInput.placeholder = copy.searchExamsPlaceholder;
      els.statLabel1.textContent = copy.statExams;
      els.statSub1.textContent = copy.statExamsSub;
      els.statLabel2.textContent = copy.statExamsUpcoming;
      els.statSub2.textContent = copy.statExamsUpcomingSub;
      els.statLabel3.textContent = copy.statExamsCourses;
      els.statSub3.textContent = copy.statExamsCoursesSub;
      els.statWell2.classList.remove('lcd-well-warn');
      els.statWell2.classList.add('lcd-well-accent');
    } else if (isFiles) {
      els.searchLabel.textContent = copy.searchFilesLabel;
      els.searchInput.placeholder = copy.searchFilesPlaceholder;
      els.statLabel1.textContent = copy.statFiles;
      els.statSub1.textContent = copy.statFilesSub;
      els.statLabel2.textContent = copy.statFolders;
      els.statSub2.textContent = copy.statFoldersSub;
      els.statLabel3.textContent = copy.statFilesCourses;
      els.statSub3.textContent = copy.statFilesCoursesSub;
      els.statWell2.classList.remove('lcd-well-warn');
      els.statWell2.classList.add('lcd-well-accent');
    } else if (isSchedule) {
      els.searchLabel.textContent = copy.searchScheduleLabel;
      els.searchInput.placeholder = copy.searchSchedulePlaceholder;
      els.statLabel1.textContent = copy.statClasses;
      els.statSub1.textContent = copy.statClassesSub;
      els.statLabel2.textContent = copy.statToday;
      els.statSub2.textContent = copy.statTodaySub;
      els.statLabel3.textContent = copy.statCredits;
      els.statSub3.textContent = copy.statCreditsSub;
      els.statWell2.classList.remove('lcd-well-warn');
      els.statWell2.classList.add('lcd-well-accent');
    } else {
      els.searchLabel.textContent = copy.searchDeadlinesLabel;
      els.searchInput.placeholder = copy.searchDeadlinesPlaceholder;
      els.statLabel1.textContent = copy.statUpcoming;
      els.statSub1.textContent = copy.statUpcomingSub;
      els.statLabel2.textContent = copy.statSoon;
      els.statSub2.textContent = copy.statSoonSub;
      els.statLabel3.textContent = copy.statPast(state.deadlinesRetentionDays);
      els.statSub3.textContent = copy.statPastSub;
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
  function getDateLocale() {
    return state.lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-US';
  }

  function formatAstTimestamp(ms) {
    if (!Number.isFinite(ms)) return '';
    const dt = new Date(ms);
    const locale = getDateLocale();
    const dateFmt = new Intl.DateTimeFormat(locale, {
      timeZone: AST_TIMEZONE,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const timeFmt = new Intl.DateTimeFormat(locale, {
      timeZone: AST_TIMEZONE,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return `${dateFmt.format(dt)} · ${timeFmt.format(dt)}`;
  }

  function formatShortAstDate(ms) {
    const copy = tr();
    if (!Number.isFinite(ms)) return copy.postedFallback;
    const nowMs = Date.now();
    const diff = nowMs - ms;
    if (diff >= 0 && diff < HOUR_MS) {
      const m = Math.max(1, Math.floor(diff / MIN_MS));
      return copy.agoMin(m);
    }
    if (diff >= 0 && diff < DAY_MS) {
      const h = Math.floor(diff / HOUR_MS);
      return copy.agoHr(h);
    }
    if (diff >= 0 && diff < 7 * DAY_MS) {
      const d = Math.floor(diff / DAY_MS);
      return copy.agoDay(d);
    }
    return new Intl.DateTimeFormat(getDateLocale(), {
      timeZone: AST_TIMEZONE,
      month: 'short',
      day: 'numeric',
    }).format(new Date(ms));
  }

  function formatRelativeUpdated(isoStr) {
    const copy = tr();
    if (!isoStr) return copy.upToDate;
    const ms = Date.parse(isoStr);
    if (Number.isNaN(ms)) return copy.upToDate;
    const diffMin = Math.max(0, Math.round((Date.now() - ms) / MIN_MS));
    if (diffMin < 1) return copy.updatedJustNow;
    if (diffMin < 60) return copy.updatedMinAgo(diffMin);
    const diffHr = Math.round(diffMin / 60);
    if (diffHr < 24) return copy.updatedHrAgo(diffHr);
    return copy.updatedDayAgo(Math.round(diffHr / 24));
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

  function updateHeartbeatChrome() {
    if (!els.heartbeatStatus || !els.heartbeatText) return;
    const isStaticView =
      state.activeView === 'final-exams' || state.activeView === 'schedule';
    const ms = state.lastCheckedAt ? Date.parse(state.lastCheckedAt) : NaN;
    if (isStaticView || Number.isNaN(ms)) {
      els.heartbeatStatus.hidden = true;
      return;
    }

    const copy = tr();
    const diffMs = Math.max(0, Date.now() - ms);
    els.heartbeatStatus.hidden = false;

    if (diffMs > HEARTBEAT_OFFLINE_THRESHOLD_MS) {
      els.heartbeatStatus.classList.add('is-error');
      const diffHr = Math.floor(diffMs / HOUR_MS);
      els.heartbeatText.textContent =
        diffHr >= 24
          ? copy.syncOfflineDay(Math.round(diffHr / 24))
          : copy.syncOfflineHr(Math.max(1, diffHr));
      return;
    }

    els.heartbeatStatus.classList.remove('is-error');
    const diffMin = Math.round(diffMs / MIN_MS);
    els.heartbeatText.textContent =
      diffMin < 1 ? copy.lastSyncJustNow : copy.lastSyncMinAgo(diffMin);
  }

  function updateFeedMetaChrome() {
    const isAnn = state.activeView === 'announcements';
    const isExams = state.activeView === 'final-exams';
    const isFiles = state.activeView === 'files';
    const isSchedule = state.activeView === 'schedule';
    const copy = tr();
    if (isExams) {
      els.syncStatus.classList.remove('is-error');
      els.syncText.textContent = copy.fixedSchedule;
      els.footerSyncMeta.textContent = copy.footerExams;
      updateHeartbeatChrome();
      return;
    }
    if (isSchedule) {
      els.syncStatus.classList.remove('is-error');
      els.syncText.textContent = copy.termBadge;
      els.footerSyncMeta.textContent = copy.footerSchedule;
      updateHeartbeatChrome();
      return;
    }

    const activeErr = isAnn
      ? state.announcementsError
      : isFiles
        ? state.filesError
        : state.deadlinesError;
    const activeCached = isAnn
      ? state.announcementsCached
      : isFiles
        ? state.filesCached
        : state.deadlinesCached;
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    const genAt = getActiveGeneratedAt();

    if (activeErr) {
      els.syncStatus.classList.add('is-error');
      els.syncText.textContent = copy.feedOffline;
    } else if (activeCached || isOffline) {
      els.syncStatus.classList.add('is-error');
      els.syncText.textContent = genAt
        ? copy.offlineCachedWithTime(formatRelativeUpdated(genAt))
        : copy.offlineCached;
    } else if (genAt) {
      els.syncStatus.classList.remove('is-error');
      els.syncText.textContent = formatRelativeUpdated(genAt);
    }

    updateHeartbeatChrome();

    if (genAt && !Number.isNaN(Date.parse(genAt))) {
      const stamp = formatAstTimestamp(Date.parse(genAt));
      if (isAnn) {
        els.footerSyncMeta.textContent = copy.footerAnnsWithDate(stamp);
      } else if (isFiles) {
        els.footerSyncMeta.textContent = copy.footerFilesWithDate(stamp);
      } else {
        els.footerSyncMeta.textContent = copy.footerDeadlinesWithDate(
          stamp,
          state.deadlinesRetentionDays
        );
      }
    } else {
      els.footerSyncMeta.textContent = isAnn
        ? copy.footerAnnsDefault
        : isFiles
          ? copy.footerFilesDefault
          : copy.footerDeadlinesDefault(state.deadlinesRetentionDays);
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
    const copy = tr();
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
        countdown = copy.countdownLeft(hwTimeStr);
        isHwActive = true;
        isHwCritical = true;
        hwTag = copy.hwTagLeft;
      } else if (diff < DAY_MS) {
        const h = Math.floor(diff / HOUR_MS);
        const m = Math.floor((diff % HOUR_MS) / MIN_MS);
        const s = Math.floor((diff % MIN_MS) / 1000);
        hwTimeStr = `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
        countdown = copy.countdownLeft(hwTimeStr);
        isHwActive = true;
        hwTag = copy.hwTagLeft;
      } else {
        const days = Math.floor(diff / DAY_MS);
        const hours = Math.floor((diff % DAY_MS) / HOUR_MS);
        countdown = copy.countdownDaysHours(days, hours);
      }

      let urgencyClass = 'urgency-normal';
      let urgencyLabel = copy.urgencyNormal;
      if (diff <= 24 * HOUR_MS) {
        urgencyClass = 'urgency-urgent';
        urgencyLabel = copy.urgencyUrgent;
      } else if (diff <= 72 * HOUR_MS) {
        urgencyClass = 'urgency-soon';
        urgencyLabel = copy.urgencySoon;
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
      agoStr = copy.agoMin(Math.max(1, minsAgo));
    } else if (elapsed < DAY_MS) {
      agoStr = copy.agoHrMin(hoursAgo, minsAgo);
    } else {
      agoStr = copy.agoDayHr(daysAgo, hoursAgo);
    }

    const hideLeft = Math.max(0, PAST_DUE_WINDOW_MS - elapsed);
    const hideDays = Math.floor(hideLeft / DAY_MS);
    const hideHours = Math.floor((hideLeft % DAY_MS) / HOUR_MS);

    return {
      isPast: true,
      countdown: copy.pastDuePrefix(agoStr),
      retentionText: copy.hidesIn(hideDays, hideHours),
      urgencyClass: 'urgency-past',
      urgencyLabel: copy.urgencyPast,
    };
  }

  /* ------------------------------------------------------------------------
     Auto-Flagging Quiz / Exam Announcements
     ------------------------------------------------------------------------ */
  const QUIZ_EN_RE =
    /\b(quiz(?:zes)?|pop\s+quiz|mid[\s-]?term(?:\s+exam)?|final\s+exam|mock\s+exam|practice\s+test|exam\b)\b/i;
  const QUIZ_AR_RE =
    /(?:كويز|ميد\s*تيرم|امتحان|اختبار(?:ات)?\s*(?:قصير(?:ة)?|نصفي(?:ة)?|فصلي(?:ة)?|نهائي(?:ة)?|عملي(?:ة)?|تجريبي(?:ة)?)|الاختبار\s*(?:القصير|النصفي|الفصلي|النهائي|العملي|التجريبي))/i;
  const BYLAW_AR_RE = /لائحة\s+الدراسة\s+والاختبارات/g;

  const DATE_HINT_PATTERNS = [
    /\b\d{1,2}[-/]\d{1,2}[-/]\d{2,4}\b/,
    /\b(?:Sun(?:day)?|Mon(?:day)?|Tue(?:sday)?|Wed(?:nesday)?|Thu(?:rsday)?|Fri(?:day)?|Sat(?:urday)?),?\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?\b/i,
    /\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,\s*\d{4})?\b/i,
    /\b(?:next|this)\s+(?:Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|week)\b/i,
    /\b\d{1,2}:\d{2}\s*(?:AM|PM)\b/i,
  ];

  function detectAnnouncementFlags(title, body) {
    const rawText = `${title || ''}\n${body || ''}`;
    const cleaned = rawText.replace(BYLAW_AR_RE, '');

    const hasQuiz = QUIZ_EN_RE.test(cleaned) || QUIZ_AR_RE.test(cleaned);
    const flagKind = hasQuiz ? 'quiz' : null;

    let dateHint = '';
    if (flagKind) {
      for (const re of DATE_HINT_PATTERNS) {
        const m = rawText.match(re);
        if (m && m[0]) {
          dateHint = m[0].trim();
          break;
        }
      }
    }

    return {
      isFlagged: Boolean(flagKind),
      flagKind,
      dateHint,
    };
  }

  function getFlagMeta(flagKind) {
    const copy = tr();
    if (flagKind === 'quiz') {
      return { className: 'is-quiz', label: copy.flagQuiz, title: copy.flagQuizTitle };
    }
    return null;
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
    const copy = tr();

    const chips = [
      `<button type="button" class="squishy-btn course-chip${allActive ? ' is-active' : ''}" data-course="" aria-pressed="${allActive}">
        <span class="chip-led chip-all-led" aria-hidden="true"></span>
        <span class="chip-name">${escapeHtml(copy.allCourses)}</span>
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

    if (els.filterActiveSummary) {
      const activeCourse = state.selectedCourse
        ? state.courses.find((c) => c.slug === state.selectedCourse)
        : null;
      els.filterActiveSummary.textContent = activeCourse
        ? `${activeCourse.code} (${countBySlug.get(activeCourse.slug) || 0})`
        : `${copy.allCourses} (${totalCount})`;
    }
  }

  function renderDeadlineCardHtml(item, nowMs, staggerIndex) {
    const copy = tr();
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
            title="${escapeHtml(copy.openInLmsTitle)}"
          >
            <span>${escapeHtml(copy.openInLms)}</span>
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
            <span class="js-urgency-label">${escapeHtml(timing.urgencyLabel)}</span>
          </span>
        </div>

        <h3 class="card-title" dir="auto">${escapeHtml(item.title)}</h3>

        <div class="card-lcd${timing.isHwActive ? ' is-hw-active' : ''}${timing.isHwCritical ? ' is-hw-critical' : ''}">
          <div class="lcd-countdown-row">
            <span class="lcd-countdown js-countdown">${renderCountdownHtml(timing, nowMs)}</span>
            <span class="lcd-retention js-retention">${escapeHtml(timing.retentionText)}</span>
          </div>
          <div class="lcd-datetime">${formattedDate}</div>
        </div>

        <div class="card-footer-row">
          <span class="doctor-label" dir="auto">${escapeHtml(item.doctor || copy.defaultInstructor)}</span>
          ${lmsLinkHtml}
        </div>
      </article>
    `;
  }

  function buildAnnouncementExtrasHtml(item) {
    const copy = tr();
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
            <span class="ann-link-text" dir="auto">${escapeHtml(lnk.title || copy.externalLink)}</span>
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
              title="${escapeHtml(copy.downloadBbPrefix + fname)}"
            >
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
              </svg>
              <span class="ann-attachment-text" dir="auto">${escapeHtml(fname)}</span>
            </a>
          `;
        }
        return `
          <span class="ann-attachment-pill" title="${escapeHtml(copy.attachmentPrefix + fname)}">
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

  function renderFlagPillHtml(flagKind) {
    const meta = getFlagMeta(flagKind);
    if (!meta) return '';
    return `
      <span class="ann-flag-pill ${meta.className}" title="${escapeHtml(meta.title)}">
        <span class="ann-flag-dot" aria-hidden="true"></span>
        <span>${escapeHtml(meta.label)}</span>
      </span>
    `;
  }

  function renderAnnouncementCardHtml(item, staggerIndex) {
    const copy = tr();
    const accentClass = `accent-${item.accent_index % 6}`;
    const flaggedClass = item.isFlagged ? ' is-flagged' : '';
    const shortAge = Number.isFinite(item.postedMs)
      ? formatShortAstDate(item.postedMs)
      : copy.postedFallback;
    const fullDate = Number.isFinite(item.postedMs) ? formatAstTimestamp(item.postedMs) : '';
    const extrasInner = buildAnnouncementExtrasHtml(item);
    const extrasHtml = extrasInner ? `<div class="announcement-extras">${extrasInner}</div>` : '';

    const isCourseMessage = item.kind === 'course_message';
    const flagPillHtml = renderFlagPillHtml(item.flagKind);
    const msgPillHtml = isCourseMessage
      ? `
        <span class="course-msg-pill" title="${escapeHtml(copy.courseMessageTitle)}">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          <span>${escapeHtml(copy.courseMessageAll)}</span>
        </span>
      `
      : '';
    const kindBadgeHtml =
      flagPillHtml || msgPillHtml ? `<div class="ann-kind-row">${flagPillHtml}${msgPillHtml}</div>` : '';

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
        class="announcement-card ${accentClass}${flaggedClass}"
        style="--stagger: ${Math.min(staggerIndex, 10)}"
        data-announcement-id="${escapeHtml(item.id)}"
        tabindex="0"
        role="button"
        aria-label="${escapeHtml(copy.openAnnAria(item.title))}"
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
          <span class="doctor-label" dir="auto">${escapeHtml(item.doctor || copy.defaultLecturer)}</span>
          ${fullDate ? `<span class="ann-date-full">${escapeHtml(fullDate)}</span>` : ''}
        </div>
      </article>
    `;
  }

  function renderFlaggedAnnouncementsBanner(nowMs, query) {
    const copy = tr();
    const recentFlagged = state.announcements
      .filter((item) => {
        if (!item.isFlagged) return false;
        if (Number.isFinite(item.postedMs) && nowMs - item.postedMs > FLAGGED_BANNER_WINDOW_MS) {
          return false;
        }
        if (state.selectedCourse && item.course_slug !== state.selectedCourse) return false;
        return matchesAnnouncementSearch(item, query);
      })
      .sort((a, b) => (b.postedMs || 0) - (a.postedMs || 0));

    if (!recentFlagged.length) {
      els.flaggedAnnBanner.classList.add('is-hidden');
      els.flaggedBannerList.innerHTML = '';
      return;
    }

    const preview = recentFlagged.slice(0, 4);
    els.flaggedAnnBanner.classList.remove('is-hidden');
    els.flaggedBannerBadge.textContent = String(recentFlagged.length);
    els.flaggedBannerList.innerHTML = preview
      .map((item) => {
        const accentClass = `accent-${item.accent_index % 6}`;
        const shortAge = Number.isFinite(item.postedMs)
          ? formatShortAstDate(item.postedMs)
          : copy.postedFallback;
        const flagPill = renderFlagPillHtml(item.flagKind);
        const hintHtml = item.dateHint
          ? `<span class="flagged-date-hint">${escapeHtml(item.dateHint)}</span>`
          : '';
        return `
          <button
            type="button"
            class="squishy-btn flagged-banner-item ${accentClass}"
            data-announcement-id="${escapeHtml(item.id)}"
            aria-label="${escapeHtml(copy.openAnnAria(item.title))}"
          >
            <div class="flagged-item-top">
              <span class="flagged-item-course">
                <span class="flagged-item-bar" aria-hidden="true"></span>
                <span class="course-code-inline">${escapeHtml(item.course_code)}</span>
              </span>
              ${flagPill}
            </div>
            <div class="flagged-item-title" dir="auto">${escapeHtml(item.title)}</div>
            <div class="flagged-item-meta">
              <span>${escapeHtml(shortAge)}</span>
              ${hintHtml}
            </div>
          </button>
        `;
      })
      .join('');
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

    const copy = tr();
    const accentClass = `accent-${item.accent_index % 6}`;
    els.annModalDialog.className = `ann-modal-dialog ${accentClass}`;
    els.annModalCode.textContent = item.course_code;
    els.annModalCourse.textContent = item.course_short_name;

    const shortAge = Number.isFinite(item.postedMs)
      ? formatShortAstDate(item.postedMs)
      : copy.postedFallback;
    const fullDate = Number.isFinite(item.postedMs) ? formatAstTimestamp(item.postedMs) : '';

    const flagMeta = getFlagMeta(item.flagKind);
    if (els.annModalFlag && els.annModalFlagLabel) {
      if (flagMeta) {
        els.annModalFlag.className = `ann-flag-pill ${flagMeta.className}`;
        els.annModalFlag.title = flagMeta.title;
        els.annModalFlagLabel.textContent = flagMeta.label;
      } else {
        els.annModalFlag.className = 'ann-flag-pill is-hidden';
      }
    }

    if (els.annModalKind) {
      els.annModalKind.classList.toggle('is-hidden', item.kind !== 'course_message');
      els.annModalKind.title = copy.courseMessageTitle;
      if (els.annModalKindLabel) {
        els.annModalKindLabel.textContent = copy.courseMessageAll;
      }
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

    els.annModalDoctor.textContent = item.doctor || copy.defaultLecturer;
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
    const copy = tr();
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
      els.flaggedAnnBanner.classList.add('is-hidden');
      els.upcomingSection.classList.add('is-hidden');
      els.pastSection.classList.add('is-hidden');
      els.emptyState.classList.add('is-hidden');
      els.errorState.classList.remove('is-hidden');
      els.errorTitle.textContent = copy.errDeadlinesTitle;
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
    renderFlaggedAnnouncementsBanner(nowMs, query);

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
      els.upcomingCountBadge.textContent = copy.itemCount(upcomingAll.length);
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
      els.pastCountBadge.textContent = copy.itemCount(visiblePast.length);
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
      els.emptyTitle.textContent = copy.emptyDeadlinesTitle;
      els.btnResetFilters.classList.toggle('is-hidden', !hasFilters);
      if (!state.showPastDue && pastAll.length > 0) {
        els.emptyDesc.textContent = copy.emptyDeadlinesHiddenPast(pastAll.length);
      } else if (hasFilters) {
        els.emptyDesc.textContent = copy.emptyDeadlinesFiltered;
      } else {
        els.emptyDesc.textContent = copy.emptyDeadlinesDefault;
      }
    } else {
      els.emptyState.classList.add('is-hidden');
    }
  }

  function renderAnnouncementsView() {
    const copy = tr();
    els.flaggedAnnBanner.classList.add('is-hidden');
    els.flaggedBannerList.innerHTML = '';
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
      els.errorTitle.textContent = copy.errAnnsTitle;
      els.errorMessage.textContent = state.announcementsError;
      return;
    }

    els.errorState.classList.add('is-hidden');
    const nowMs = Date.now();
    const query = state.searchQuery.trim().toLowerCase();

    const queryMatched = state.announcements.filter((item) => {
      if (state.flaggedOnly && !item.isFlagged) return false;
      return matchesAnnouncementSearch(item, query);
    });
    renderCourseChips(queryMatched);

    const courseMatchedAll = state.announcements.filter((item) => {
      if (state.selectedCourse && item.course_slug !== state.selectedCourse) return false;
      return matchesAnnouncementSearch(item, query);
    });
    els.flaggedBtnCount.textContent = String(
      courseMatchedAll.filter((item) => item.isFlagged).length
    );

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
      els.announcementsCountBadge.textContent = copy.postCount(filtered.length);
      els.announcementsGrid.innerHTML = filtered
        .map((item, idx) => renderAnnouncementCardHtml(item, idx))
        .join('');
      els.emptyState.classList.add('is-hidden');
      measureTruncatedAnnouncements();
    } else {
      els.announcementsSection.classList.add('is-hidden');
      els.announcementsGrid.innerHTML = '';
      const hasFilters = Boolean(state.selectedCourse || query || state.flaggedOnly);
      els.emptyState.classList.remove('is-hidden');
      els.emptyTitle.textContent = copy.emptyAnnsTitle;
      els.btnResetFilters.classList.toggle('is-hidden', !hasFilters);
      if (state.flaggedOnly) {
        els.emptyDesc.textContent = copy.emptyAnnsFlagged;
      } else if (hasFilters) {
        els.emptyDesc.textContent = copy.emptyAnnsFiltered;
      } else {
        els.emptyDesc.textContent = copy.emptyAnnsDefault;
      }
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
    const copy = tr();
    const timing = describeTiming(item.dueMs, nowMs);
    const accentClass = `accent-${item.accent_index % 6}`;
    const pastClass = timing.isPast ? ' is-past' : '';
    const dateFmt = new Intl.DateTimeFormat(getDateLocale(), {
      timeZone: AST_TIMEZONE,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const formattedDate = `${dateFmt.format(new Date(item.dueMs))} · <span dir="ltr" style="unicode-bidi:isolate">${escapeHtml(item.time_range)}</span>`;
    const titleText = item.title === 'Final Exam' ? copy.finalExamTitle : item.title;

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
            <span class="doctor-label" dir="auto">${escapeHtml(item.doctor || copy.defaultInstructor)}</span>
            ${item.location ? `<span class="subject-row-dot" aria-hidden="true">·</span><span class="ann-date-full" dir="auto">${escapeHtml(item.location)}</span>` : ''}
          </div>
        </div>

        <div class="subject-row-center">
          <h3 class="subject-row-title" dir="auto">${escapeHtml(titleText)}</h3>
          <span class="urgency-pill ${timing.urgencyClass}">
            <span class="urgency-dot" aria-hidden="true"></span>
            <span class="js-urgency-label">${escapeHtml(timing.urgencyLabel)}</span>
          </span>
        </div>

        <div class="card-lcd subject-row-lcd${timing.isHwActive ? ' is-hw-active' : ''}${timing.isHwCritical ? ' is-hw-critical' : ''}">
          <div class="lcd-countdown-row">
            <span class="lcd-countdown js-countdown">${renderCountdownHtml(timing, nowMs)}</span>
            <span class="lcd-retention">${escapeHtml(item.hijri_date)} ${escapeHtml(copy.hijriSuffix)}</span>
          </div>
          <div class="lcd-datetime">${formattedDate}</div>
        </div>
      </article>
    `;
  }

  function renderFinalExamsView() {
    const copy = tr();
    els.flaggedAnnBanner.classList.add('is-hidden');
    els.flaggedBannerList.innerHTML = '';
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
      els.examsCountBadge.textContent = copy.examCount(filtered.length);
      els.examsGrid.innerHTML = filtered
        .map((item, idx) => renderFinalExamCardHtml(item, nowMs, idx))
        .join('');
      els.emptyState.classList.add('is-hidden');
    } else {
      els.examsSection.classList.add('is-hidden');
      els.examsGrid.innerHTML = '';
      const hasFilters = Boolean(state.selectedCourse || query);
      els.emptyState.classList.remove('is-hidden');
      els.emptyTitle.textContent = copy.emptyExamsTitle;
      els.btnResetFilters.classList.toggle('is-hidden', !hasFilters);
      els.emptyDesc.textContent = hasFilters ? copy.emptyExamsFiltered : copy.emptyExamsDefault;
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
    const shortText = new Intl.DateTimeFormat(getDateLocale(), {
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
        const copy = tr();
        const fileUrl = buildLmsFileDownloadUrl(node.url);
        const extLabel = getFileExtBadge(node.name);
        const recent = isRecentFile(node, nowMs);
        const dateChip = formatFileModifiedChip(node.modified_iso);
        const badgesHtml =
          recent || dateChip.shortText
            ? `<span class="file-leaf-badges">
                ${recent ? `<span class="file-new-badge" title="${escapeHtml(copy.newFileTitle)}">${escapeHtml(copy.newBadge)}</span>` : ''}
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
              title="${escapeHtml(copy.downloadBbPrefix + node.name)}"
            >
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              <span>${escapeHtml(copy.downloadBtn)}</span>
            </a>
          </li>
        `);
      }
    });
    return rows.join('');
  }

  function renderFileCourseCardHtml(courseTree, forceExpand, staggerIndex, nowMs) {
    const copy = tr();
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
          <span class="posted-pill">${escapeHtml(copy.fileCount(stats.files))}</span>
        </div>

        <div class="file-tree-well">
          <ul class="file-tree-list">
            ${renderFileTreeNodesHtml(courseTree.items || [], courseTree.course_slug, forceExpand, nowMs)}
          </ul>
        </div>

        <div class="card-footer-row">
          <span class="doctor-label" dir="auto">${escapeHtml(courseTree.doctor || copy.defaultInstructor)}</span>
          <span class="ann-date-full">${escapeHtml(copy.folderCount(stats.folders))}</span>
        </div>
      </section>
    `;
  }

  function renderFilesView() {
    const copy = tr();
    els.flaggedAnnBanner.classList.add('is-hidden');
    els.flaggedBannerList.innerHTML = '';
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
      els.errorTitle.textContent = copy.errFilesTitle;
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
      els.btnToggleFolders.textContent = allCollapsed ? copy.expandAll : copy.collapseAll;
    }

    if (filteredTrees.length > 0) {
      els.filesSection.classList.remove('is-hidden');
      els.filesCountBadge.textContent = copy.fileCount(totalFiles);
      els.filesGrid.innerHTML = filteredTrees
        .map((ct, idx) => renderFileCourseCardHtml(ct, forceExpand, idx, nowMs))
        .join('');
      els.emptyState.classList.add('is-hidden');
    } else {
      els.filesSection.classList.add('is-hidden');
      els.filesGrid.innerHTML = '';
      const hasFilters = Boolean(state.selectedCourse || query || state.onlyRecentFiles);
      els.emptyState.classList.remove('is-hidden');
      els.emptyTitle.textContent = copy.emptyFilesTitle;
      els.btnResetFilters.classList.toggle('is-hidden', !hasFilters);
      els.emptyDesc.textContent = state.onlyRecentFiles
        ? copy.emptyFilesRecent
        : hasFilters
          ? copy.emptyFilesFiltered
          : copy.emptyFilesDefault;
    }
  }

  function describeWeeklyClass(item, nowMs) {
    const copy = tr();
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
          hwTag: copy.hwTagEndsIn,
          sortMs: 0,
          countdown: copy.schedEndsIn(hwTimeStr),
          urgencyClass: 'urgency-normal',
          urgencyLabel: copy.schedInClass,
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
        hwTag: '',
        sortMs: remSec * 1000,
        countdown: hwTimeStr,
        urgencyClass: 'urgency-soon',
        urgencyLabel: copy.schedToday,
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
    const countdown = isHwActive ? hwTimeStr : copy.schedInDaysHours(d, h);
    return {
      isToday: false,
      inClass: false,
      isHwActive,
      isHwCritical: isHwActive && secUntilStart < 3600,
      hwTimeStr,
      hwTag: '',
      sortMs: secUntilStart * 1000,
      countdown,
      urgencyClass: dayDiff === 1 ? 'urgency-soon' : 'urgency-normal',
      urgencyLabel: dayDiff === 1 ? copy.schedTomorrow : copy.schedWeekly,
    };
  }

  function matchesScheduleSearch(item, query) {
    if (!query) return true;
    const localizedDay = (I18N.ar.dayNames && I18N.ar.dayNames[item.day_name]) || '';
    const haystack = [
      item.course_code,
      item.course_short_name,
      item.course_full_name,
      item.doctor,
      item.day_name,
      localizedDay,
      item.room,
      item.section,
      item.time_range,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  }

  function formatScheduleTimeRange(timeRange) {
    if (state.lang === 'ar') {
      const arTime = String(timeRange || '')
        .replace(/\bAM\b/gi, 'ص')
        .replace(/\bPM\b/gi, 'م');
      return escapeHtml(arTime);
    }
    return `<span dir="ltr" style="unicode-bidi:isolate">${escapeHtml(timeRange)}</span>`;
  }

  function renderScheduleCardHtml(item, nowMs, staggerIndex) {
    const copy = tr();
    const timing = describeWeeklyClass(item, nowMs);
    const accentClass = `accent-${item.accent_index % 6}`;
    const dayLabel = (copy.dayNames && copy.dayNames[item.day_name]) || item.day_name;
    const timeRangeHtml = formatScheduleTimeRange(item.time_range);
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
            <span class="ann-date-full">${escapeHtml(copy.sectionMeta(item.section, item.credits))}</span>
          </div>
        </div>

        <div class="subject-row-center">
          <h3 class="subject-row-title" dir="auto">${escapeHtml(dayLabel)}</h3>
          <span class="urgency-pill ${timing.urgencyClass}">
            <span class="urgency-dot" aria-hidden="true"></span>
            <span class="js-sched-label">${escapeHtml(timing.urgencyLabel)}</span>
          </span>
        </div>

        <div class="card-lcd subject-row-lcd${timing.isHwActive ? ' is-hw-active' : ''}${timing.isHwCritical ? ' is-hw-critical' : ''}">
          <div class="lcd-countdown-row">
            <span class="lcd-countdown js-sched-countdown">${renderCountdownHtml(timing, nowMs)}</span>
            <span class="lcd-retention">${escapeHtml(copy.roomLabel(item.room))}</span>
          </div>
          <div class="lcd-datetime">${timeRangeHtml}</div>
        </div>
      </article>
    `;
  }

  function renderScheduleView() {
    const copy = tr();
    els.flaggedAnnBanner.classList.add('is-hidden');
    els.flaggedBannerList.innerHTML = '';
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
      els.scheduleCountBadge.textContent = copy.classCount(filtered.length);
      els.scheduleGrid.innerHTML = filtered
        .map((item, idx) => renderScheduleCardHtml(item, nowMs, idx))
        .join('');
      els.emptyState.classList.add('is-hidden');
    } else {
      els.scheduleSection.classList.add('is-hidden');
      els.scheduleGrid.innerHTML = '';
      const hasFilters = Boolean(state.selectedCourse || query);
      els.emptyState.classList.remove('is-hidden');
      els.emptyTitle.textContent = copy.emptyScheduleTitle;
      els.btnResetFilters.classList.toggle('is-hidden', !hasFilters);
      els.emptyDesc.textContent = hasFilters
        ? copy.emptyScheduleFiltered
        : copy.emptyScheduleDefault;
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
    updateHeartbeatChrome();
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

  function saveFeedBackup(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {}
  }

  function loadFeedBackup(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function resolveFeedPayload(settledResult, backupKey) {
    if (settledResult.status === 'fulfilled') {
      const payload = settledResult.value || {};
      if (payload.data && !payload.fromCache) {
        saveFeedBackup(backupKey, payload.data);
      }
      return payload;
    }
    const backup = loadFeedBackup(backupKey);
    return backup ? { data: backup, fromCache: true } : null;
  }

  let feedRefreshInFlight = false;
  let lastFeedFetchMs = 0;
  let lastFeedSignatures = {
    deadlines: null,
    announcements: null,
    files: null,
  };
  let swRegistration = null;

  async function fetchJsonFeed(path) {
    const cacheBuster = Date.now();
    const resp = await fetch(`${path}?t=${cacheBuster}`, { cache: 'no-store' });
    if (!resp.ok) {
      throw new Error(`Feed returned HTTP ${resp.status}`);
    }
    const fromCache = resp.headers.get('X-From-Cache') === '1';
    const data = await resp.json();
    return { data, fromCache };
  }

  async function loadFeed({ silent = false } = {}) {
    if (feedRefreshInFlight) return;
    feedRefreshInFlight = true;

    if (!silent) {
      els.loadingState.classList.remove('is-hidden');
      els.errorState.classList.add('is-hidden');
      els.syncStatus.classList.remove('is-error');
      els.syncText.textContent = tr().loadingFeed;
    }

    const prevMeta = {
      dlErr: state.deadlinesError,
      annErr: state.announcementsError,
      filesErr: state.filesError,
      dlCached: state.deadlinesCached,
      annCached: state.announcementsCached,
      filesCached: state.filesCached,
    };

    try {
      const [dlRes, annRes, filesRes, hbRes] = await Promise.allSettled([
        fetchJsonFeed('./deadlines.json'),
        fetchJsonFeed('./announcements.json'),
        fetchJsonFeed('./files.json'),
        fetchJsonFeed(HEARTBEAT_GIST_URL),
      ]);

      let dlCourses = [];
      let annCourses = [];
      let filesCourses = [];

      const dlPayload = resolveFeedPayload(dlRes, 'lms_backup_deadlines');
      if (dlPayload) {
        const { data = {}, fromCache = false } = dlPayload;
        state.deadlinesCached = fromCache;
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

      const annPayload = resolveFeedPayload(annRes, 'lms_backup_announcements');
      if (annPayload) {
        const { data = {}, fromCache = false } = annPayload;
        state.announcementsCached = fromCache;
        annCourses = Array.isArray(data.courses) ? data.courses : [];
        const rawAnns = Array.isArray(data.announcements) ? data.announcements : [];
        const parsedAnns = [];
        for (const item of rawAnns) {
          const parsedMs = item.posted_iso ? Date.parse(item.posted_iso) : NaN;
          const title = String(item.title || 'Course Announcement');
          const body = String(item.body || '');
          const flags = detectAnnouncementFlags(title, body);
          parsedAnns.push({
            id: String(item.id || `${item.course_slug}-${item.title}-${item.posted_iso || ''}`),
            title,
            body,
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
            isFlagged: flags.isFlagged,
            flagKind: flags.flagKind,
            dateHint: flags.dateHint,
          });
        }
        state.announcements = parsedAnns;
        state.announcementsGeneratedAt = data.generated_at || null;
        state.announcementsError = null;
      } else {
        state.announcementsError =
          (annRes.reason && annRes.reason.message) || 'Could not fetch announcements.json';
      }

      const filesPayload = resolveFeedPayload(filesRes, 'lms_backup_files');
      if (filesPayload) {
        const { data = {}, fromCache = false } = filesPayload;
        state.filesCached = fromCache;
        filesCourses = Array.isArray(data.courses) ? data.courses : [];
        state.fileTrees = Array.isArray(data.course_trees) ? data.course_trees : [];
        state.filesGeneratedAt = data.generated_at || null;
        state.filesError = null;
      } else {
        state.fileTrees = [];
        state.filesError =
          (filesRes.reason && filesRes.reason.message) || 'Could not fetch files.json';
      }

      const hbPayload = resolveFeedPayload(hbRes, 'lms_backup_heartbeat');
      if (hbPayload && hbPayload.data && hbPayload.data.last_checked_at) {
        state.lastCheckedAt = String(hbPayload.data.last_checked_at);
      }

      state.courses = mergeCourses(dlCourses, annCourses, filesCourses);

      const nextSignatures = {
        deadlines: dlPayload ? JSON.stringify(dlPayload.data || null) : null,
        announcements: annPayload ? JSON.stringify(annPayload.data || null) : null,
        files: filesPayload ? JSON.stringify(filesPayload.data || null) : null,
      };
      const contentChanged =
        nextSignatures.deadlines !== lastFeedSignatures.deadlines ||
        nextSignatures.announcements !== lastFeedSignatures.announcements ||
        nextSignatures.files !== lastFeedSignatures.files ||
        state.deadlinesError !== prevMeta.dlErr ||
        state.announcementsError !== prevMeta.annErr ||
        state.filesError !== prevMeta.filesErr ||
        state.deadlinesCached !== prevMeta.dlCached ||
        state.announcementsCached !== prevMeta.annCached ||
        state.filesCached !== prevMeta.filesCached;

      lastFeedSignatures = nextSignatures;
      lastFeedFetchMs = Date.now();
      els.loadingState.classList.add('is-hidden');

      if (!silent || contentChanged) {
        renderAll();
      } else {
        updateFeedMetaChrome();
      }
    } finally {
      feedRefreshInFlight = false;
    }
  }

  function maybeRefreshFeed() {
    if (document.visibilityState === 'hidden') return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    if (Date.now() - lastFeedFetchMs < AUTO_REFRESH_INTERVAL_MS) return;
    if (swRegistration) {
      swRegistration.update().catch(() => {});
    }
    loadFeed({ silent: true });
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

    els.btnFlaggedOnly.addEventListener('click', () => {
      state.flaggedOnly = !state.flaggedOnly;
      els.btnFlaggedOnly.classList.toggle('is-active', state.flaggedOnly);
      els.btnFlaggedOnly.setAttribute('aria-pressed', String(state.flaggedOnly));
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

    els.btnLang.addEventListener('click', () => {
      applyLanguage(state.lang === 'ar' ? 'en' : 'ar', { rerender: true, persist: true });
    });

    window.addEventListener('languagechange', () => {
      if (!getSavedLanguage()) {
        applyLanguage(detectDeviceLanguage(), { rerender: true, persist: false });
      }
    });

    els.btnTheme.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    els.btnViewFlaggedAnns.addEventListener('click', () => {
      state.flaggedOnly = true;
      setActiveView('announcements');
    });

    els.flaggedBannerList.addEventListener('click', (e) => {
      const btn = e.target.closest('.flagged-banner-item');
      if (!btn) return;
      openAnnouncementModal(btn.dataset.announcementId, btn);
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
      state.flaggedOnly = false;
      state.onlyRecentFiles = false;
      els.searchInput.value = '';
      els.btnPastDue.classList.add('is-active');
      els.btnPastDue.setAttribute('aria-pressed', 'true');
      els.btnFlaggedOnly.classList.remove('is-active');
      els.btnFlaggedOnly.setAttribute('aria-pressed', 'false');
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
          els.btnToggleFolders.textContent = allCollapsed ? tr().expandAll : tr().collapseAll;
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
    if (els.btnToggleFilters && els.filterDeck) {
      els.btnToggleFilters.addEventListener('click', () => {
        const collapsed = els.filterDeck.classList.toggle('is-collapsed');
        els.btnToggleFilters.setAttribute('aria-expanded', String(!collapsed));
      });
    }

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
      }
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (state.activeView !== 'announcements') return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(measureTruncatedAnnouncements, 120);
    });

    window.addEventListener('offline', () => {
      updateFeedMetaChrome();
    });

    window.addEventListener('online', () => {
      loadFeed({ silent: lastFeedFetchMs > 0 });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        maybeRefreshFeed();
      }
    });

    window.addEventListener('focus', () => {
      maybeRefreshFeed();
    });

    window.addEventListener('pageshow', (e) => {
      if (e.persisted) {
        maybeRefreshFeed();
      }
    });
  }

  let deferredInstallPrompt = null;

  function isRunningStandalone() {
    return (
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
  }

  function updateInstallButtonVisibility() {
    if (!els.btnInstallApp) return;
    const canPrompt = Boolean(deferredInstallPrompt) && !isRunningStandalone();
    els.btnInstallApp.classList.toggle('is-hidden', !canPrompt);
  }

  function initPwaInstall() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('./sw.js')
        .then((reg) => {
          swRegistration = reg;
        })
        .catch(() => {});
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      updateInstallButtonVisibility();
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      updateInstallButtonVisibility();
    });

    updateInstallButtonVisibility();

    if (els.btnInstallApp) {
      els.btnInstallApp.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        try {
          await deferredInstallPrompt.prompt();
          const choice = await deferredInstallPrompt.userChoice;
          if (choice && choice.outcome === 'accepted') {
            deferredInstallPrompt = null;
          }
        } catch (err) {}
        updateInstallButtonVisibility();
      });
    }
  }

  function init() {
    loadPreferences();
    state.activeView = parseViewFromHash();
    syncViewChrome();
    bindEvents();
    initPwaInstall();
    loadFeed();
    setInterval(tickCountdowns, 1000);
    setInterval(maybeRefreshFeed, AUTO_REFRESH_CHECK_MS);
  }

  init();
})();
