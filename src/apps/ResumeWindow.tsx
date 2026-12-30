import { createSignal, createEffect, Show, onCleanup } from "solid-js";
import { useDraggable } from "@/hooks/useDraggable";
import { bringToFront, getZIndex, unregisterWindow } from "@/stores/windowStore";
import "@/pages/Desktop/style/window.css";
import { MODULE_ID } from "@/module/module-id";
import { useDeviceType } from "@/hooks/useDeviceType";
import { social } from "@/stores/socialStore";

interface ResumeWindowProps {
  isOpen: boolean;
  onClose: () => void;
  onMinimize: () => void;
  onRestore: () => void;
}

const WINDOW_ID = MODULE_ID.resume;

function resolveResumeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.pathname.startsWith("/_emdash/")) {
        return `${parsed.pathname}${parsed.search}`;
      }
    } catch { }
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return trimmed;
  }
  return `/_emdash/api/media/file/${encodeURIComponent(trimmed)}`;
}

function getDownloadFilename(value: string): string {
  const lastSegment = value.trim().split("/").pop()?.split("?")[0] || "";
  return lastSegment.toLowerCase().endsWith(".pdf") ? lastSegment : "resume.pdf";
}

export default function ResumeWindow(props: ResumeWindowProps) {
  return (
    <Show when={props.isOpen}>
      <ContentResumeWindow
        onClose={props.onClose}
        onMinimize={props.onMinimize}
        onRestore={props.onRestore}
      />
    </Show>
  );
}

interface PropsContentResumeWindow {
  onClose: () => void;
  onMinimize: () => void;
  onRestore: () => void;
}

function ContentResumeWindow(props: PropsContentResumeWindow) {
  const [isMaximized, setIsMaximized] = createSignal(false);
  const [blobUrl, setBlobUrl] = createSignal<string | null>(null);
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);

  const defaultPosition = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const draggable = useDraggable({ x: defaultPosition.x, y: defaultPosition.y });
  const deviceType = useDeviceType();

  let currentObjectUrl: string | null = null;
  const revokeCurrentUrl = () => {
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
  };

  const resolvedUrl = () => resolveResumeUrl(social.resume || "");
  const downloadFilename = () => getDownloadFilename(social.resume || "");

  createEffect(() => {
    const resumeUrl = resolvedUrl();
    revokeCurrentUrl();
    setBlobUrl(null);
    setError(null);

    if (!resumeUrl) {
      setError("Resume link is not available.");
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    (async () => {
      try {
        const res = await fetch(resumeUrl, { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`Failed to load resume (${res.status})`);
        }
        const rawBlob = await res.blob();
        const pdfBlob =
          rawBlob.type === "application/pdf"
            ? rawBlob
            : new Blob([rawBlob], { type: "application/pdf" });

        if (controller.signal.aborted) return;

        currentObjectUrl = URL.createObjectURL(pdfBlob);
        setBlobUrl(currentObjectUrl);
      } catch (err: any) {
        if (err?.name === "AbortError") return;
        setError(err?.message || "Failed to load resume PDF.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    })();

    onCleanup(() => {
      controller.abort();
    });
  });

  onCleanup(() => {
    revokeCurrentUrl();
    unregisterWindow(WINDOW_ID);
  });

  const handleDownload = () => {
    const url = blobUrl();
    if (!url) return;
    const link = document.createElement("a");
    link.href = url;

    link.download = 'Aqshol Resume';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleClose = () => props.onClose();
  const handleMinimize = () => props.onMinimize();
  const handleMaximize = () => setIsMaximized(!isMaximized());

  const handleTitleBarClick = () => {
    bringToFront(WINDOW_ID);
  };

  return (
    <div
      class="window resume-window"
      classList={{
        "window-maximized": isMaximized(),
        "resume-window-mobile": deviceType() === "mobile" && !isMaximized(),
        "resume-window-desktop": deviceType() === "desktop" && !isMaximized()
      }}
      style={{
        position: isMaximized() ? "fixed" : "absolute",
        left: isMaximized() ? "0" : `${draggable.position().x}px`,
        top: isMaximized() ? "0" : `${draggable.position().y}px`,
        "z-index": getZIndex(WINDOW_ID),
      }}
      onMouseDown={handleTitleBarClick}
    >
      <div
        class="title-bar"
        onMouseDown={!isMaximized() ? draggable.handleMouseDown : undefined}
      >
        <div class="title-bar-text">Resume</div>
        <div class="title-bar-controls">
          <button aria-label="Minimize" onClick={handleMinimize}></button>
          <button aria-label="Maximize" onClick={handleMaximize}></button>
          <button aria-label="Close" onClick={handleClose}></button>
        </div>
      </div>
      <div
        class="window-body"
        style={{
          border: "1px solid black",
          height: "450px",
          display: "flex",
          "flex-direction": "column",
        }}
      >
        <div
          style={{
            display: "flex",
            "align-items": "center",
            gap: "6px",
            padding: "4px 6px",
            "border-bottom": "1px solid #808080",
          }}
        >
          <button type="button" disabled={!blobUrl() || loading()} onClick={handleDownload}>
            Download PDF
          </button>
          <Show when={blobUrl() || resolvedUrl()}>
            <a
              href={blobUrl() || resolvedUrl()}
              target="_blank"
              rel="noopener noreferrer"
              style={{ "font-size": "12px" }}
            >
              Open in new tab
            </a>
          </Show>
        </div>

        <Show when={loading()}>
          <div style={{ margin: "auto", "font-size": "12px" }}>Loading resume...</div>
        </Show>

        <Show when={!loading() && error()}>
          <div style={{ margin: "auto", "text-align": "center", padding: "16px", "font-size": "12px" }}>
            <p>{error()}</p>
            <Show when={resolvedUrl()}>
              <a href={resolvedUrl()} target="_blank" rel="noopener noreferrer">
                Open resume in new tab
              </a>
            </Show>
          </div>
        </Show>

        <Show when={!loading() && !error() && blobUrl()}>
          {(url) => (
            <object
              data={url()}
              type="application/pdf"
              class="resume-iframe"
              style={{ width: "100%", height: "100%", flex: "1" }}
            >
              <div style={{ padding: "16px", "text-align": "center", "font-size": "12px" }}>
                <p>Unable to display PDF inline.</p>
                <a href={url()} download={downloadFilename()}>
                  Download Resume PDF
                </a>
              </div>
            </object>
          )}
        </Show>
      </div>
    </div>
  );
}
