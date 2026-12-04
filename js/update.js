
/* ==============================
   My Little Days - Auto Update
============================== */

const APP_VERSION = "1.0.1";

let refreshing = false;

// 新版接管頁面時，自動重新載入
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


// 開啟 App 時檢查更新
async function checkAppUpdate() {

  if (!("serviceWorker" in navigator)) return;

  try {

    // 取得目前的 Service Worker
    const registration =
      await navigator.serviceWorker.getRegistration();

    if (!registration) {
      console.warn("尚未註冊 Service Worker");
      return;
    }

    // 主動檢查 Service Worker 是否有新版
    await registration.update();

    // 取得最新版本資訊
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

      console.log("偵測到版本差異，等待新版 Service Worker 更新");

    } else {

      console.log("目前已是最新版本");

    }

  } catch (error) {

    console.error("更新檢查失敗：", error);

  }

}


// 網頁載入後執行
window.addEventListener("load", checkAppUpdate);
