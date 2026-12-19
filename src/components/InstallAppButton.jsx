import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

function getInstallInstructions() {
  const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  return isAppleMobile
    ? "In Safari, tap Share, then choose Add to Home Screen."
    : "Open your browser menu and choose Install app or Add to Home Screen.";
}

function InstallAppButton() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(() => (
    window.matchMedia("(display-mode: standalone)").matches
    || navigator.standalone === true
  ));
  const [message, setMessage] = useState("");

  useEffect(() => {
    const handleInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleInstalled = () => {
      setInstallPrompt(null);
      setInstalled(true);
      setMessage("NCR Metro has been installed.");
    };

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (installed) return;
    if (!installPrompt) {
      setMessage(getInstallInstructions());
      return;
    }

    try {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      setInstallPrompt(null);
      setMessage(
        outcome === "accepted"
          ? "NCR Metro was added to your home screen."
          : "Installation was canceled."
      );
    } catch (error) {
      console.error("NCR Metro installation prompt failed:", error);
      setMessage("Use your browser menu to install NCR Metro.");
    }
  };

  return (
    <div className="install-action">
      <button
        className="install-button"
        type="button"
        onClick={handleInstall}
        disabled={installed}
      >
        <Download size={15} />
        {installed ? "App installed" : "Install app"}
      </button>
      {message && (
        <div className="install-feedback" role="status">
          <span>{message}</span>
          <button
            type="button"
            className="install-feedback-close"
            aria-label="Dismiss install message"
            onClick={() => setMessage("")}
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

export default InstallAppButton;
