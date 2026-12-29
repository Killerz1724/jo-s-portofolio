"use client";
import clsxm from "@riverfl0w/clsxm";
import Icon from "@mdi/react";
import Notify from "./CustomToast";

interface CopyClipboardProps {
  leftIcon?: string;
  displayText: string | null;
  textCopy: string;
  className?: string;
  ariaLabel?: string;
  iconSize?: number;
}

export default function CopyClipboard({
  leftIcon,
  displayText,
  textCopy,
  className,
  ariaLabel,
  iconSize = 1.2,
}: CopyClipboardProps) {
  async function handleClick() {
    try {
      await navigator.clipboard.writeText(textCopy);
      Notify({ message: "Copied to clipboard" });
    } catch (error: unknown) {
      Notify({
        message:
          error instanceof Error ? error.message : "Failed to copy to clipboard",
      });
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel || `Copy ${textCopy} to clipboard`}
      className={clsxm(
        "inline-flex items-center justify-center cursor-pointer",
        className
      )}
    >
      {leftIcon && <Icon path={leftIcon} size={iconSize} color="currentColor" />}
      {displayText}
    </button>
  );
}
