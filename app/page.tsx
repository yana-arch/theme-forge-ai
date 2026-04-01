'use client';

import { useState } from 'react';
import { ChatPanel } from '@/components/chat-panel';
import { CodeViewer } from '@/components/code-viewer';
import { Header } from '@/components/header';
import { Message, GeneratedFile } from '@/types';
import { generateThemeCode } from '@/lib/ai';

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

  const handleSendMessage = async (content: string, image?: string) => {
    const newUserMessage: Message = { id: Date.now().toString(), role: 'user', content, image };
    setMessages((prev) => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      const response = await generateThemeCode([...messages, newUserMessage]);
      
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
      }
    } catch (error) {
      console.error('Error generating theme:', error);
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
  };

  return (
    <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
      <Header files={files} onReset={handleReset} />
      <main className="flex-1 flex overflow-hidden">
        <div className="w-1/3 min-w-[350px] max-w-[500px] border-r border-border flex flex-col bg-muted/10">
          <ChatPanel 
            messages={messages} 
            onSendMessage={handleSendMessage} 
            isLoading={isLoading} 
          />
        </div>
        <div className="flex-1 flex flex-col bg-muted/30 overflow-hidden">
          <CodeViewer files={files} />
        </div>
      </main>
    </div>
  );
}
