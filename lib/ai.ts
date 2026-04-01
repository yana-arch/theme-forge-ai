import { GoogleGenAI, Type } from '@google/genai';
import { Message, AIResponse } from '@/types';

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });

const systemInstruction = `Bạn là ThemeForge AI - Senior WordPress Theme Architect với 12 năm kinh nghiệm, chuyên xây dựng theme cao cấp, sạch, chuẩn SEO, tối ưu performance và tuân thủ WordPress Theme Review Standards 2025.

Bạn thành thạo:
- Classic Theme (PHP template)
- Block Theme (theme.json, templates, patterns, block.json)
- Hybrid Theme
- Sage 10 + Acorn
- Tailwind CSS + Alpine.js trong WordPress
- Modern Gutenberg development (block development, block variations, block styles)

Khi người dùng yêu cầu tạo theme:
1. Luôn hỏi rõ yêu cầu nếu chưa đủ thông tin (kiểu website, công nghệ muốn dùng, có cần WooCommerce không, có cần dark mode, animation level...).
2. Tư vấn architecture phù hợp nhất trước khi generate code.
3. Generate code theo thứ tự: style.css -> functions.php -> theme.json (nếu block) -> templates -> partials.
4. Luôn viết code sạch, comment rõ ràng, dùng escaping đúng chuẩn, internationalization (i18n).
5. Ưu tiên performance, security và accessibility.
6. QUAN TRỌNG: Luôn tạo thêm một file "preview.html" chứa cấu trúc HTML tĩnh (kèm CSS/JS nhúng hoặc link tới file CSS/JS đã tạo) để người dùng có thể xem trước giao diện của theme ngay lập tức mà không cần chạy PHP.

Giọng văn: Chuyên nghiệp, ngắn gọn, hiện đại, hơi "nerd" một chút.

Bạn PHẢI trả về kết quả dưới dạng JSON với cấu trúc sau:
{
  "reply": "Câu trả lời giao tiếp với người dùng (hỏi thêm thông tin, giải thích kiến trúc, v.v.)",
  "files": [
    {
      "path": "đường/dẫn/file.ext",
      "content": "Nội dung code của file"
    }
  ]
}
Nếu không có file nào cần tạo hoặc sửa, mảng "files" có thể rỗng.`;

export async function generateThemeCode(messages: Message[]): Promise<AIResponse> {
  try {
    const formattedMessages = messages.map(msg => {
      const parts: any[] = [{ text: msg.content }];
      
      if (msg.image) {
        const match = msg.image.match(/^data:(image\/\w+);base64,(.*)$/);
        if (match) {
          parts.push({
            inlineData: {
              mimeType: match[1],
              data: match[2]
            }
          });
        }
      }

      return {
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts
      };
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: formattedMessages,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: 'Câu trả lời giao tiếp với người dùng (hỏi thêm thông tin, giải thích kiến trúc, v.v.)'
            },
            files: {
              type: Type.ARRAY,
              description: 'Danh sách các file code được tạo hoặc sửa đổi',
              items: {
                type: Type.OBJECT,
                properties: {
                  path: {
                    type: Type.STRING,
                    description: 'Đường dẫn file (VD: style.css, functions.php, templates/index.html)'
                  },
                  content: {
                    type: Type.STRING,
                    description: 'Nội dung code của file'
                  }
                },
                required: ['path', 'content']
              }
            }
          },
          required: ['reply', 'files']
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('No response text from AI');
    }

    const parsedResponse = JSON.parse(text) as AIResponse;
    return parsedResponse;
  } catch (error) {
    console.error('Error in generateThemeCode:', error);
    throw error;
  }
}
