import { CookiesProvider } from "react-cookie";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ErrorBoundary from "./components/base/ErrorBoundary";
import { ConfirmationDialogProvider } from "./providers/ConfirmDialogContext";
import { RouterConfig } from "./routes/RouterConfig";

// アプリ全体のプロバイダ構成。
// useCookies（react-cookie）は CookiesProvider が無いと
// "Missing <CookiesProvider>" を投げて画面が真っ白になるため、
// 必ずここで全体を包むこと。ErrorBoundary は起動時例外の受け皿。
const App = () => {
  return (
    <ErrorBoundary>
      <CookiesProvider>
        <ConfirmationDialogProvider>
          <RouterConfig />
          <ToastContainer />
        </ConfirmationDialogProvider>
      </CookiesProvider>
    </ErrorBoundary>
  );
};

export default App;
