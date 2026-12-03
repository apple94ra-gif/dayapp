
// 取得 HTML 元素
const yearSelect = document.getElementById("yearSelect");
const monthSelect = document.getElementById("monthSelect");
const calendarGrid = document.getElementById("calendarGrid");
const calendarTitle = document.getElementById("calendarTitle");

// 取得今天的日期
const today = new Date();

const currentYear = today.getFullYear();
const currentMonth = today.getMonth() + 1;
const currentDate = today.getDate();

// 建立年份選單
for (let year = 1900; year <= 2100; year++) {

  const option = document.createElement("option");

  option.value = year;
  option.textContent = year;

  yearSelect.appendChild(option);
}

// 建立月份選單
for (let month = 1; month <= 12; month++) {

  const option = document.createElement("option");

  option.value = month;
  option.textContent = month;

  monthSelect.appendChild(option);
}

// 預設顯示現在的年月
yearSelect.value = currentYear;
monthSelect.value = currentMonth;


// 顯示日曆
function renderCalendar() {

  // 取得選擇的年月
  const year = Number(yearSelect.value);
  const month = Number(monthSelect.value);

  // 更新年月標題
  calendarTitle.textContent = `${year} 年 ${month} 月`;

  // 計算當月第一天是星期幾
  const firstDay = new Date(year, month - 1, 1).getDay();

  // 計算當月總天數
  const daysInMonth = new Date(year, month, 0).getDate();

  // 清空舊日曆
  calendarGrid.innerHTML = "";

  // 建立星期標題
  const weekdays = ["日", "一", "二", "三", "四", "五", "六"];

  weekdays.forEach(weekday => {

    const cell = document.createElement("div");

    cell.className = "weekday";
    cell.textContent = weekday;

    calendarGrid.appendChild(cell);

    // 載入當月節日
  if (window.renderCalendarHolidays) {
    window.renderCalendarHolidays(year, month);
  }

  });

  // 建立月初空白格
  for (let i = 0; i < firstDay; i++) {

    const emptyCell = document.createElement("div");

    emptyCell.className = "day empty";

    calendarGrid.appendChild(emptyCell);

  }

  // 建立日期
  for (let day = 1; day <= daysInMonth; day++) {

    const dayCell = document.createElement("div");

    dayCell.className = "day";
    dayCell.textContent = day;

    // 星期六、星期日標記
    const date = new Date(year, month - 1, day);

    if (date.getDay() === 0 || date.getDay() === 6) {
    dayCell.classList.add("weekend");
    }

    // 建立日期識別碼，提供節日系統使用
    dayCell.dataset.date =
      `${year}${String(month).padStart(2, "0")}${String(day).padStart(2, "0")}`;

    // 標記今天
    if (
      year === currentYear &&
      month === currentMonth &&
      day === currentDate
    ) {

      dayCell.classList.add("today");

    }

    calendarGrid.appendChild(dayCell);

  }

}


// 選擇年份時更新日曆
yearSelect.addEventListener("change", renderCalendar);

// 選擇月份時更新日曆
monthSelect.addEventListener("change", renderCalendar);

// 第一次載入
renderCalendar();
