"use strict";

// Times match the supplied 2:40 MP3. Scene anchors follow the supplied LRC, including theater at 01:20, dinner at 01:30, and the final choice at 02:28.
window.STORY_CONFIG = Object.freeze({
  duration: 160.056,
  choiceTime: 148,
  audio: "assets/audio/kimia-story.mp3",
  lyrics: "assets/audio/kimia-story.lrc",
  backgrounds: {
    event: "assets/backgrounds/event-entrance.jpg",
    walk: "assets/backgrounds/event-entrance.jpg",
    board: "assets/backgrounds/event-entrance.jpg",
    "drive-home": "assets/backgrounds/night-road.jpg",
    home: "assets/backgrounds/home-exterior.jpg",
    chat: "assets/backgrounds/bedroom-chat.jpg",
    "date-plan": "assets/backgrounds/bedroom-chat.jpg",
    pickup: "assets/backgrounds/night-road.jpg",
    "drive-theater": "assets/backgrounds/night-road.jpg",
    "theater-exterior": "assets/backgrounds/theater-exterior.jpg",
    theater: "assets/backgrounds/theater-interior-open.jpg",
    dinner: "assets/backgrounds/restaurant-night.jpg",
    "after-dinner": "assets/backgrounds/final-night-garden.jpg",
    proposal: "assets/backgrounds/final-night-garden.jpg",
    ending: "assets/backgrounds/final-night-garden.jpg"
  },
  cues: [
    { time: 0, id: "event", label: "شبِ ایونت", status: "قصه از یک شب معمولی شروع می‌شود." },
    { time: 34, id: "walk", label: "راه تا ماشین", status: "سجاد آرام‌آرام راهِ ال ۹۰ را می‌گیرد." },
    { time: 46, id: "board", label: "سوارشدن", status: "سجاد سوار می‌شود و درِ ماشین بسته می‌شود." },
    { time: 50, id: "drive-home", label: "راهِ خانه", status: "ال ۹۰ از ایونت دور می‌شود." },
    { time: 57, id: "home", label: "خانه‌ی سجاد", status: "سجاد از ایونت برمی‌گردد و به خانه می‌رسد." },
    { time: 60, id: "chat", label: "چند روز بعد", status: "در خانه‌ی سجاد روزها می‌گذرند و پیام‌ها ردوبدل می‌شوند." },
    { time: 64, id: "date-plan", label: "قرارِ تئاتر", status: "برای یک شبِ تئاتر قرار می‌گذارند." },
    { time: 67, id: "pickup", label: "قرار شد ببینمت", status: "سجاد به قرار می‌رسد و کیمیا را می‌بیند." },
    { time: 72, id: "drive-theater", label: "راهِ تئاتر", status: "این بار مسیر را با هم ادامه می‌دهند." },
    { time: 76, id: "theater-exterior", label: "جلوی تئاتر", status: "چراغ‌های ورودی تئاتر روشن‌اند." },
    { time: 80, id: "theater", label: "تئاتر", status: "با شنیدنِ تئاتر، پرده و نور صحنه ظاهر می‌شوند." },
    { time: 90, id: "dinner", label: "شام", status: "بعد از نمایش، میز شام آماده است." },
    { time: 112, id: "after-dinner", label: "قدم‌زدن شبانه", status: "بعد از شام، شب آرام‌تر می‌شود." },
    { time: 140, id: "proposal", label: "یک سؤال", status: "یک سؤال برای ادامه‌ی این قصه می‌ماند." },
    { time: 148, id: "ending", label: "انتخاب", status: "پایان قصه با جواب کیمیا ثبت می‌شود." }
  ]
});
