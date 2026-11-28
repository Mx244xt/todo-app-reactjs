import { Component, ErrorInfo, ReactNode } from "react";

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
};

// 起動時・描画時の例外で画面が真っ白になるのを防ぐフォールバック。
// 例外を捕捉したら、再読み込みボタンのある簡易画面を表示する。
class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
          <h1 className="text-xl font-bold">エラーが発生しました</h1>
          <p className="text-sm text-gray-600">
            申し訳ありません。画面の表示中に問題が発生しました。
            <br />
            再読み込みしても直らない場合は、時間をおいて再度お試しください。
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="rounded bg-blue-500 px-6 py-2 font-bold text-white hover:bg-blue-600"
          >
            再読み込み
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
