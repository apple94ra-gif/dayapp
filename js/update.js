
/* ==============================
   My Little Days - Auto Update
============================== */

const APP_VERSION = "1.0.3";

let refreshing = false;

// 新版接管後自動重新載入
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener(
    "controllerchange",
    () => {
      if (refreshing) return;

      refreshing = true;
      console.log("新版已啟用，重新載入 App");

      window.location.reload();
    }
  );
}

// 檢查 App 更新
async function checkAppUpdate() {
  if (!("serviceWorker" in navigator)) return;

  try {
    const registration =
      await navigator.serviceWorker.getRegistration("./");

    if (!registration) {
      console.warn("尚未註冊 Service Worker");
      return;
    }

    // 主動檢查新版 Service Worker
    await registration.update();

    // 取得最新版本
    const response = await fetch(
      "../version.json?t=" + Date.now(),
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("無法取得版本資訊");
    }

    const data = await response.json();

    console.log("目前 App 版本：", APP_VERSION);
    console.log("GitHub 最新版本：", data.version);

    if (data.version !== APP_VERSION) {
      console.log("偵測到新版，等待更新完成");
    } else {
      console.log("目前已是最新版本");
    }

  } catch (error) {
    console.error("更新檢查失敗：", error);
  }
}

window.addEventListener("load", checkAppUpdate);
