"use client";

import { Toast as Base } from "@base-ui/react/toast";
import { CheckCircle2, CircleAlert, Info, LoaderCircle, TriangleAlert, X } from "lucide-react";
import { Button } from "./button.js";

export const ToastProvider = Base.Provider;
export const ToastPortal = Base.Portal;
export const ToastViewport = Base.Viewport;
export const ToastRoot = Base.Root;
export const ToastContent = Base.Content;
export const ToastTitle = Base.Title;
export const ToastDescription = Base.Description;
export const ToastClose = Base.Close;
export const ToastAction = Base.Action;
export const useToastManager = Base.useToastManager;
export const createToastManager = Base.createToastManager;

export type ToastType = "default" | "success" | "info" | "warning" | "error" | "loading";

const icons = {
  success: CheckCircle2,
  info: Info,
  warning: TriangleAlert,
  error: CircleAlert,
  loading: LoaderCircle,
};

export type ToasterProps = {
  label: string;
  closeLabel: string;
  portalContainer?: Base.Portal.Props["container"];
};

/** A reusable visual composition; Base UI owns the queue, focus and dismissal. */
export function Toaster({ label, closeLabel, portalContainer }: ToasterProps) {
  const { toasts } = useToastManager();
  return (
    <ToastPortal container={portalContainer}>
      <ToastViewport className="ds-toast-viewport" aria-label={label}>
        {toasts.map((toast) => {
          const Icon = icons[toast.type as keyof typeof icons];
          return (
            <ToastRoot key={toast.id} toast={toast} className="ds-toast">
              <ToastContent className="ds-toast-content">
                {Icon && <Icon aria-hidden="true" className="ds-toast-icon" size={18} />}
                <div className="ds-toast-copy">
                  <ToastTitle className="ds-toast-title" />
                  <ToastDescription className="ds-toast-description" />
                </div>
                {toast.actionProps && (
                  <ToastAction render={<Button intent="outline" size="sm" />} />
                )}
                <ToastClose aria-hidden={false} aria-label={closeLabel} render={<Button intent="ghost" size="icon-sm" />}>
                  <X size={16} aria-hidden="true" />
                </ToastClose>
              </ToastContent>
            </ToastRoot>
          );
        })}
      </ToastViewport>
    </ToastPortal>
  );
}
