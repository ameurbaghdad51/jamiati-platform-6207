import { useEffect, useRef } from "react";
export function Modal({
  children,
  className,
  label,
  close,
  busy = false,
}: {
  children: React.ReactNode;
  className: string;
  label: string;
  close: () => void;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    const dialog = ref.current;
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      {children}
    </dialog>
  );
}
