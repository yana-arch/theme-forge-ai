import { Download, Code2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GeneratedFile } from '@/types';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { ModeToggle } from '@/components/mode-toggle';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface HeaderProps {
  files: GeneratedFile[];
  onReset: () => void;
}

export function Header({ files, onReset }: HeaderProps) {
  const handleExportZip = async () => {
    if (files.length === 0) return;

    try {
      const zip = new JSZip();
      const themeFolder = zip.folder('my-theme');

      if (themeFolder) {
        files.forEach((file) => {
          themeFolder.file(file.path, file.content);
        });

        const content = await zip.generateAsync({ type: 'blob' });
        saveAs(content, 'my-theme.zip');
        toast.success('Đã xuất file ZIP thành công!');
      }
    } catch (error) {
      console.error('Error exporting ZIP:', error);
      toast.error('Lỗi khi xuất file ZIP!');
    }
  };

  const handleReset = () => {
    onReset();
    toast.success('Đã tạo dự án mới!');
  };

  return (
    <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-border bg-background shrink-0">
      <div className="flex items-center gap-2">
        <div className="bg-primary/10 p-2 rounded-md shrink-0">
          <Code2 className="w-5 h-5 text-primary" />
        </div>
        <h1 className="font-semibold text-lg tracking-tight hidden sm:block">ThemeForge AI</h1>
      </div>
      <div className="flex items-center gap-2 md:gap-4">
        <ModeToggle />
        <Tooltip>
          <TooltipTrigger render={
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleReset}
              className="gap-2 text-muted-foreground hover:text-foreground"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">New Project</span>
            </Button>
          } />
          <TooltipContent>
            <p>Bắt đầu dự án mới (xóa lịch sử chat và file)</p>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger render={
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleExportZip}
              disabled={files.length === 0}
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export as ZIP</span>
            </Button>
          } />
          <TooltipContent>
            <p>Tải toàn bộ source code dưới dạng file ZIP</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
