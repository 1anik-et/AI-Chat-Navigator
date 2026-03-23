// export const getSelectors = (hostname) => {
//   if (hostname.includes('chatgpt.com')) {
//     return {
//       promptContainer: '[data-message-author-role="user"]',
//       textSelector: '.whitespace-pre-wrap'
//     };
//   } else if (hostname.includes('gemini.google.com')) {
//     return {
//       promptContainer: 'user-query', 
//       textSelector: '.query-text'
//     };
//   } else if (hostname.includes('claude.ai')) {
//     return {
//       promptContainer: '.font-user-message',
//       textSelector: 'p'
//     };
//   }
  
//   // Generic fallback for all other AI chat models
//   return { 
//     promptContainer: 'article, .message, .user-message', 
//     textSelector: 'p, span' 
//   }; 
// };

export const getSelectors = (hostname) => {
  // 1. ChatGPT
  if (hostname.includes('chatgpt.com') || hostname.includes('chat.openai.com')) {
    return { 
      promptContainer: '[data-message-author-role="user"]', 
      textSelector: '.whitespace-pre-wrap, div' 
    };
  }
  
  // 2. Claude AI
  if (hostname.includes('claude.ai')) {
    return { 
      promptContainer: '[data-testid="user-message"], [data-is-user="true"]',
      textSelector: 'div[dir="auto"], p' 
    };
  }

  // 3. Google Gemini
  if (hostname.includes('gemini.google.com')) {
    return { 
      promptContainer: 'user-query', 
      textSelector: '.query-text' 
    };
  }

  // 4. Perplexity AI
  if (hostname.includes('perplexity.ai')) {
    return { 
      // STRICTLY targets flex containers that push content to the right (User Prompts)
      promptContainer: '[data-testid="user-message"], .flex.justify-end',
      textSelector: 'div[dir="auto"], span, p'
    };
  }

  // 5. DeepSeek
  if (hostname.includes('chat.deepseek.com')) {
    return { 
      // Deepseek uses specific hashed classes for user messages, but often includes "user" in the role
      promptContainer: '[class*="user-message"], [class*="UserMessage"], [data-role="user"]', 
      textSelector: 'div' 
    };
  }

  // 6. Meta AI
  if (hostname.includes('meta.ai')) {
    return { 
      promptContainer: '[data-testid="user-message"], div.self-end', 
      textSelector: 'div[dir="auto"], span' 
    };
  }

  // 7. Groq
  if (hostname.includes('groq.com')) {
    return { 
      promptContainer: '[data-testid="user-message"], .flex-row-reverse', 
      textSelector: '.whitespace-pre-wrap, p' 
    };
  }

  // 8. Poe (Quora)
  if (hostname.includes('poe.com')) {
    return { 
      promptContainer: '[class*="Message_humanMessageBubble__"]', 
      textSelector: '[class*="Markdown_markdownContainer__"], p' 
    };
  }

  // 9. HuggingChat
  if (hostname.includes('huggingface.co')) {
    return { 
      promptContainer: '.col-start-6, .self-end', 
      textSelector: 'p, div.prose' 
    };
  }

  // 10. Copilot (Microsoft)
  // Note: Copilot uses "Shadow DOM" which hides elements from normal extensions, 
  // but this top-level selector attempts to grab the visible text if exposed.
  if (hostname.includes('copilot.microsoft.com')) {
    return { 
      promptContainer: 'cib-chat-turn', 
      textSelector: 'cib-message-group[source="user"]' 
    };
  }

  // --- GENERIC FALLBACK FOR UNKNOWN AI CHATS ---
  // If you visit a random AI site we didn't explicitly list above, 
  // this will look for standard industry naming conventions!
  return {
    promptContainer: '[data-message-author-role="user"], [data-role="user"], [data-testid="user-message"], [class*="user-message"], .flex-row-reverse',
    textSelector: '.whitespace-pre-wrap, p, span, div[dir="auto"]'
  };
};