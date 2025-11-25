
import React from 'react';
import { Message, Sender, MessageType } from '../types';
import { formatTime } from '../utils/helpers';
import { User, Bot, ExternalLink, AlertTriangle, CheckCircle, FileText } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === Sender.USER;

  // Enhanced formatter for technical steps
  const formatContent = (text: string) => {
    return text.split('\n').map((line, i) => {
      const parts = line.split('**');
      const renderedLine = parts.map((part, index) => 
        index % 2 === 1 ? <strong key={index} className="text-circuit-accent font-bold">{part}</strong> : part
      );

      if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        return <div key={i} className="pl-4 border-l-2 border-circuit-600 my-1">{renderedLine}</div>;
      }
      if (line.toLowerCase().includes('warning') || line.toLowerCase().includes('danger')) {
        return (
          <div key={i} className="flex gap-2 bg-red-900/20 border border-red-900/50 p-2 rounded my-2 text-red-200">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-1" />
            <span>{renderedLine}</span>
          </div>
        );
      }
      if (line.toLowerCase().includes('solution:') || line.toLowerCase().includes('fix:')) {
         return (
            <div key={i} className="flex gap-2 bg-green-900/20 border border-green-900/50 p-2 rounded my-2 text-green-200">
              <CheckCircle className="w-4 h-4 flex-shrink-0 mt-1" />
              <span>{renderedLine}</span>
            </div>
         );
      }
      
      return (
        <div key={i} className="min-h-[1.2rem]">
           {renderedLine}
        </div>
      );
    });
  };

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[95%] md:max-w-[80%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 shadow-lg ${
          isUser ? 'bg-circuit-700 text-white' : 'bg-circuit-accent text-black'
        }`}>
          {isUser ? <User size={18} /> : <Bot size={18} />}
        </div>

        {/* Content */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} w-full`}>
          <div className={`px-5 py-4 rounded-2xl text-sm leading-relaxed shadow-xl relative overflow-hidden ${
            isUser 
              ? 'bg-circuit-700 text-white rounded-tr-none border border-circuit-600' 
              : 'bg-circuit-800 border border-circuit-700 text-gray-200 rounded-tl-none'
          }`}>
            
            {!isUser && (
               <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(transparent_1px,#000_1px)] bg-[length:100%_4px]"></div>
            )}

            {/* Media Display */}
            {message.imageData && (
              message.imageMimeType === 'application/pdf' ? (
                 <div className="flex items-center gap-3 p-3 bg-black/30 rounded-lg border border-circuit-600 mb-4 max-w-sm">
                   <div className="bg-red-900/20 p-2 rounded text-red-400">
                      <FileText size={24} />
                   </div>
                   <div className="flex flex-col overflow-hidden">
                      <span className="font-medium text-gray-200 truncate">{message.fileName || "Document.pdf"}</span>
                      <span className="text-xs text-gray-500">Schematic / Datasheet</span>
                   </div>
                 </div>
              ) : (
                <div className="mb-4 rounded-lg overflow-hidden border border-circuit-600 bg-black/50">
                  <img 
                    src={`data:${message.imageMimeType || 'image/jpeg'};base64,${message.imageData}`} 
                    alt="Diagnostic Artifact" 
                    className="max-h-96 w-full object-contain"
                  />
                </div>
              )
            )}

            {/* Text Content */}
            <div className="whitespace-pre-wrap font-sans">
               {formatContent(message.content)}
            </div>

            {/* Grounding Sources */}
            {message.groundingSources && message.groundingSources.length > 0 && (
              <div className="mt-4 pt-3 border-t border-circuit-600/50">
                <div className="flex items-center gap-2 mb-2">
                  <ExternalLink size={12} className="text-circuit-accent" />
                  <p className="text-xs text-circuit-accent font-bold uppercase tracking-wider">Resources Found:</p>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {message.groundingSources.map((source, idx) => (
                    <a 
                      key={idx}
                      href={source.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-xs bg-circuit-900/50 p-2 rounded border border-circuit-700 hover:border-circuit-accent hover:text-circuit-accent transition-all truncate"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-circuit-500"></span>
                      <span className="truncate flex-1">{source.title || source.uri}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          {/* Timestamp */}
          <span className="text-[10px] text-circuit-500 mt-1 px-1 font-mono opacity-70">
            {formatTime(message.timestamp)}
          </span>
        </div>
      </div>
    </div>
  );
};
