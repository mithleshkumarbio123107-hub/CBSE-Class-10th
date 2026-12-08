import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, ExternalLink, X } from 'lucide-react';
import {
  buildBloggerPostSnippet,
  downloadBloggerSnippetFile,
} from '../utils/bloggerSnippetBuilder';
import { downloadStandaloneQuizHtml } from '../utils/standaloneHtmlExporter';

interface EmbedModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function parseGitHubRepoToPagesUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Already a github.io URL
  if (/^https?:\/\/[^/]+\.github\.io(\/.*)?$/i.test(trimmed)) {
    return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
  }

  // Matches https://github.com/username/repo(.git) or username/repo
  const ghMatch = trimmed.match(
    /(?:https?:\/\/(?:www\.)?github\.com\/)?([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?(?:\/.*)?$/i
  );
  if (!ghMatch) return null;

  const owner = ghMatch[1].toLowerCase();
  const repo = ghMatch[2];
  if (repo.toLowerCase() === `${owner}.github.io`) {
    return `https://${owner}.github.io/`;
  }
  return `https://${owner}.github.io/${repo}/`;
}

const DEFAULT_GITHUB_REPO =
  'https://github.com/mithleshkumarbio123107-hub/CBSE-Class-10th-Biology';

export const EmbedModal: React.FC<EmbedModalProps> = ({ isOpen, onClose }) => {
  const detectedHostedUrl = useMemo(() => {
    if (typeof window === 'undefined') return DEFAULT_GITHUB_REPO;
    const { origin, pathname, hostname } = window.location;
    if (hostname.endsWith('.github.io')) {
      const cleanPath = pathname.endsWith('/') ? pathname : `${pathname}/`;
      return `${origin}${cleanPath}`;
    }
    return DEFAULT_GITHUB_REPO;
  }, []);

  const [activeTab, setActiveTab] = useState<'github' | 'blogger' | 'standalone'>('github');
  const [repoInput, setRepoInput] = useState<string>(detectedHostedUrl);
  const [iframeHeight, setIframeHeight] = useState<number>(860);
  const [cleanEmbedMode, setCleanEmbedMode] = useState<boolean>(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const livePagesUrl = useMemo(() => {
    const parsed = parseGitHubRepoToPagesUrl(repoInput);
    return parsed || 'https://mithleshkumarbio123107-hub.github.io/CBSE-Class-10th-Biology/';
  }, [repoInput]);

  const hasValidPagesUrl = useMemo(
    () => Boolean(parseGitHubRepoToPagesUrl(repoInput)),
    [repoInput]
  );

  const embedSrcUrl = cleanEmbedMode ? `${livePagesUrl}?embed=1` : livePagesUrl;

  const iframeCode = `<iframe src="${embedSrcUrl}" title="Class 10 Biology 5-Chapter Mock Tests" width="100%" height="${iframeHeight}" style="border: 1px solid #e2e8f0; border-radius: 12px; max-width: 100%;" loading="lazy"></iframe>`;

  const buttonCode = `<a href="${livePagesUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 22px;background:#047857;color:#ffffff;font-family:sans-serif;font-weight:600;text-decoration:none;border-radius:8px;">Start Class 10 Biology Mock Tests (5 Chapters · 500 MCQs)</a>`;

  const bloggerSnippet = useMemo(() => buildBloggerPostSnippet(), []);
  const snippetSizeKb = useMemo(
    () => (new Blob([bloggerSnippet]).size / 1024).toFixed(1),
    [bloggerSnippet]
  );

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2500);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2500);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="embed-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2
              id="embed-modal-title"
              className="text-xl font-bold text-slate-900"
            >
              Get Live Link &amp; Post on Your Website
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Turn your GitHub repository into a live student link, or paste
              self-contained quiz code directly into Blogger.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => setActiveTab('github')}
            className={`py-2 px-2.5 font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'github'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            GitHub Pages Link
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('blogger')}
            className={`py-2 px-2.5 font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'blogger'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Blogger HTML Code
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('standalone')}
            className={`py-2 px-2.5 font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'standalone'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Standalone File
          </button>
        </div>

        {activeTab === 'github' && (
          <div className="space-y-5">
            {/* GitHub Pages Activation Guide */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">
                Enable Your Live GitHub Link (Fix 404)
              </h3>
              <ol className="text-sm text-slate-700 space-y-1 list-decimal list-inside">
                <li>
                  Make sure your GitHub repository is set to{' '}
                  <strong>Public</strong> (Settings → General → Danger Zone →
                  Change visibility).
                </li>
                <li>
                  Push these latest changes to GitHub.
                </li>
                <li>
                  Open <strong>Settings → Pages → Source</strong> and select{' '}
                  <strong>Deploy from a branch → main → /docs → Save</strong>{' '}
                  (or choose <strong>GitHub Actions</strong>). Wait 1–2 minutes
                  and refresh.
                </li>
              </ol>
            </div>

            {/* Repo URL Input */}
            <div className="space-y-1.5">
              <label
                htmlFor="gh-repo-input"
                className="block text-sm font-semibold text-slate-900"
              >
                Paste Your GitHub Repository URL
              </label>
              <input
                id="gh-repo-input"
                type="text"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                placeholder="https://github.com/your-username/your-repo-name"
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-700"
              />
            </div>

            {/* Generated Live Student Link */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  1. Live Student Quiz Link
                </span>
                <div className="flex items-center gap-2">
                  {hasValidPagesUrl && (
                    <a
                      href={livePagesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
                    >
                      Open
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => copyText('gh-link', livePagesUrl)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedKey === 'gh-link' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied Link
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Live Link
                      </>
                    )}
                  </button>
                </div>
              </div>
              <input
                type="text"
                readOnly
                value={livePagesUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-[var(--font-mono)] bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
              />
            </div>

            {/* Website / Blogger Iframe Code */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  2. Post Inside Your Website / Blogger (Iframe Embed)
                </span>
                <button
                  type="button"
                  onClick={() => copyText('gh-iframe', iframeCode)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedKey === 'gh-iframe' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      Copied Embed
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Embed Code
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cleanEmbedMode}
                    onChange={(e) => setCleanEmbedMode(e.target.checked)}
                    className="w-4 h-4 accent-emerald-700"
                  />
                  Clean embed mode (?embed=1)
                </label>
                <div className="flex items-center gap-1.5">
                  <span>Height:</span>
                  {[760, 860, 1000].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setIframeHeight(h)}
                      className={`px-2 py-0.5 rounded border text-xs font-[var(--font-mono)] cursor-pointer ${
                        iframeHeight === h
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {h}px
                    </button>
                  ))}
                </div>
              </div>

              <pre className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs font-[var(--font-mono)] text-slate-800 overflow-x-auto whitespace-pre-wrap break-all">
                {iframeCode}
              </pre>
            </div>

            {/* Post Button HTML */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  3. Quiz Launch Button HTML
                </span>
                <button
                  type="button"
                  onClick={() => copyText('gh-btn', buttonCode)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedKey === 'gh-btn' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      Copied HTML
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Button HTML
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs font-[var(--font-mono)] text-slate-800 overflow-x-auto whitespace-pre-wrap break-all">
                {buttonCode}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'blogger' && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">
                Direct Blogger HTML Code (No External Link Needed)
              </h3>
              <ol className="text-sm text-slate-700 space-y-1.5 list-decimal list-inside">
                <li>
                  Click <strong>Copy Blogger HTML Code</strong> below.
                </li>
                <li>
                  Open{' '}
                  <a
                    href="https://www.blogger.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 underline hover:text-emerald-800 inline-flex items-center gap-0.5 font-medium"
                  >
                    Blogger.com
                    <ExternalLink className="w-3 h-3" />
                  </a>{' '}
                  → <strong>Pages / Posts</strong> → <strong>New Page</strong>.
                </li>
                <li>
                  Switch top-left editor icon to <strong>HTML view (&lt;&gt;)</strong>,
                  paste the code, and click <strong>Publish</strong>.
                </li>
              </ol>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => copyText('blogger', bloggerSnippet)}
                className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedKey === 'blogger' ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied! Paste in Blogger HTML View
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Blogger HTML Code ({snippetSizeKb} KB)
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={downloadBloggerSnippetFile}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                Download Snippet
              </button>
            </div>

            <textarea
              readOnly
              rows={6}
              value={bloggerSnippet}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs font-[var(--font-mono)] text-slate-700 focus:outline-none focus:border-emerald-700"
            />
          </div>
        )}

        {activeTab === 'standalone' && (
          <div className="space-y-5">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">
                Full Standalone HTML Page (class10-biology-5-chapters-mock-test.html)
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Download a complete single-file webpage containing all 5 Class
                10 Biology chapters (500 NCERT &amp; CBSE PYQ MCQs) encoded with
                XOR + Base64. Ready for WordPress, Blogger, GitHub, Netlify, or
                offline sharing.
              </p>
            </div>

            <button
              type="button"
              onClick={downloadStandaloneQuizHtml}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Download class10-biology-5-chapters-mock-test.html
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
