import { useCallback, useEffect, useState } from "react";

export const THEME_STORAGE_KEY = "todo-app-theme";

// 初期テーマの決定：保存済みの選択 > OS の設定（prefers-color-scheme）
export const getInitialDarkMode = (): boolean => {
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === "dark") return true;
  if (stored === "light") return false;
  // matchMedia が無い環境（テスト等）ではライトを既定にする
  if (typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
};

const applyDarkClass = (isDark: boolean) => {
  document.documentElement.classList.toggle("dark", isDark);
};

// ダークモードの状態管理。<html> に dark クラスを付け外しし、選択を localStorage に保存する。
// 初回描画時のチラつき防止は index.html の初期化スクリプト側でも行っている。
const useDarkMode = () => {
  const [isDark, setIsDark] = useState<boolean>(() => getInitialDarkMode());

  useEffect(() => {
    applyDarkClass(isDark);
  }, [isDark]);

  const toggleDarkMode = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      window.localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
      return next;
    });
  }, []);

  return { isDark, toggleDarkMode };
};

export default useDarkMode;
