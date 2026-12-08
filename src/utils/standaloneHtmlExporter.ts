import { buildBloggerPostSnippet } from './bloggerSnippetBuilder';

export function buildStandaloneHtml(): string {
  const bodySnippet = buildBloggerPostSnippet();
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Class 10 Biology Mock Tests — 5 Chapters · 500 NCERT &amp; CBSE PYQ MCQs</title>
<style>
  body { margin: 0; padding: 16px; background: #f1f5f9; }
</style>
</head>
<body>
${bodySnippet}
</body>
</html>`;
}

export function downloadStandaloneQuizHtml(): void {
  const html = buildStandaloneHtml();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'class10-biology-5-chapters-mock-test.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
