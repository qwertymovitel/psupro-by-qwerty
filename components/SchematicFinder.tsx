import React, { useState } from 'react';
import { searchSchematics } from '../services/gemini';
import { MessageBubble } from './MessageBubble';
import { Message, Sender, MessageType } from '../types';
import { Search, Loader2, FileText, Download } from 'lucide-react';

export const SchematicFinder: React.FC = () => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<Message[]>([]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    const searchResult = await searchSchematics(query);
    
    const newMsg: Message = {
      id: Date.now().toString(),
      sender: Sender.AI,
      content: searchResult.text,
      type: MessageType.SEARCH_RESULT,
      timestamp: Date.now(),
      groundingSources: searchResult.groundingSources
    };

    setResults([newMsg]); // Replace previous search for cleaner UI in this mode
    setIsSearching(false);
  };

  return (
    <div className="flex flex-col h-full bg-circuit-900 p-6 overflow-y-auto">
      <div className="max-w-3xl mx-auto w-full">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Schematic & Boardview Locator</h2>
          <p className="text-circuit-500 text-sm">
            Enter the PSU model number (e.g., "BN44-00609A"), PCB identifier (e.g., "EAX64907701"), or IC marking.
          </p>
        </div>

        {/* Search Box */}
        <form onSubmit={handleSearch} className="mb-10 relative">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-circuit-accent to-purple-600 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex bg-circuit-800 rounded-lg overflow-hidden border border-circuit-600 ring-1 ring-white/10">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter Board Number / Model..."
                className="flex-1 bg-transparent text-white px-6 py-4 focus:outline-none text-lg font-mono"
              />
              <button
                type="submit"
                disabled={isSearching}
                className="bg-circuit-700 hover:bg-circuit-600 text-white px-8 py-4 transition-colors flex items-center gap-2 border-l border-circuit-600"
              >
                {isSearching ? <Loader2 className="animate-spin" /> : <Search />}
                <span className="hidden sm:inline">Locate</span>
              </button>
            </div>
          </div>
        </form>

        {/* Results Area */}
        <div className="space-y-6">
          {isSearching && (
             <div className="text-center py-12">
                <Loader2 className="w-12 h-12 text-circuit-accent animate-spin mx-auto mb-4" />
                <p className="text-circuit-500">Scouring technical databases...</p>
             </div>
          )}

          {results.map((msg) => (
            <div key={msg.id} className="bg-circuit-800 border border-circuit-700 rounded-xl overflow-hidden">
              <div className="bg-circuit-700/50 px-6 py-3 border-b border-circuit-700 flex items-center gap-2">
                <FileText className="text-circuit-accent w-5 h-5" />
                <h3 className="font-bold text-white">Search Report</h3>
              </div>
              <div className="p-6">
                <div className="prose prose-invert max-w-none mb-6">
                  <p className="whitespace-pre-wrap text-gray-300">{msg.content}</p>
                </div>

                {msg.groundingSources && msg.groundingSources.length > 0 ? (
                  <div className="grid gap-3 md:grid-cols-2">
                    {msg.groundingSources.map((source, idx) => (
                      <a
                        key={idx}
                        href={source.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-3 rounded-lg bg-circuit-900 border border-circuit-700 hover:border-circuit-accent hover:bg-circuit-800 transition-all group"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="w-8 h-8 rounded bg-circuit-800 flex items-center justify-center text-circuit-500 group-hover:text-circuit-accent">
                            <Download size={16} />
                          </div>
                          <span className="text-sm text-gray-300 truncate font-mono">{source.title || "External Resource"}</span>
                        </div>
                        <ExternalLinkIcon />
                      </a>
                    ))}
                  </div>
                ) : (
                   !isSearching && <div className="p-4 bg-circuit-900/50 rounded text-sm text-gray-500 text-center">No direct links found via search grounding. Try variation of the model number.</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ExternalLinkIcon = () => (
  <svg className="w-4 h-4 text-gray-500 group-hover:text-circuit-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
  </svg>
);
