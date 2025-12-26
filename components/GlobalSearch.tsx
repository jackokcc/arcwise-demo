
import React, { useState, useEffect, useRef } from 'react';
import { Document, KnowledgeItem, Language } from '../types';
import { i18n } from '../translations';
import { Search, FileText, Database, CornerUpLeft, Hash, Tag as TagIcon } from 'lucide-react';

interface GlobalSearchProps {
    isOpen: boolean;
    onClose: () => void;
    documents: Document[];
    items: KnowledgeItem[];
    onSelect: (type: 'doc' | 'item', id: string, projectId: string) => void;
    lang: Language;
}

const GlobalSearch: React.FC<GlobalSearchProps> = ({ isOpen, onClose, documents, items, onSelect, lang }) => {
    const [query, setQuery] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const t = i18n[lang].globalSearch;

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 50);
        } else {
            setQuery('');
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const lowerQuery = query.toLowerCase();

    const filteredDocs = query ? documents.filter(doc => 
        doc.title.toLowerCase().includes(lowerQuery) || 
        doc.content.toLowerCase().includes(lowerQuery)
    ).slice(0, 5) : [];

    const filteredItems = query ? items.filter(item => 
        item.title.toLowerCase().includes(lowerQuery) || 
        item.content.toLowerCase().includes(lowerQuery) ||
        item.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
        item.type.toLowerCase().includes(lowerQuery)
    ).slice(0, 5) : [];

    const hasResults = filteredDocs.length > 0 || filteredItems.length > 0;

    return (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh] bg-slate-900/20 backdrop-blur-sm" onClick={onClose}>
            <div 
                className="w-[600px] bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[60vh] border border-slate-200" 
                onClick={e => e.stopPropagation()}
            >
                {/* Search Header */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100">
                    <Search size={20} className="text-slate-400" />
                    <input 
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder={t.placeholder}
                        className="flex-1 text-lg outline-none placeholder:text-slate-400 text-slate-800"
                    />
                    <div className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-1 rounded">ESC</div>
                </div>

                {/* Results Area */}
                <div className="overflow-y-auto p-2">
                    {!query && (
                        <div className="py-8 text-center text-slate-400 text-sm">
                            Type to start searching...
                        </div>
                    )}
                    
                    {query && !hasResults && (
                        <div className="py-8 text-center text-slate-500 text-sm">
                            {t.noResults}
                        </div>
                    )}

                    {filteredDocs.length > 0 && (
                        <div className="mb-2">
                            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-2">
                                {t.documents}
                            </div>
                            {filteredDocs.map(doc => (
                                <button
                                    key={doc.id}
                                    onClick={() => {
                                        onSelect('doc', doc.id, doc.projectId);
                                        onClose();
                                    }}
                                    className="w-full text-left px-3 py-2 flex items-center justify-between group hover:bg-indigo-50 rounded-lg transition-colors"
                                >
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className="p-1.5 bg-slate-100 rounded text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600">
                                            <FileText size={16} />
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-slate-800 group-hover:text-indigo-700">{doc.title}</div>
                                            <div className="text-xs text-slate-400 truncate max-w-[300px]">{doc.content.substring(0, 60)}...</div>
                                        </div>
                                    </div>
                                    <CornerUpLeft size={14} className="text-slate-300 opacity-0 group-hover:opacity-100" />
                                </button>
                            ))}
                        </div>
                    )}

                    {filteredItems.length > 0 && (
                        <div>
                            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-2 mt-2">
                                {t.items}
                            </div>
                            {filteredItems.map(item => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        onSelect('item', item.id, item.projectId);
                                        onClose();
                                    }}
                                    className="w-full text-left px-3 py-2 flex items-center justify-between group hover:bg-indigo-50 rounded-lg transition-colors"
                                >
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className="p-1.5 bg-slate-100 rounded text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600">
                                            <Database size={16} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium text-slate-800 group-hover:text-indigo-700">{item.title}</span>
                                                <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 rounded uppercase">{item.type}</span>
                                            </div>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                {item.tags.slice(0, 3).map(tag => (
                                                    <span key={tag} className="text-[10px] text-slate-400 flex items-center gap-0.5">
                                                        <Hash size={8} /> {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <CornerUpLeft size={14} className="text-slate-300 opacity-0 group-hover:opacity-100" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GlobalSearch;
