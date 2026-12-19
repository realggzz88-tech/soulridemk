import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from "@/components/ui/toast";
import { usePhrase } from "@/locales/phrase";

export function Toaster() {
  const { toasts } = useToast();
  const t = usePhrase();

  useEffect(() => {
    const fix = () => {
      document.querySelectorAll<HTMLElement>('span[aria-hidden="true"][tabindex="0"]').forEach((node) => {
        if (node.style.position === "fixed" && node.style.width === "1px") node.tabIndex = -1;
      });
    };
    fix();
    const observer = new MutationObserver(fix);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["tabindex"] });
    return () => observer.disconnect();
  }, [toasts]);

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props}>
            <div className="grid gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && <ToastDescription>{description}</ToastDescription>}
            </div>
            {action}
            <ToastClose />
          </Toast>
        );
      })}
      <ToastViewport label={t("toast.region")} />
    </ToastProvider>
  );
}
