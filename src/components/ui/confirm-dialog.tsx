"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/components/shell/app-provider";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: () => void;
  danger?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
};

export function ConfirmDialog(props: ConfirmDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const { t } = useApp();

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (props.open && !node.open) {
      node.showModal();
      cancel.current?.focus();
    } else if (!props.open && node.open) node.close();
    return () => {
      if (node.open) node.close();
    };
  }, [props.open]);

  return (
    <dialog
      ref={dialog}
      className="dialog"
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description"
      onCancel={props.onClose}
      onClose={props.onClose}
    >
      <h2 id="dialog-title">{props.title}</h2>
      <p id="dialog-description">{props.description}</p>
      {props.children}
      <div className="dialog-actions">
        <button ref={cancel} className="button secondary" type="button" onClick={props.onClose}>
          {t("cancel")}
        </button>
        <button
          className={`button ${props.danger ? "danger" : "primary"}`}
          type="button"
          disabled={props.disabled}
          onClick={props.onConfirm}
        >
          {props.confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
