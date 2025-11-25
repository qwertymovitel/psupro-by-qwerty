
import React, { useState, useRef, useEffect } from 'react';
import { Message, Sender, MessageType } from '../types';
import { MessageBubble } from './MessageBubble';
import { sendMessageToGemini } from '../services/gemini';
import { fileToBase64 } from '../utils/helpers';
import { Send, Image as ImageIcon, Loader2, AlertTriangle, Cpu, Paperclip, FileText, X } from 'lucide-react';

export const ChatArea: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: Sender.AI,
      content: "**System Online.**\n\nI am your Professional PSU Diagnostic Engineer. I can help you repair power supplies even without schematics.\n\n**How to start:**\n1. Upload a clear photo of the board or a **PDF Schematic**.\n2. Describe the symptoms (e.g., \"Dead, Fuse OK\", \"Hiccup mode\", \"Output voltage fluctuating\").\n3. Read me the part number of the PWM IC (e.g., UC3842, TEA1733).\n\n**SAFETY WARNING:** Always discharge the main bulk capacitor (400V) before working!",
      type: MessageType.TEXT,
      timestamp: Date.now()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if ((!inputText.trim() && !selectedFile) || isLoading) return;

    const newMessageId = Date.now().toString();
    let base64Data: string | undefined = undefined;

    if (selectedFile) {
      try {
        base64Data = await fileToBase64(selectedFile);
      } catch (e) {
        console.error("File processing failed", e);
        return;
      }
    }

    // User Message
    const userMsg: Message = {
      id: newMessageId,
      sender: Sender.USER,
      content: inputText,
      type: selectedFile ? MessageType.IMAGE_UPLOAD : MessageType.TEXT,
      timestamp: Date.now(),
      imageData: base64Data,
      imageMimeType: selectedFile?.type,
      fileName: selectedFile?.name
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    const currentFile = selectedFile; // Capture for API call
    setSelectedFile(null);
    setIsLoading(true);

    // Build history for context
    const history = messages
      .filter(m => m.type === MessageType.TEXT)
      .map(m => `${m.sender}: ${m.content}`);

    // AI Request
    const response = await sendMessageToGemini(
      userMsg.content || (currentFile?.type === 'application/pdf' ? "Analyze the attached schematic." : "Analyze the attached image."), 
      base64Data, 
      currentFile?.type, 
      history
    );

    const aiMsg: Message = {
      id: Date.now().toString() + '_ai',
      sender: Sender.AI,
      content: response.text,
      type: MessageType.TEXT,
      timestamp: Date.now(),
      groundingSources: response.groundingSources
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-circuit-900 relative">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 p-4 bg-circuit-900/90 backdrop-blur-sm z-10 border-b border-circuit-800 flex justify-between items-center">
        <div className="flex items-center text-yellow-500 gap-2 text-xs font-bold border border-yellow-500/30 bg-yellow-500/10 px-3 py-1 rounded shadow-[0_0_10px_rgba(234,179,8,0.1)]">
          <AlertTriangle size={14} />
          <span>HV WARNING: DISCHARGE CAPACITORS</span>
        </div>
        <div className="hidden md:flex items-center gap-2 text-circuit-500 text-xs">
           <Cpu size={14} />
           <span>Gemini 2.5 Core Active</span>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 pt-20 pb-4 space-y-6">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isLoading && (
          <div className="flex items-start gap-3 animate-pulse">
             <div className="w-8 h-8 rounded-full bg-circuit-accent flex items-center justify-center">
                <Loader2 className="animate-spin w-4 h-4 text-black" />
             </div>
             <div className="bg-circuit-800 p-3 rounded-r-xl rounded-bl-xl border border-circuit-700">
                <span className="text-sm text-circuit-accent font-mono">Analyzing circuit data...</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-circuit-800 border-t border-circuit-700 shadow-xl">
        {selectedFile && (
          <div className="mb-3 flex items-center gap-3 bg-circuit-700 p-2 rounded-lg w-fit border border-circuit-600 pr-3">
            <div className="w-8 h-8 bg-circuit-900 rounded flex items-center justify-center">
              {selectedFile.type === 'application/pdf' ? (
                <FileText size={16} className="text-red-400" />
              ) : (
                <ImageIcon size={16} className="text-circuit-accent" />
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-white font-medium truncate max-w-[200px]">{selectedFile.name}</span>
              <span className="text-[10px] text-gray-400">{(selectedFile.size / 1024).toFixed(0)} KB</span>
            </div>
            <button 
              onClick={() => setSelectedFile(null)}
              className="ml-2 text-gray-400 hover:text-red-400 p-1"
            >
              <X size={14} />
            </button>
          </div>
        )}
        
        <div className="flex items-end gap-2 bg-circuit-900 p-2 rounded-xl border border-circuit-600 focus-within:border-circuit-accent transition-all shadow-inner">
          <input
            type="file"
            accept="image/*,application/pdf"
            className="hidden"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                setSelectedFile(e.target.files[0]);
              }
            }}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className={`p-3 rounded-lg transition-colors flex-shrink-0 ${
              selectedFile ? 'bg-circuit-800 text-circuit-accent border border-circuit-600' : 'text-circuit-500 hover:text-white hover:bg-circuit-800'
            }`}
            title="Upload Schematic (PDF) or Image"
          >
            <Paperclip size={20} />
          </button>
          
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Describe symptoms or ask about the uploaded schematic..."
            className="flex-1 bg-transparent text-white text-sm p-3 max-h-32 min-h-[44px] focus:outline-none resize-none font-sans placeholder:text-circuit-600"
            rows={1}
            style={{ overflow: 'hidden', height: 'auto' }}
          />
          
          <button
            onClick={handleSend}
            disabled={isLoading || (!inputText && !selectedFile)}
            className={`p-3 rounded-lg flex-shrink-0 transition-all ${
              isLoading || (!inputText && !selectedFile)
                ? 'bg-circuit-800 text-circuit-600 cursor-not-allowed'
                : 'bg-circuit-accent text-black hover:bg-circuit-glow hover:shadow-[0_0_15px_rgba(34,211,238,0.3)]'
            }`}
          >
            {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
          </button>
        </div>
        <div className="text-[10px] text-circuit-600 mt-2 text-center font-mono">
          Supports Images (JPG/PNG) and Schematics (PDF).
        </div>
      </div>
    </div>
  );
};
