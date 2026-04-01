import { Download, Code2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GeneratedFile } from '@/types';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { ModeToggle } from '@/components/mode-toggle';

interface HeaderProps {
  files: GeneratedFile[];
  onReset: () => void;
}

export function Header({ files, onReset }: HeaderProps) {
  const handleExportZip = async () => {
    if (files.length === 0) return;

    const zip = new JSZip();
    const themeFolder = zip.folder('my-theme');

    if (themeFolder) {
      files.forEach((file) => {
        themeFolder.file(file.path, file.content);
      });

      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, 'my-theme.zip');
    }
  };

  return (
    <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-background">
      <div className="flex items-center gap-2">
        <div className="bg-primary/10 p-2 rounded-md">
          <Code2 className="w-5 h-5 text-primary" />
        </div>
        <h1 className="font-semibold text-lg tracking-tight">ThemeForge AI</h1>
      </div>
      <div className="flex items-center gap-4">
        <ModeToggle />
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onReset}
          className="gap-2 text-muted-foreground hover:text-foreground"
        >
          <RefreshCw className="w-4 h-4" />
          New Project
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleExportZip}
          disabled={files.length === 0}
          className="gap-2"
        >
          <Download className="w-4 h-4" />
          Export as ZIP
        </Button>
      </div>
    </header>
  );
}
