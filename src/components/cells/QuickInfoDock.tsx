import React, { useEffect, useRef, useState } from "react";
import { Mail, Server, X } from "lucide-react";
import { CONTACT_CHANNELS } from "../../data/contactChannels";
import { scrollToSectionId } from "@shared/sectionNavigation";
import {
  DEPLOYMENT_COUNT_EVENT,
  isValidDeploymentCount,
  parseDeploymentCount,
} from "@shared/deploymentCount";
import en from "../../locales/en-GB.json";
import es from "../../locales/es-MX.json";

interface QuickInfoDockProps {
  lang?: string;
  deploymentCount?: number;
}

export const QuickInfoDock: React.FC<QuickInfoDockProps> = ({
  lang = "en-GB",
  deploymentCount,
}) => {
  const i18n = lang === "es-MX" ? es : en;
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [currentDeploymentCount, setCurrentDeploymentCount] = useState<
    number | null
  >(isValidDeploymentCount(deploymentCount) ? deploymentCount : null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const openContactModal = (trigger: HTMLButtonElement) => {
    lastTriggerRef.current = trigger;
    setIsContactOpen(true);
  };

  const closeModal = () => {
    setIsContactOpen(false);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  };

  useEffect(() => {
    const handleDeploymentCount = (event: Event) => {
      const count = parseDeploymentCount(event);
      if (count !== null) setCurrentDeploymentCount(count);
    };

    window.addEventListener(DEPLOYMENT_COUNT_EVENT, handleDeploymentCount);
    return () =>
      window.removeEventListener(DEPLOYMENT_COUNT_EVENT, handleDeploymentCount);
  }, []);

  useEffect(() => {
    if (!isContactOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key !== "Tab") return;

      const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isContactOpen]);

  const dockItems: {
    kind: "deployments" | "contact";
    label: string;
    tooltip: string;
    tooltipId: string;
    icon: React.ReactNode;
  }[] = [
    ...(currentDeploymentCount === null
      ? []
      : [
          {
            kind: "deployments" as const,
            label: i18n["home.sheet.04"],
            tooltip: i18n["deploy.heading"],
            tooltipId: "quick-deployments-tooltip",
            icon: <Server size={15} aria-hidden="true" />,
          },
        ]),
    {
      kind: "contact",
      label: i18n["nav.contact"],
      tooltip: i18n["quick.contactTooltip"],
      tooltipId: "quick-contact-tooltip",
      icon: <Mail size={15} aria-hidden="true" />,
    },
  ];

  return (
    <>
      <div
        role="region"
        aria-label={i18n["quick.dockAria"]}
        className="fixed right-4 bottom-4 z-30 flex flex-row items-center gap-2 sm:right-6 sm:bottom-6"
      >
        {dockItems.map(({ kind, label, tooltip, tooltipId, icon }) => (
          <div key={kind} className="group relative flex items-center">
            <span
              id={tooltipId}
              role="tooltip"
              className={`pointer-events-none absolute right-full top-1/2 mr-2.5 w-max max-w-[230px] -translate-y-1/2 border border-(--color-line) bg-(--color-ink) px-2.5 py-1.5 text-xs leading-snug text-(--color-sheet) shadow-md transition-opacity duration-150 dark:border-(--color-dark-line) dark:bg-(--color-dark-ink) dark:text-(--color-dark-paper) ${
                isContactOpen
                  ? "opacity-0"
                  : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
              }`}
            >
              {tooltip}
            </span>
            <button
              type="button"
              aria-describedby={tooltipId}
              aria-label={
                kind === "deployments"
                  ? `${label} (${currentDeploymentCount})`
                  : label
              }
              aria-haspopup={kind === "contact" ? "dialog" : undefined}
              aria-expanded={kind === "contact" ? isContactOpen : undefined}
              onClick={(e) => {
                if (kind === "deployments") {
                  scrollToSectionId("deployments");
                } else {
                  openContactModal(e.currentTarget);
                }
              }}
              className="focus-ring sheet-rule inline-flex cursor-pointer items-center gap-2 bg-(--color-sheet)/95 px-3.5 py-2 font-mono text-xs font-medium text-(--color-ink) shadow-md backdrop-blur-md transition-colors duration-200 hover:border-(--color-cobalt) hover:text-(--color-cobalt) dark:bg-(--color-dark-sheet)/95 dark:text-(--color-dark-ink) dark:hover:border-(--color-dark-cobalt) dark:hover:text-(--color-dark-cobalt)"
            >
              <span className="text-(--color-cobalt) dark:text-(--color-dark-cobalt)">
                {icon}
              </span>
              <span>{label}</span>
              {kind === "deployments" && (
                <span className="border-l border-(--color-line) pl-2 tabular-nums dark:border-(--color-dark-line)">
                  {currentDeploymentCount}
                </span>
              )}
            </button>
          </div>
        ))}
      </div>

      {isContactOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-modal-title"
            className="sheet-rule max-h-[85vh] w-full max-w-[42rem] overflow-y-auto bg-(--color-sheet) text-(--color-ink) shadow-xl dark:bg-(--color-dark-sheet) dark:text-(--color-dark-ink)"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-(--color-line) bg-(--color-sheet) px-5 py-3.5 dark:border-(--color-dark-line) dark:bg-(--color-dark-sheet)">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] tracking-[0.12em] text-(--color-cobalt) uppercase dark:text-(--color-dark-cobalt)">
                  {i18n["home.hero.sheet"]} 03
                </span>
                <span
                  aria-hidden="true"
                  className="text-(--color-line) dark:text-(--color-dark-line)"
                >
                  /
                </span>
                <h2
                  id="quick-modal-title"
                  className="font-display text-lg font-semibold text-(--color-ink) dark:text-(--color-dark-ink)"
                >
                  {i18n["contact.title"]}
                </h2>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeModal}
                aria-label={i18n["quick.close"]}
                className="focus-ring inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-(--color-line) text-(--color-muted) transition-colors hover:border-(--color-cobalt) hover:text-(--color-ink) dark:border-(--color-dark-line) dark:text-(--color-dark-muted) dark:hover:border-(--color-dark-cobalt) dark:hover:text-(--color-dark-ink)"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              <div className="space-y-5">
                <p className="text-sm leading-relaxed text-(--color-muted) sm:text-base dark:text-(--color-dark-muted)">
                  {i18n["contact.description"]}
                </p>

                <ul className="grid gap-3 sm:grid-cols-2">
                  {CONTACT_CHANNELS.map((channel) => (
                    <li key={channel.label}>
                      <a
                        href={channel.href}
                        target={
                          channel.href.startsWith("mailto:")
                            ? undefined
                            : "_blank"
                        }
                        rel="noopener noreferrer"
                        className="sheet-rule focus-ring group flex h-full flex-col gap-1 bg-(--color-bg) p-4 transition-colors duration-200 hover:border-(--color-cobalt) hover:bg-(--color-paper) dark:bg-(--color-dark-bg) dark:hover:border-(--color-dark-cobalt) dark:hover:bg-(--color-dark-paper)"
                      >
                        <span className="font-display text-sm font-semibold text-(--color-ink) transition-colors group-hover:text-(--color-cobalt) dark:text-(--color-dark-ink) dark:group-hover:text-(--color-dark-cobalt)">
                          {channel.label}
                        </span>
                        <span className="break-all font-mono text-xs text-(--color-muted) dark:text-(--color-dark-muted)">
                          {channel.detail}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
