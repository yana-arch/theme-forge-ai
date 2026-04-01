import { useState, useEffect } from 'react';
import { GeneratedFile } from '@/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { FileCode2, FileJson, FileText, FileImage, Folder, Code2, Copy, Check } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useTheme } from 'next-themes';

interface CodeViewerProps {
  files: GeneratedFile[];
}

const getFileIcon = (filename: string) => {
  if (filename.endsWith('.php')) return <FileCode2 className="w-4 h-4 text-blue-500" />;
  if (filename.endsWith('.css')) return <FileCode2 className="w-4 h-4 text-sky-500" />;
  if (filename.endsWith('.js') || filename.endsWith('.ts')) return <FileCode2 className="w-4 h-4 text-yellow-500" />;
  if (filename.endsWith('.json')) return <FileJson className="w-4 h-4 text-green-500" />;
  if (filename.endsWith('.html')) return <FileCode2 className="w-4 h-4 text-orange-500" />;
  if (filename.match(/\.(png|jpe?g|gif|svg)$/i)) return <FileImage className="w-4 h-4 text-purple-500" />;
  return <FileText className="w-4 h-4 text-muted-foreground" />;
};

const getLanguage = (filename: string) => {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'php': return 'php';
    case 'js': return 'javascript';
    case 'ts': return 'typescript';
    case 'jsx': return 'jsx';
    case 'tsx': return 'tsx';
    case 'css': return 'css';
    case 'json': return 'json';
    case 'html': return 'html';
    case 'md': return 'markdown';
    default: return 'text';
  }
};

