'use client';

import { useState } from 'react';
import { ChatPanel } from '@/components/chat-panel';
import { CodeViewer } from '@/components/code-viewer';
import { Header } from '@/components/header';
import { Message, GeneratedFile } from '@/types';
import { generateThemeCode } from '@/lib/ai';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { MessageSquare, Code2 } from 'lucide-react';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Chào bạn! Tôi là **ThemeForge AI** - Senior WordPress Theme Architect. Bạn muốn xây dựng theme WordPress như thế nào hôm nay? Hãy mô tả ý tưởng của bạn (Classic, Block Theme, WooCommerce, v.v.).',
    },
  ]);
  const [files, setFiles] = useState<GeneratedFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [mobileTab, setMobileTab] = useState<'chat' | 'code'>('chat');

  const handleSendMessage = async (content: string, image?: string) => {
    const newUserMessage: Message = { id: Date.now().toString(), role: 'user', content, image };
    setMessages((prev) => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      const response = await generateThemeCode([...messages, newUserMessage], files);
      
      const newAssistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.reply,
      };
      
      setMessages((prev) => [...prev, newAssistantMessage]);
      
      if (response.files && response.files.length > 0) {
        // Merge new files or update existing ones
        setFiles((prevFiles) => {
          const updatedFiles = [...prevFiles];
          response.files.forEach((newFile) => {
            const existingIndex = updatedFiles.findIndex((f) => f.path === newFile.path);
            if (existingIndex >= 0) {
              updatedFiles[existingIndex] = newFile;
            } else {
              updatedFiles.push(newFile);
            }
          });
          return updatedFiles;
        });
        // Switch to code tab on mobile when files are generated
        setMobileTab('code');
      }
    } catch (error) {
      console.error('Error generating theme:', error);
      toast.error('Đã có lỗi xảy ra trong quá trình xử lý!');
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: 'Xin lỗi, đã có lỗi xảy ra trong quá trình xử lý. Vui lòng kiểm tra lại.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([
      {
        id: '1',
        role: 'assistant',
        content: 'Chào bạn! Tôi là **ThemeForge AI** - Senior WordPress Theme Architect. Bạn muốn xây dựng theme WordPress như thế nào hôm nay? Hãy mô tả ý tưởng của bạn (Classic, Block Theme, WooCommerce, v.v.).',
      },
    ]);
    setFiles([]);
    setIsLoading(false);
    setMobileTab('chat');
  };

  return (
    <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
      <Header files={files} onReset={handleReset} />
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {/* Chat Panel */}
        <div className={cn(
          "w-full md:w-1/3 md:min-w-[350px] md:max-w-[500px] md:border-r border-border flex-col bg-muted/10 h-full",
          mobileTab === 'chat' ? "flex" : "hidden md:flex"
        )}>
          <ChatPanel 
            messages={messages} 
            onSendMessage={handleSendMessage} 
            isLoading={isLoading} 
          />
        </div>
        
        {/* Code Viewer Panel */}
        <div className={cn(
          "flex-1 flex-col bg-muted/30 overflow-hidden h-full",
          mobileTab === 'code' ? "flex" : "hidden md:flex"
        )}>
          <CodeViewer files={files} />
        </div>

        {/* Mobile Navigation Toggle */}
        <div className="md:hidden flex border-t border-border bg-background p-2 gap-2 shrink-0">
          <button
            onClick={() => setMobileTab('chat')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors",
              mobileTab === 'chat' ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
            )}
          >
            <MessageSquare className="w-4 h-4" />
            Chat
          </button>
          <button
            onClick={() => setMobileTab('code')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors",
              mobileTab === 'code' ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
            )}
          >
            <Code2 className="w-4 h-4" />
            Code & Preview
          </button>
        </div>
      </main>
    </div>
  );
}
