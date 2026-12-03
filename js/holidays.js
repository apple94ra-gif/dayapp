
// ==============================
// My Little Days - Holiday System
// ==============================

// 節日設定資料
let holidayConfig = null;

// 政府行事曆快取
const officialHolidayCache = new Map();


// 讀取 holidays.json
async function loadHolidayConfig() {

  if (holidayConfig) {
    return holidayConfig;
  }

  try {

    const response = await fetch("../data/holidays.json");

    if (!response.ok) {
      throw new Error("無法讀取 holidays.json");
    }

    holidayConfig = await response.json();

    return holidayConfig;

  } catch (error) {

    console.error("節日設定載入失敗：", error);

    return null;

  }
}


// 取得台灣政府國定假日資料
async function loadOfficialHolidays(year) {

  if (officialHolidayCache.has(year)) {
    return officialHolidayCache.get(year);
  }

  try {

    const response = await fetch(
      `https://api.pin-yi.me/taiwan-calendar/${year}`
    );

    if (!response.ok) {
      throw new Error(`目前沒有 ${year} 年的政府行事曆資料`);
    }

    const data = await response.json();

    officialHolidayCache.set(year, data);

    return data;

  } catch (error) {

    console.warn("政府假日資料取得失敗：", error);

    return [];

  }
}


// 取得農曆日期
function getLunarDate(date) {

  try {

    const formatter = new Intl.DateTimeFormat(
      "en-u-ca-chinese-nu-latn",
      {
        month: "numeric",
        day: "numeric"
      }
    );

    const parts = formatter.formatToParts(date);

    const monthPart = parts.find(part => part.type === "month");
    const dayPart = parts.find(part => part.type === "day");

    if (!monthPart || !dayPart) {
      return null;
    }

    // 閏月不重複計算一般節日
    if (monthPart.value.toLowerCase().includes("bis")) {
      return null;
    }

    const monthMatch = monthPart.value.match(/\d+/);
    const dayMatch = dayPart.value.match(/\d+/);

    if (!monthMatch || !dayMatch) {
      return null;
    }

    const month = Number(monthMatch[0]);
    const day = Number(dayMatch[0]);

    if (!Number.isInteger(month) || !Number.isInteger(day)) {
      return null;
    }

    return { month, day };

  } catch (error) {

    console.error("農曆日期計算失敗：", error);

    return null;

  }
}


// 判斷某個日期是不是第 N 個星期日
function isNthSunday(year, month, day, nth) {

  const date = new Date(year, month - 1, day);

  const firstDay = new Date(year, month - 1, 1).getDay();

  const firstSunday = firstDay === 0
    ? 1
    : 8 - firstDay;

  const targetDay = firstSunday + (nth - 1) * 7;

  return date.getDay() === 0 && day === targetDay;

}


// 取得農曆節日
function getLunarFestivals(date, config) {

  const lunar = getLunarDate(date);

  if (!lunar) {
    return [];
  }

  const festivals = [];

  config.lunarFestivals.forEach(festival => {

    // 除夕：農曆十二月最後一天
    if (festival.day === "last") {

      const nextDate = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate() + 1
      );

      const nextLunar = getLunarDate(nextDate);

      if (
        lunar.month === 12 &&
        nextLunar &&
        nextLunar.month === 1 &&
        nextLunar.day === 1
      ) {

        festivals.push(festival);

      }

      return;
    }

    // 春節初一至初三
    if (festival.days) {

      if (
        lunar.month === festival.month &&
        festival.days.includes(lunar.day)
      ) {

        festivals.push(festival);

      }

      return;
    }

    // 其他農曆節日
    if (
      lunar.month === festival.month &&
      lunar.day === festival.day
    ) {

      festivals.push(festival);

    }

  });

  return festivals;

}


// 取得固定日期及星期規則節日
function getSolarFestivals(year, month, day, config) {

  return config.solarFestivals.filter(festival => {

    if (festival.month !== month) {
      return false;
    }

    // 固定日期
    if (festival.day !== undefined) {
      return festival.day === day;
    }

    // 母親節
    if (festival.rule === "secondSunday") {
      return isNthSunday(year, month, day, 2);
    }

    // 父親節
    if (festival.rule === "thirdSunday") {
      return isNthSunday(year, month, day, 3);
    }

    return false;

  });

}


// 建立節日標籤
function createHolidayLabel(festival) {

  const label = document.createElement("span");

  label.className = "holiday-label";
  label.textContent = festival.name;

  const category = festival.category;

  label.style.color =
    holidayConfig.categories[category]?.color || "#999999";

  return label;

}


// 顯示日曆節日
async function renderCalendarHolidays(year, month) {

  const config = await loadHolidayConfig();

  if (!config) {
    return;
  }

  // 取得政府行事曆
  const officialData = await loadOfficialHolidays(year);

  // 取得當月所有日期格
  const dayCells = document.querySelectorAll(
    "#calendarGrid .day[data-date]"
  );

  dayCells.forEach(dayCell => {

    // 清除舊節日標籤
    dayCell.querySelectorAll(".holiday-label").forEach(label => {
      label.remove();
    });

    // 清除舊分類
    dayCell.classList.remove(
      "has-holiday",
      "holiday-national",
      "holiday-festival",
      "holiday-traditional",
      "holiday-international",
      "holiday-commemorative"
    );

    const dateText = dayCell.dataset.date;

    const yearNumber = Number(dateText.slice(0, 4));
    const monthNumber = Number(dateText.slice(4, 6));
    const dayNumber = Number(dateText.slice(6, 8));

    const date = new Date(
      yearNumber,
      monthNumber - 1,
      dayNumber
    );

    const festivals = [];

    // 1. 政府公告放假日
    const official = officialData.find(item => {
      return item.date === dateText;
    });

    if (
      official &&
      official.isHoliday &&
      official.caption
    ) {

      festivals.push({
        name: official.caption,
        category: "national"
      });

    }

    // 2. 農曆節日
    festivals.push(
      ...getLunarFestivals(date, config)
    );

    // 3. 國際節日及紀念日
    festivals.push(
      ...getSolarFestivals(
        yearNumber,
        monthNumber,
        dayNumber,
        config
      )
    );

    // 避免同一天重複顯示相同名稱
    const uniqueFestivals = festivals.filter(
      (festival, index, array) =>
        array.findIndex(item =>
          item.name === festival.name
        ) === index
    );

    // 顯示節日
    uniqueFestivals.forEach(festival => {

      // 建立標籤
      const label = createHolidayLabel(festival);

      dayCell.appendChild(label);

      dayCell.classList.add("has-holiday");

      // 分成兩種分類
      const category =
        festival.category === "national"
          ? "national"
          : "festival";

      dayCell.classList.add(`holiday-${category}`);

    });

  });

}


// 提供給 calendar.js 使用
window.renderCalendarHolidays = renderCalendarHolidays;