export function CodeViewer({ files }: CodeViewerProps) {
  const [selectedFile, setSelectedFile] = useState<GeneratedFile | null>(files.length > 0 ? files[0] : null);
  const [isCopied, setIsCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'code' | 'preview'>('code');
  const { theme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const currentTheme = theme === 'system' ? systemTheme : theme;
  const syntaxStyle = currentTheme === 'dark' ? vscDarkPlus : vs;

  // If files change and selectedFile is not in the new list, select the first one
  if (files.length > 0 && (!selectedFile || !files.find(f => f.path === selectedFile.path))) {
    setSelectedFile(files[0]);
  }

  const handleCopy = async () => {
    if (!selectedFile) return;
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const generatePreviewHtml = (file: GeneratedFile, allFiles: GeneratedFile[]) => {
    let htmlContent = file.content;
    
    // Find CSS and JS files to inject
    const cssFiles = allFiles.filter(f => f.path.endsWith('.css'));
    const jsFiles = allFiles.filter(f => f.path.endsWith('.js'));
    
    // Replace <link rel="stylesheet" href="filename.css"> with inline <style>
    cssFiles.forEach(cssFile => {
      const fileName = cssFile.path.split('/').pop();
      if (fileName) {
        const linkRegex = new RegExp(`<link[^>]*href=["']([^"']*${fileName})["'][^>]*>`, 'gi');
        htmlContent = htmlContent.replace(linkRegex, `<style>\n${cssFile.content}\n</style>`);
      }
    });

    // Replace <script src="filename.js"></script> with inline <script>
    jsFiles.forEach(jsFile => {
      const fileName = jsFile.path.split('/').pop();
      if (fileName) {
        const scriptRegex = new RegExp(`<script[^>]*src=["']([^"']*${fileName})["'][^>]*>\\s*</script>`, 'gi');
        htmlContent = htmlContent.replace(scriptRegex, `<script>\n${jsFile.content}\n</script>`);
      }
    });

    const cssTags = cssFiles.map(f => `<style>${f.content}</style>`).join('\n');
    const jsTags = jsFiles.map(f => `<script>${f.content}</script>`).join('\n');

    // If it already has an HTML structure, try to inject missing ones if not already replaced
    if (htmlContent.toLowerCase().includes('<html')) {
      // For PHP files, we aggressively inject CSS/JS because they might use WP functions for enqueuing
      if (file.path.endsWith('.php')) {
        if (cssTags && !htmlContent.includes('<style>')) {
          htmlContent = htmlContent.replace('</head>', `${cssTags}\n</head>`);
        }
        if (jsTags && !htmlContent.includes('<script>')) {
          htmlContent = htmlContent.replace('</body>', `${jsTags}\n</body>`);
        }
      }
      return htmlContent;
    }
    
    // Otherwise wrap it
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Preview</title>
        <script src="https://cdn.tailwindcss.com"></script>
        ${cssTags}
      </head>
      <body>
        ${htmlContent}
        ${jsTags}
      </body>
      </html>
    `;
  };

  const isPreviewable = selectedFile?.path.endsWith('.html') || selectedFile?.path.endsWith('.php') || selectedFile?.path.endsWith('.svg');

  if (files.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground h-full p-8 text-center">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <Code2 className="w-8 h-8 opacity-50" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">Chưa có file nào được tạo</h3>
        <p className="max-w-md">
          Hãy mô tả theme bạn muốn xây dựng ở khung chat bên trái. AI sẽ phân tích và tạo ra cấu trúc thư mục cùng mã nguồn cho bạn.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full overflow-hidden bg-background">
      {/* File Explorer Sidebar */}
      <div className="w-64 border-r border-border flex flex-col bg-muted/20">
        <div className="p-3 border-b border-border bg-muted/30 font-medium text-sm flex items-center gap-2">
          <Folder className="w-4 h-4 text-muted-foreground" />
          <span>Project Files</span>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2 flex flex-col gap-1">
            {files.map((file) => (
              <button
                key={file.path}
                onClick={() => setSelectedFile(file)}
                className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors text-left ${
                  selectedFile?.path === file.path
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {getFileIcon(file.path)}
                <span className="truncate">{file.path}</span>
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Code Editor Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {selectedFile ? (
          <>
            <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/10">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm font-medium">
                  {getFileIcon(selectedFile.path)}
                  {selectedFile.path}
                </div>
                <div className="flex items-center bg-muted rounded-md p-0.5">
                  <button
                    onClick={() => setViewMode('code')}
                    className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors ${
                      viewMode === 'code' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Code
                  </button>
                  <button
                    onClick={() => {
                      setViewMode('preview');
                      if (selectedFile && !selectedFile.path.endsWith('.html') && !selectedFile.path.endsWith('.php') && !selectedFile.path.endsWith('.svg')) {
                        const previewFile = files.find(f => f.path === 'preview.html' || f.path === 'index.html');
                        if (previewFile) setSelectedFile(previewFile);
                      }
                    }}
                    className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors ${
                      viewMode === 'preview' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Preview
                  </button>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 gap-1.5 text-muted-foreground hover:text-foreground"
                onClick={handleCopy}
              >
                {isCopied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                <span className="text-xs">{isCopied ? 'Copied!' : 'Copy'}</span>
              </Button>
            </div>
            {viewMode === 'code' ? (
              <ScrollArea className={`flex-1 ${currentTheme === 'dark' ? 'bg-[#1e1e1e]' : 'bg-white'}`}>
                <div className="text-sm">
                  {mounted && (
                    <SyntaxHighlighter
                      language={getLanguage(selectedFile.path)}
                      style={syntaxStyle}
                      customStyle={{
                        margin: 0,
                        padding: '1rem',
                        background: 'transparent',
                        fontSize: '0.875rem',
                        lineHeight: '1.5',
                      }}
                      showLineNumbers={true}
                      wrapLines={true}
                    >
                      {selectedFile.content}
                    </SyntaxHighlighter>
                  )}
                </div>
              </ScrollArea>
            ) : (
              <div className="flex-1 w-full bg-white overflow-hidden">
                {isPreviewable ? (
                  <iframe
                    title="Preview"
                    srcDoc={generatePreviewHtml(selectedFile, files)}
                    className="w-full h-full border-0 bg-white"
                    sandbox="allow-scripts allow-same-origin"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full p-8 text-muted-foreground">
                    <FileImage className="w-12 h-12 mb-4 opacity-20" />
                    <p>Preview is not available for this file type.</p>
                    <p className="text-sm mt-2">Select an HTML, PHP, or SVG file to view the preview.</p>
                    <Button 
                      variant="outline" 
                      className="mt-4"
                      onClick={() => setViewMode('code')}
                    >
                      View Code
                    </Button>
                  </div>
                )}
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}

