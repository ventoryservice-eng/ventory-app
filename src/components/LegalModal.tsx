import React, { useState } from "react";
import { Download, ShieldCheck, Trash2, X } from "lucide-react";
import {
  LEGAL_DOCUMENTS,
  LEGAL_DOC_ORDER,
  type LegalDocId,
} from "../data/legalDocs";
import {
  deleteUserWorkspaceData,
  exportUserWorkspaceData,
} from "../services/workspaceService";

interface LegalModalProps {
  isOpen: boolean;
  activeDoc: LegalDocId;
  userId?: string;
  userEmail?: string;
  onSelectDoc: (docId: LegalDocId) => void;
  onClose: () => void;
  onAccountDeleted?: () => Promise<void> | void;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  activeDoc,
  userId,
  userEmail,
  onSelectDoc,
  onClose,
  onAccountDeleted,
}) => {
  const [exporting, setExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");

  if (!isOpen) return null;

  const docContent = LEGAL_DOCUMENTS[activeDoc];

  const handleExportData = async () => {
    if (!userId || exporting) return;
    setExporting(true);
    setActionError("");
    setExportNotice("");
    try {
      const data = await exportUserWorkspaceData(userId);
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `ventory-account-data-${userId.slice(0, 8)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setExportNotice("Your workspace data JSON file has been downloaded.");
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : "Could not export your workspace data."
      );
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteWorkspace = async () => {
    if (!userId || deleting) return;
    setDeleting(true);
    setActionError("");
    try {
      await deleteUserWorkspaceData(userId);
      setConfirmDelete(false);
      onClose();
      if (onAccountDeleted) {
        await onAccountDeleted();
      }
    } catch (err: unknown) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Could not delete workspace data. Please sign in again and retry."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E1B4B]/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="bg-white border border-[#E2E5F1] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-[#E2E5F1] bg-[#F6F7FB] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#4338CA]">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Ventory Legal &amp; Compliance Center</span>
            </div>
            <h2
              id="legal-modal-title"
              className="font-display text-base sm:text-lg font-bold text-[#1E1B4B] truncate"
            >
              {docContent.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-[#1E1B4B] rounded-lg transition-colors shrink-0 cursor-pointer"
            aria-label="Close legal dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-[#E2E5F1] bg-white flex items-center gap-1.5 overflow-x-auto">
          {LEGAL_DOC_ORDER.map((id) => {
            const item = LEGAL_DOCUMENTS[id];
            const active = id === activeDoc;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                  setActionError("");
                  setExportNotice("");
                  onSelectDoc(id);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1E1B4B] text-white"
                    : "text-slate-600 hover:bg-[#EEF2FF] hover:text-[#4338CA]"
                }`}
              >
                {item.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Document Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 text-xs text-slate-500">
            <span>{docContent.purpose}</span>
            <span className="font-mono text-[11px]">
              Updated: {docContent.lastUpdated}
            </span>
          </div>

          <div className="space-y-5">
            {docContent.sections.map((section) => (
              <section key={section.heading} className="space-y-2">
                <h3 className="font-display text-sm sm:text-base font-bold text-[#1E1B4B]">
                  {section.heading}
                </h3>
                {section.body.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-xs sm:text-sm text-slate-600 leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          {/* Self-Service Data Export & Deletion Controls (shown on Privacy & Contact tabs) */}
          {(activeDoc === "privacy" || activeDoc === "contact") && (
            <div className="mt-4 pt-5 border-t border-[#E2E5F1]">
              <div className="p-4 sm:p-5 rounded-xl bg-[#F6F7FB] border border-[#E2E5F1] space-y-4">
                <div>
                  <h4 className="font-display text-sm font-bold text-[#1E1B4B]">
                    Your Data Controls {userEmail ? `(${userEmail})` : ""}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {userId
                      ? "Download a JSON archive of your protected Firestore workspace and saved profit scenarios, or permanently erase your stored workspace data."
                      : "Sign in with your Google account to export or delete your stored Ventory workspace data directly."}
                  </p>
                </div>

                {userId && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void handleExportData()}
                      disabled={exporting}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{exporting ? "Exporting..." : "Export My Data (JSON)"}</span>
                    </button>

                    {!confirmDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Delete Workspace Data</span>
                      </button>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleDeleteWorkspace()}
                          disabled={deleting}
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          {deleting ? "Deleting..." : "Confirm Permanent Delete"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-[#1E1B4B] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {exportNotice && (
                  <div className="text-xs font-medium text-[#059669]">
                    {exportNotice}
                  </div>
                )}
                {actionError && (
                  <div role="alert" className="text-xs font-medium text-red-600">
                    {actionError}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-[#E2E5F1] bg-[#F6F7FB] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>© 2026 Ventory. All rights reserved.</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <a
              href="mailto:ventoryservice@gmail.com"
              className="font-medium text-[#4338CA] hover:underline"
            >
              ventoryservice@gmail.com
            </a>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#1E1B4B] hover:bg-[#4338CA] rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
