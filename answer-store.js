"use strict";

(function (global) {
  const replies = {
    yes: "پس بذار قصه‌مون از همین‌جا ادامه پیدا کنه. 💗",
    think: "هر وقت آماده بودی، با خیال راحت بهم بگو. 🌷",
    no: "ممنون که صادقانه گفتی؛ برات بهترین‌ها رو می‌خوام."
  };
  const labels = {
    yes: "آره، دوست دارم",
    think: "دوست دارم بیشتر فکر کنم",
    no: "فکر می‌کنم بهتره نه"
  };

  function save(answer, result, buttons) {
    const record = {
      project: "Sajjad and Kimia story",
      answer: answer,
      answerText: labels[answer],
      selectedAt: new Date().toISOString()
    };
    let savedLocally = false;
    try {
      global.localStorage.setItem("sajjad-kimia-story-answer", JSON.stringify(record));
      savedLocally = true;
    } catch (error) {
      savedLocally = false;
    }

    let downloaded = false;
    try {
      const file = new Blob([JSON.stringify(record, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = "kimia-answer-" + record.selectedAt.replace(/[:.]/g, "-") + ".json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      global.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      downloaded = true;
    } catch (error) {
      downloaded = false;
    }

    result.textContent = replies[answer] + " " + (savedLocally ? "روی همین دستگاه ذخیره شد" : "") + " " + (downloaded ? "و فایل پاسخ دانلود شد" : "");
    buttons.forEach(function (button) { button.disabled = true; });
  }

  function bind(result) {
    const buttons = Array.from(document.querySelectorAll("[data-answer]"));
    buttons.forEach(function (button) {
      button.addEventListener("click", function () { save(button.dataset.answer, result, buttons); });
    });
  }

  global.AnswerStore = Object.freeze({ bind: bind });
})(window);
