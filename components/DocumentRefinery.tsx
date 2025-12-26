import React, { useState, useEffect } from 'react';
import { Document, KnowledgeItem, Project, Language } from '../types';
import { refineContent, ExtractedItemDraft } from '../services/geminiService';
import { Sparkles, Save, Tag, ArrowRight, Loader2, Database, LayoutTemplate } from 'lucide-react';
import { i18n } from '../translations';

interface DocumentRefineryProps {
  document: Document;
  project: Project;
  existingItems: KnowledgeItem[];
  onSaveDocument: (doc: Document) => void;
  onSaveItems: (items: KnowledgeItem[]) => void;
  lang: Language;
}

const DocumentRefinery: React.FC<DocumentRefineryProps> = ({ document, project, existingItems, onSaveDocument, onSaveItems, lang }) => {
  const [content, setContent] = useState(document.content);
  const [isProcessing, setIsProcessing] = useState(false);
  const [draftItems, setDraftItems] = useState<ExtractedItemDraft[]>([]);
  const [linkedItems, setLinkedItems] = useState<KnowledgeItem[]>(
    existingItems.filter(i => document.extractedItemIds.includes(i.id))
  );

  const t = i18n[lang].refinery;
  const tProject = i18n[lang].project;

  useEffect(() => {
    setContent(document.content);
    setLinkedItems(existingItems.filter(i => document.extractedItemIds.includes(i.id)));
  }, [document, existingItems]);

  const handleRefine = async () => {
    setIsProcessing(true);
    try {
      // Pass language to service to get results in the correct language
      const result = await refineContent(content, project.id, lang);
      setDraftItems(result);
    } catch (e) {
      console.error(e);
      alert("Refinement failed. Check console for details.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApproveItem = (draft: ExtractedItemDraft) => {
    const newItem: KnowledgeItem = {
      id: `new-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: draft.title,
      content: draft.summary,
      type: draft.type,
      tags: draft.tags,
      projectId: project.id,
      relations: [],
      createdAt: new Date().toISOString()
    };

    onSaveItems([newItem]);
    
    // Update local link state
    setLinkedItems(prev => [...prev, newItem]);
    
    // Update document linking
    const updatedDoc = {
        ...document,
        extractedItemIds: [...document.extractedItemIds, newItem.id],
        content: content
    };
    onSaveDocument(updatedDoc);

    // Remove from drafts
    setDraftItems(prev => prev.filter(d => d !== draft));
  };

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="h-16 border-b border-slate-200 bg-white px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <LayoutTemplate size={20} />
          </div>
          <div>
            <h2 className="font-semibold text-slate-800">{document.title}</h2>
            <div className="text-xs text-slate-500 flex items-center gap-1">
              {project.name} <span className="text-slate-300">/</span> {document.status === 'refined' ? tProject.refined : tProject.draft}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
            <button 
                onClick={() => onSaveDocument({...document, content})}
                className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium transition-colors"
            >
                <Save size={16} /> {t.saveDraft}
            </button>
            <button 
                onClick={handleRefine}
                disabled={isProcessing}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
            >
                {isProcessing ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                {isProcessing ? t.refining : t.refine}
            </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Editor Area */}
        <div className="flex-1 bg-slate-50 p-8 overflow-y-auto">
          <div className="max-w-3xl mx-auto bg-white min-h-[800px] p-12 rounded-xl shadow-sm border border-slate-200">
             <textarea 
                className="w-full h-full min-h-[600px] resize-none outline-none text-slate-700 leading-relaxed font-normal"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Start writing your document here..."
             />
          </div>
        </div>

        {/* Knowledge Refinery Panel */}
        <div className="w-96 bg-white border-l border-slate-200 flex flex-col shrink-0">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <Database size={16} className="text-indigo-600"/> 
              {t.knowledgeAssets}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {t.manageAssets}
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            
            {/* Drafts Section */}
            {draftItems.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs uppercase tracking-wider font-semibold text-amber-600">
                    <span>{t.suggestions} ({draftItems.length})</span>
                    <Sparkles size={12} />
                </div>
                {draftItems.map((draft, idx) => (
                    <div key={idx} className="bg-amber-50 border border-amber-200 rounded-lg p-3 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-2">
                            <span className="text-[10px] font-bold bg-amber-200 text-amber-800 px-1.5 py-0.5 rounded">
                                {draft.type}
                            </span>
                            <button 
                                onClick={() => handleApproveItem(draft)}
                                className="p-1 hover:bg-amber-200 rounded-full text-amber-700 transition-colors" title={t.approve}
                            >
                                <ArrowRight size={16} />
                            </button>
                        </div>
                        <h4 className="font-medium text-slate-800 text-sm mb-1">{draft.title}</h4>
                        <p className="text-xs text-slate-600 mb-2 leading-relaxed">{draft.summary}</p>
                        <div className="flex flex-wrap gap-1">
                            {draft.tags.map(tag => (
                                <span key={tag} className="text-[10px] text-slate-500 bg-white border border-amber-200 px-1 rounded flex items-center gap-0.5">
                                    <Tag size={8} /> {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
              </div>
            )}

            {/* Existing Items */}
            <div className="space-y-3">
                 <div className="text-xs uppercase tracking-wider font-semibold text-slate-400">
                    {t.refinedItems} ({linkedItems.length})
                </div>
                {linkedItems.length === 0 && (
                    <div className="text-center py-8 text-slate-400 text-sm italic">
                        {t.noItems}
                    </div>
                )}
                {linkedItems.map((item) => (
                     <div key={item.id} className="bg-white border border-slate-200 rounded-lg p-3 group hover:border-indigo-300 transition-colors">
                        <div className="flex items-center justify-between mb-1">
                             <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                {item.type}
                            </span>
                        </div>
                        <h4 className="font-medium text-slate-800 text-sm">{item.title}</h4>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.content}</p>
                     </div>
                ))}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentRefinery;
