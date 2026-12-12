import React from "react";
import { MARKET_DISCLAIMER_TEXT, type LegalDocId } from "../data/legalDocs";

interface SiteFooterProps {
  onOpenLegal: (docId: LegalDocId) => void;
  onNavigate?: (path: string) => void;
  className?: string;
}

const DOC_PATH_MAP: Record<LegalDocId, string> = {
  terms: "/terms",
  privacy: "/privacy",
  disclaimer: "/disclaimer",
  refund: "/refunds",
  acceptable_use: "/acceptable-use",
  contact: "/contact",
};

export const SiteFooter: React.FC<SiteFooterProps> = ({
  onOpenLegal,
  onNavigate,
  className = "",
}) => {
  const handleLegalNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    docId: LegalDocId
  ) => {
    e.preventDefault();
    onOpenLegal(docId);
  };

  return (
    <footer
      className={`border-t border-[#E2E5F1] bg-white text-slate-500 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-4">
        <p className="text-[11px] leading-relaxed text-slate-500 max-w-5xl">
          <strong className="text-[#1E1B4B]">Market Information Disclaimer:</strong>{" "}
          {MARKET_DISCLAIMER_TEXT}
        </p>

        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-600 font-medium">
            <span>© 2026 Ventory. All rights reserved.</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <a
              href="mailto:ventoryservice@gmail.com"
              className="text-[#4338CA] hover:text-[#1E1B4B] hover:underline"
            >
              ventoryservice@gmail.com
            </a>
          </div>

          <nav
            aria-label="Legal and support links"
            className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-[#4338CA]"
          >
            <a
              href="/pricing"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate("/pricing");
                }
              }}
              className="hover:text-[#1E1B4B] hover:underline"
            >
              Pricing
            </a>
            <a
              href={DOC_PATH_MAP.terms}
              onClick={(e) => handleLegalNav(e, "terms")}
              className="hover:text-[#1E1B4B] hover:underline"
            >
              Terms of Service
            </a>
            <a
              href={DOC_PATH_MAP.privacy}
              onClick={(e) => handleLegalNav(e, "privacy")}
              className="hover:text-[#1E1B4B] hover:underline"
            >
              Privacy Policy
            </a>
            <a
              href={DOC_PATH_MAP.refund}
              onClick={(e) => handleLegalNav(e, "refund")}
              className="hover:text-[#1E1B4B] hover:underline"
            >
              Refund Policy
            </a>
            <a
              href={DOC_PATH_MAP.disclaimer}
              onClick={(e) => handleLegalNav(e, "disclaimer")}
              className="hover:text-[#1E1B4B] hover:underline"
            >
              Disclaimer
            </a>
            <a
              href={DOC_PATH_MAP.acceptable_use}
              onClick={(e) => handleLegalNav(e, "acceptable_use")}
              className="hover:text-[#1E1B4B] hover:underline"
            >
              Acceptable Use
            </a>
            <a
              href={DOC_PATH_MAP.contact}
              onClick={(e) => handleLegalNav(e, "contact")}
              className="hover:text-[#1E1B4B] hover:underline"
            >
              Contact
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
};
