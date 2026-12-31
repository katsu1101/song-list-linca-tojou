import {siteConfig} from "@/site";
import { basePath } from "@/site/runtime";

export const checkVersionAndUpdateCache = async (): Promise<void> => {
  const currentBuildVersion = localStorage.getItem("build-version");
  const currentDataVersion = localStorage.getItem("data-version");

  try {
    const [buildRes, dataRes] = await Promise.all([
      fetch(`${basePath}/build-version.json`, {
        cache: "no-cache", // ✅ ブラウザキャッシュを無効化
      }),
      fetch(`${basePath}/${siteConfig.assetDir}/data-version.json`, {
        cache: "no-cache", // ✅ ブラウザキャッシュを無効化
      }),
    ]);

    // 取得できない環境（開発時など）では、HTMLが返ってきてもエラーにしない
    if (!buildRes.ok || !dataRes.ok) return;
    const newBuildVersion = (await buildRes.json()).version;
    const newDataVersion = (await dataRes.json()).version;

    if (newBuildVersion !== currentBuildVersion) {
      console.log("⚠️ ビルドバージョンが変更されました。キャッシュをクリアします...");
      await clearCache();
      localStorage.setItem("build-version", newBuildVersion);
      localStorage.setItem("data-version", newDataVersion);
      location.reload(); // 全体リロード
    } else if (newDataVersion !== currentDataVersion) {
      console.log("🔄 データバージョンが変更されました。データキャッシュのみクリア...");
      await clearCache();
      localStorage.setItem("data-version", newDataVersion);
    }
  } catch (error) {
    console.error("バージョンチェックに失敗しました:", error);
  }
};

const clearCache = async (): Promise<void> => {
  if ("caches" in window) {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map(cache => caches.delete(cache)));
    console.log("✅ キャッシュをクリアしました。");
  }
};
