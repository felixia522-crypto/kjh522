import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  LogOut,
  UploadCloud,
  X,
} from 'lucide-react';
import type { ReadingPassage } from '../types';
import {
  DriveAuthError,
  getHtmlFormFileName,
  shareDriveFileWithAnyone,
  uploadPassageHtmlToDrive,
  type DriveUploadResult,
} from '../utils/exportHtmlForm';
import { clearCachedToken } from '../services/googleAuth';

interface DriveExportModalProps {
  passage: ReadingPassage | null;
  user: User | null;
  accessToken: string | null;
  isLoggingIn: boolean;
  onGoogleSignIn: () => Promise<{ user: User; accessToken: string } | null>;
  onLogout: () => Promise<void>;
  onAuthExpired: () => void;
  onClose: () => void;
}

export function DriveExportModal({
  passage,
  user,
  accessToken,
  isLoggingIn,
  onGoogleSignIn,
  onLogout,
  onAuthExpired,
  onClose,
}: DriveExportModalProps) {
  const [fileName, setFileName] = useState('');
  const [shareWithAnyone, setShareWithAnyone] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isUpdatingShare, setIsUpdatingShare] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<DriveUploadResult | null>(null);

  useEffect(() => {
    if (passage) {
      setFileName(getHtmlFormFileName(passage));
      setErrorMessage(null);
      setUploadedFile(null);
      setCopiedLink(false);
    }
  }, [passage]);

  if (!passage) return null;

  async function performUpload(tokenToUse: string) {
    if (!passage) return;
    setIsUploading(true);
    setErrorMessage(null);

    try {
      const result = await uploadPassageHtmlToDrive(
        passage,
        tokenToUse,
        fileName,
        shareWithAnyone
      );
      setUploadedFile(result);
    } catch (err: unknown) {
      if (err instanceof DriveAuthError) {
        clearCachedToken();
        onAuthExpired();
      }
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to save HTML file to Google Drive.'
      );
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSignInAndContinue() {
    setErrorMessage(null);
    try {
      const authResult = await onGoogleSignIn();
      if (authResult?.accessToken) {
        await performUpload(authResult.accessToken);
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.'
      );
    }
  }

  const needsSignIn = !accessToken;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drive-export-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2
              id="drive-export-modal-title"
              className="font-display text-xl font-semibold text-slate-900"
            >
              Save HTML Form to Google Drive
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Exports “{passage.title}” as a standalone interactive HTML form.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isUploading || isLoggingIn}
            aria-label="Close modal"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* File Name Input */}
          <div>
            <label
              htmlFor="drive-export-filename"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Google Drive File Name
            </label>
            <input
              id="drive-export-filename"
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              disabled={isUploading || isLoggingIn || Boolean(uploadedFile)}
              className="w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600 disabled:bg-slate-50"
            />
          </div>

          {/* Access Permission Option */}
          {!uploadedFile && (
            <label
              htmlFor="drive-share-anyone"
              className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer"
            >
              <input
                id="drive-share-anyone"
                type="checkbox"
                checked={shareWithAnyone}
                onChange={(e) => setShareWithAnyone(e.target.checked)}
                disabled={isUploading || isLoggingIn}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-600 cursor-pointer"
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                  Allow anyone with the link to view
                </div>
                <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                  Sets the saved Google Drive link to public read-only access so any recipient can open it without requesting permission.
                </p>
              </div>
            </label>
          )}

          {/* Google Account / Sign-in Section */}
          {needsSignIn ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <p className="text-xs text-slate-600 leading-relaxed">
                Sign in with your Google account to save this interactive HTML form directly into your Google Drive.
              </p>

              <button
                type="button"
                onClick={handleSignInAndContinue}
                disabled={isLoggingIn || isUploading}
                className="gsi-material-button inline-flex items-center justify-center gap-3 px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg text-sm font-medium text-slate-800 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
              >
                <span className="w-5 h-5 shrink-0" aria-hidden="true">
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    className="block w-full h-full"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                </span>
                <span>{isLoggingIn ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>
            </div>
          ) : (
            <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <span className="text-slate-500">Connected as </span>
                <span className="font-medium text-slate-900 truncate">
                  {user?.email || user?.displayName || 'Google Account'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  void onLogout();
                }}
                disabled={isUploading}
                className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}

          {/* Error Feedback */}
          {errorMessage && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-800"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Success State */}
          {uploadedFile && (
            <div
              role="status"
              className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>Saved to Google Drive</span>
                </div>
                <span className="text-[11px] font-medium text-emerald-800">
                  {uploadedFile.isPublic ? 'Anyone with link can view' : 'Private to you'}
                </span>
              </div>

              <p className="text-xs text-emerald-800">
                “{uploadedFile.name}” has been uploaded to your Google Drive.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {uploadedFile.webViewLink && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        if (!uploadedFile.webViewLink) return;
                        void navigator.clipboard.writeText(uploadedFile.webViewLink);
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2000);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-emerald-300 hover:bg-emerald-100/50 rounded-lg transition-colors cursor-pointer"
                    >
                      {copiedLink ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                      )}
                      {copiedLink ? 'Link Copied' : 'Copy Drive Link'}
                    </button>

                    <a
                      href={uploadedFile.webViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-800 bg-white border border-sky-200 hover:bg-sky-50 rounded-lg transition-colors"
                    >
                      Open in Drive
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </>
                )}

                {!uploadedFile.isPublic && accessToken && (
                  <button
                    type="button"
                    disabled={isUpdatingShare}
                    onClick={async () => {
                      if (!uploadedFile.id || !accessToken) return;
                      setIsUpdatingShare(true);
                      setErrorMessage(null);
                      try {
                        await shareDriveFileWithAnyone(uploadedFile.id, accessToken);
                        setUploadedFile({ ...uploadedFile, isPublic: true });
                      } catch (err: unknown) {
                        if (err instanceof DriveAuthError) {
                          clearCachedToken();
                          onAuthExpired();
                        }
                        setErrorMessage(
                          err instanceof Error
                            ? err.message
                            : 'Failed to enable public sharing.'
                        );
                      } finally {
                        setIsUpdatingShare(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 hover:bg-sky-100 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                    {isUpdatingShare ? 'Enabling Public Link...' : 'Make Link Public'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isUploading || isLoggingIn}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
          >
            {uploadedFile ? 'Done' : 'Cancel'}
          </button>

          {!needsSignIn && !uploadedFile && (
            <button
              type="button"
              onClick={() => {
                if (accessToken) {
                  void performUpload(accessToken);
                }
              }}
              disabled={isUploading || isLoggingIn}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 rounded-lg transition-colors cursor-pointer"
            >
              {isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <UploadCloud className="w-4 h-4" aria-hidden="true" />
              )}
              {isUploading ? 'Saving to Drive...' : 'Save HTML to Drive'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
