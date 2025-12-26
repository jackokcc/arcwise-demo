
import React, { useState, useEffect } from 'react';
import { 
    Layout, Layers, FolderOpen, FileText, Settings, 
    Plus, ChevronRight, Hash, Database, Search, 
    Network, Globe, Languages, FolderPlus, MoreVertical,
    Edit2, Trash2, CornerUpLeft, ChevronDown, Folder,
    FolderInput, Tag as TagIcon, LayoutGrid, List,
    BookOpen, Briefcase
} from 'lucide-react';
import { 
    MOCK_PROJECTS, MOCK_WORKSPACES, MOCK_FOLDERS, 
    MOCK_DOCUMENTS, MOCK_ITEMS, MOCK_SOURCES, MOCK_TAGS, MOCK_CATEGORIES, MOCK_DOMAINS 
} from './constants';
import { 
    ViewState, Project, Workspace, Document, 
    KnowledgeItem, ProjectFolder, Language, Tag, Category, KnowledgeDomain 
} from './types';
import DocumentRefinery from './components/DocumentRefinery';
import KnowledgeGraph from './components/KnowledgeGraph';
import TaxonomyManager from './components/TaxonomyManager';
import GlobalSearch from './components/GlobalSearch';
import { i18n } from './translations';

// --- Folder Management Modals ---
interface FolderModalProps {
    isOpen: boolean;
    mode: 'create' | 'edit';
    folder?: ProjectFolder;
    allFolders: ProjectFolder[];
    projectId: string;
    currentFolderId?: string; // For setting default parent in create mode
    onClose: () => void;
    onSave: (name: string, parentId?: string) => void;
    onDelete?: () => void;
    lang: Language;
}

const FolderModal: React.FC<FolderModalProps> = ({ 
    isOpen, mode, folder, allFolders, projectId, currentFolderId, onClose, onSave, onDelete, lang 
}) => {
    const [name, setName] = useState(folder?.name || '');
    const [parentId, setParentId] = useState<string | undefined>(folder?.parentId || currentFolderId);
    
    // Reset state when opening
    React.useEffect(() => {
        if (isOpen) {
            setName(folder?.name || '');
            setParentId(folder?.parentId || (mode === 'create' ? currentFolderId : undefined));
        }
    }, [isOpen, folder, currentFolderId, mode]);

    if (!isOpen) return null;

    const t = i18n[lang].project.folders;
    
    // Filter out self and children to prevent cycles when moving
    const validParents = allFolders.filter(f => {
        if (mode === 'create') return f.projectId === projectId;
        // Edit mode: exclude self and any children (simplified check: just exclude self for now)
        return f.projectId === projectId && f.id !== folder?.id;
    });

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-96 p-6">
                <h3 className="text-lg font-semibold mb-4 text-slate-800">
                    {mode === 'create' ? t.new : t.edit}
                </h3>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.name}</label>
                        <input 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            autoFocus
                        />
                    </div>
                    
                    <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.parent}</label>
                        <select 
                            value={parentId || ''}
                            onChange={(e) => setParentId(e.target.value || undefined)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        >
                            <option value="">{t.noParent}</option>
                            {validParents.map(f => (
                                <option key={f.id} value={f.id}>{f.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex items-center justify-between mt-6">
                    {mode === 'edit' && onDelete ? (
                        <button 
                            onClick={() => {
                                if(window.confirm(t.deleteConfirm)) onDelete();
                            }}
                            className="text-red-500 hover:bg-red-50 p-2 rounded transition-colors"
                            title={t.delete}
                        >
                            <Trash2 size={18} />
                        </button>
                    ) : <div></div>}
                    
                    <div className="flex gap-2">
                        <button 
                            onClick={onClose}
                            className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium"
                        >
                            {t.cancel}
                        </button>
                        <button 
                            onClick={() => onSave(name, parentId)}
                            disabled={!name.trim()}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {mode === 'create' ? t.create : t.update}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Move Document Modal ---
interface MoveDocumentModalProps {
    isOpen: boolean;
    document?: Document;
    allFolders: ProjectFolder[];
    projectId: string;
    onClose: () => void;
    onMove: (newFolderId?: string) => void;
    lang: Language;
}

const MoveDocumentModal: React.FC<MoveDocumentModalProps> = ({
    isOpen, document, allFolders, projectId, onClose, onMove, lang
}) => {
    const [targetFolderId, setTargetFolderId] = useState<string | undefined>(document?.folderId);
    
    React.useEffect(() => {
        if (isOpen && document) {
            setTargetFolderId(document.folderId);
        }
    }, [isOpen, document]);

    if (!isOpen || !document) return null;

    const t = i18n[lang].project.folders; // Reuse cancel
    const tMove = i18n[lang].project.moveDoc;

    const projectFolders = allFolders.filter(f => f.projectId === projectId);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-96 p-6">
                <h3 className="text-lg font-semibold mb-4 text-slate-800">{tMove.title}</h3>
                <p className="text-sm text-slate-500 mb-4">Moving <span className="font-medium text-slate-700">"{document.title}"</span></p>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{tMove.destination}</label>
                        <select 
                            value={targetFolderId || ''}
                            onChange={(e) => setTargetFolderId(e.target.value || undefined)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        >
                            <option value="">{t.noParent}</option>
                            {projectFolders.map(f => (
                                <option key={f.id} value={f.id}>{f.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex justify-end gap-2 mt-6">
                    <button 
                        onClick={onClose}
                        className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium"
                    >
                        {t.cancel}
                    </button>
                    <button 
                        onClick={() => onMove(targetFolderId)}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
                    >
                        {tMove.move}
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- New Document Modal ---
interface DocModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (title: string, content: string) => void;
    lang: Language;
}

const DocModal: React.FC<DocModalProps> = ({ isOpen, onClose, onSave, lang }) => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const t = i18n[lang].project.newDocModal;

    // Reset when opening
    React.useEffect(() => {
        if(isOpen) {
            setTitle('');
            setContent('');
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-[500px] p-6">
                <h3 className="text-lg font-semibold mb-4 text-slate-800">{t.title}</h3>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.docTitle}</label>
                        <input 
                            type="text" 
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            autoFocus
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.initialContent}</label>
                        <textarea 
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 h-32 resize-none"
                            placeholder="..."
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-2 mt-6">
                    <button 
                        onClick={onClose}
                        className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium"
                    >
                        {t.cancel}
                    </button>
                    <button 
                        onClick={() => onSave(title, content)}
                        disabled={!title.trim()}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {t.create}
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- New Project Modal ---
interface ProjectModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (name: string, desc: string) => void;
    lang: Language;
}

const ProjectModal: React.FC<ProjectModalProps> = ({ isOpen, onClose, onSave, lang }) => {
    const [name, setName] = useState('');
    const [desc, setDesc] = useState('');
    const t = i18n[lang].project.newProjectModal;
    const tCommon = i18n[lang].project.folders;

    React.useEffect(() => {
        if (isOpen) {
            setName('');
            setDesc('');
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-96 p-6">
                <h3 className="text-lg font-semibold mb-4 text-slate-800">{t.title}</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.name}</label>
                        <input 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            autoFocus
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.desc}</label>
                        <textarea 
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 h-20 resize-none"
                        />
                    </div>
                </div>
                <div className="flex justify-end gap-2 mt-6">
                    <button onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium">
                        {tCommon.cancel}
                    </button>
                    <button 
                        onClick={() => onSave(name, desc)}
                        disabled={!name.trim()}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {t.create}
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- Item Modal (Create/Edit) ---
interface ItemModalProps {
    isOpen: boolean;
    mode: 'create' | 'edit';
    item?: KnowledgeItem;
    categories: Category[];
    domains: KnowledgeDomain[];
    onClose: () => void;
    onSave: (data: Partial<KnowledgeItem>) => void;
    onDelete?: (id: string) => void;
    lang: Language;
}

const ItemModal: React.FC<ItemModalProps> = ({ isOpen, mode, item, categories, domains, onClose, onSave, onDelete, lang }) => {
    const [title, setTitle] = useState('');
    const [type, setType] = useState('');
    const [domainId, setDomainId] = useState('');
    const [content, setContent] = useState('');
    const [tagsStr, setTagsStr] = useState('');

    const t = i18n[lang].project.itemModal;
    const tCommon = i18n[lang].project.folders; // Reuse common labels

    // Filter categories to only 'item' types
    const itemCategories = categories.filter(c => c.targetEntityType === 'item');

    React.useEffect(() => {
        if(isOpen) {
            setTitle(item?.title || '');
            setType(item?.type || (itemCategories[0]?.name || ''));
            setDomainId(item?.domainId || '');
            setContent(item?.content || '');
            setTagsStr(item?.tags.join(', ') || '');
        }
    }, [isOpen, item, itemCategories]);

    if (!isOpen) return null;

    const handleSave = () => {
        onSave({
            title,
            type,
            domainId: domainId || undefined,
            content,
            tags: tagsStr.split(',').map(s => s.trim()).filter(s => s)
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-[500px] p-6">
                <h3 className="text-lg font-semibold mb-4 text-slate-800">
                    {mode === 'create' ? t.newTitle : t.editTitle}
                </h3>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.title}</label>
                        <input 
                            type="text" 
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            autoFocus
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.type}</label>
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                            >
                                <option value="" disabled>Select Type</option>
                                {itemCategories.map(c => (
                                    <option key={c.id} value={c.name}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.domain}</label>
                            <select
                                value={domainId}
                                onChange={(e) => setDomainId(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                            >
                                <option value="">Uncategorized</option>
                                {domains.map(d => (
                                    <option key={d.id} value={d.id}>{d.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.summary}</label>
                        <textarea 
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 h-24 resize-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.tags}</label>
                        <input 
                            type="text" 
                            value={tagsStr}
                            onChange={(e) => setTagsStr(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="tech, strategy, q1"
                        />
                    </div>
                </div>

                <div className="flex justify-between mt-6">
                    {mode === 'edit' && onDelete && item ? (
                        <button 
                            onClick={() => {
                                if(window.confirm(t.deleteConfirm)) onDelete(item.id);
                            }}
                            className="text-red-500 hover:bg-red-50 p-2 rounded transition-colors"
                        >
                            <Trash2 size={18} />
                        </button>
                    ) : <div></div>}
                    
                    <div className="flex gap-2">
                        <button 
                            onClick={onClose}
                            className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium"
                        >
                            {tCommon.cancel}
                        </button>
                        <button 
                            onClick={handleSave}
                            disabled={!title.trim() || !type}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {mode === 'create' ? tCommon.create : tCommon.update}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const App: React.FC = () => {
    // Global State (Simulating Backend)
    const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
    const [workspaces] = useState<Workspace[]>(MOCK_WORKSPACES);
    const [folders, setFolders] = useState<ProjectFolder[]>(MOCK_FOLDERS);
    const [documents, setDocuments] = useState<Document[]>(MOCK_DOCUMENTS);
    const [items, setItems] = useState<KnowledgeItem[]>(MOCK_ITEMS);
    const [tags, setTags] = useState<Tag[]>(MOCK_TAGS);
    const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);
    const [domains, setDomains] = useState<KnowledgeDomain[]>(MOCK_DOMAINS);
    
    // UI State
    const [currentView, setCurrentView] = useState<ViewState>({ type: 'WORKSPACE_DASHBOARD', workspaceId: workspaces[0].id });
    const [lang, setLang] = useState<Language>('en');
    const [activeProjectTab, setActiveProjectTab] = useState<'docs' | 'items'>('docs');
    const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | undefined>(undefined);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    
    // Sidebar State
    const [isProjectsExpanded, setIsProjectsExpanded] = useState(true);
    const [projectFilter, setProjectFilter] = useState('');

    // Folder Management State
    const [folderModal, setFolderModal] = useState<{
        isOpen: boolean;
        mode: 'create' | 'edit';
        folder?: ProjectFolder;
    }>({ isOpen: false, mode: 'create' });

    // Document Management State
    const [docModal, setDocModal] = useState<{ isOpen: boolean }>({ isOpen: false });
    const [moveDocModal, setMoveDocModal] = useState<{ isOpen: boolean, document?: Document }>({ isOpen: false });

    // Project Management State
    const [projectModal, setProjectModal] = useState<{ isOpen: boolean }>({ isOpen: false });

    // Item Management State
    const [itemModal, setItemModal] = useState<{
        isOpen: boolean;
        mode: 'create' | 'edit';
        item?: KnowledgeItem;
    }>({ isOpen: false, mode: 'create' });

    // Helpers
    const activeWorkspace = workspaces.find(w => currentView.type === 'WORKSPACE_DASHBOARD' && w.id === currentView.workspaceId);
    const activeProject = projects.find(p => (currentView.type === 'PROJECT_BROWSER' || currentView.type === 'DOCUMENT_REFINERY' || currentView.type === 'KNOWLEDGE_GRAPH') && p.id === currentView.projectId);

    const t = i18n[lang];

    // --- Global Keyboard Shortcuts ---
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsSearchOpen(true);
            }
            if (e.key === 'Escape') {
                setIsSearchOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleSaveDocument = (updatedDoc: Document) => {
        setDocuments(prev => prev.map(d => d.id === updatedDoc.id ? updatedDoc : d));
    };

    const handleSaveItems = (newItems: KnowledgeItem[]) => {
        setItems(prev => [...prev, ...newItems]);
    };

    // --- Project Operations ---
    const handleCreateProject = (name: string, desc: string) => {
        const newProject: Project = {
            id: `p-${Date.now()}`,
            name,
            description: desc,
            tenantId: 't1',
            ownerId: 'u1'
        };
        setProjects(prev => [...prev, newProject]);
        setProjectModal({ isOpen: false });
        setCurrentView({ type: 'PROJECT_BROWSER', projectId: newProject.id });
    };

    // --- Folder CRUD Operations ---
    const handleCreateFolder = (name: string, parentId?: string) => {
        if (!activeProject) return;
        const newFolder: ProjectFolder = {
            id: `f-${Date.now()}`,
            name,
            projectId: activeProject.id,
            parentId
        };
        setFolders(prev => [...prev, newFolder]);
        setFolderModal({ ...folderModal, isOpen: false });
    };

    const handleUpdateFolder = (name: string, parentId?: string) => {
        if (!folderModal.folder) return;
        setFolders(prev => prev.map(f => 
            f.id === folderModal.folder!.id ? { ...f, name, parentId } : f
        ));
        setFolderModal({ ...folderModal, isOpen: false });
    };

    const handleDeleteFolder = () => {
        if (!folderModal.folder) return;
        const folderId = folderModal.folder.id;
        
        // 1. Move subfolders to root
        setFolders(prev => {
            const remaining = prev.filter(f => f.id !== folderId);
            return remaining.map(f => f.parentId === folderId ? { ...f, parentId: undefined } : f);
        });

        // 2. Move documents to root (undefined folderId)
        setDocuments(prev => prev.map(d => 
            d.folderId === folderId ? { ...d, folderId: undefined } : d
        ));

        // 3. If current view is in this folder, move to root
        if (currentView.type === 'PROJECT_BROWSER' && (currentView as any).folderId === folderId) {
            setCurrentView({ ...currentView, folderId: undefined });
        }

        setFolderModal({ ...folderModal, isOpen: false });
    };

    // --- Document Operations ---
    const handleCreateDocument = (title: string, content: string) => {
        if (!activeProject) return;
        
        const newDoc: Document = {
            id: `d-${Date.now()}`,
            title,
            content: content || '',
            projectId: activeProject.id,
            folderId: (currentView as any).folderId, // Creates in current folder or root
            status: 'draft',
            extractedItemIds: [],
            lastModified: new Date().toISOString().split('T')[0]
        };

        setDocuments(prev => [...prev, newDoc]);
        setDocModal({ isOpen: false });
        
        // Automatically open the new document
        setCurrentView({ type: 'DOCUMENT_REFINERY', documentId: newDoc.id, projectId: activeProject.id });
    };

    const handleMoveDocument = (newFolderId?: string) => {
        if (!moveDocModal.document) return;
        setDocuments(prev => prev.map(d => 
            d.id === moveDocModal.document!.id ? { ...d, folderId: newFolderId } : d
        ));
        setMoveDocModal({ isOpen: false });
    };

    // --- Item CRUD Operations ---
    const handleCreateItem = (data: Partial<KnowledgeItem>) => {
        // If we are in project view, set project ID. 
        // If we are in Domain view... well, items must belong to a project. 
        // For now, simplify: only create items in project view.
        if (!activeProject) {
             alert("Please navigate to a project to create an item.");
             return;
        }

        const newItem: KnowledgeItem = {
            id: `i-${Date.now()}`,
            title: data.title!,
            type: data.type!,
            content: data.content || '',
            domainId: data.domainId,
            tags: data.tags || [],
            projectId: activeProject.id,
            relations: [],
            createdAt: new Date().toISOString()
        };
        setItems(prev => [...prev, newItem]);
        setItemModal({ ...itemModal, isOpen: false });
    };

    const handleUpdateItem = (data: Partial<KnowledgeItem>) => {
        if (!itemModal.item) return;
        setItems(prev => prev.map(i => i.id === itemModal.item!.id ? { ...i, ...data } : i));
        setItemModal({ ...itemModal, isOpen: false });
    };

    const handleDeleteItem = (id: string) => {
        setItems(prev => prev.filter(i => i.id !== id));
        setItemModal({ ...itemModal, isOpen: false });
    };

    const handleSearchResultSelect = (type: 'doc' | 'item', id: string, projectId: string) => {
        if (type === 'doc') {
            setCurrentView({ type: 'DOCUMENT_REFINERY', documentId: id, projectId });
        } else {
            const item = items.find(i => i.id === id);
            if (item) {
                setItemModal({ isOpen: true, mode: 'edit', item });
            }
        }
    };

    const toggleLanguage = () => {
        setLang(prev => prev === 'en' ? 'zh' : 'en');
    };

    const renderSidebar = () => (
        <div className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800">
            {/* Brand */}
            <div className="h-16 flex items-center px-6 border-b border-slate-800 gap-2 cursor-pointer" onClick={() => setCurrentView({ type: 'PROJECT_LIST' })}>
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                    <Database size={18} />
                </div>
                <span className="font-bold text-white tracking-tight">{t.sidebar.brand}</span>
            </div>

            {/* Workspaces Section */}
            <div className="p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 px-2">{t.sidebar.workspaces}</div>
                <div className="space-y-1">
                    {workspaces.map(w => (
                        <button 
                            key={w.id}
                            onClick={() => setCurrentView({ type: 'WORKSPACE_DASHBOARD', workspaceId: w.id })}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${
                                currentView.type === 'WORKSPACE_DASHBOARD' && currentView.workspaceId === w.id 
                                ? 'bg-indigo-600 text-white' 
                                : 'hover:bg-slate-800'
                            }`}
                        >
                            <Layout size={16} />
                            {w.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Projects Section */}
            <div className="p-4 pt-0">
                <div 
                    className="group flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 px-2 cursor-pointer hover:text-slate-300 transition-colors"
                    onClick={() => setIsProjectsExpanded(!isProjectsExpanded)}
                >
                    <div className="flex items-center gap-2">
                        {isProjectsExpanded ? <ChevronDown size={12}/> : <ChevronRight size={12}/>}
                        <span>{t.sidebar.projects}</span>
                    </div>
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            setProjectModal({ isOpen: true });
                        }}
                        className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-white transition-colors"
                        title={t.sidebar.createProject}
                    >
                        <Plus size={14} />
                    </button>
                </div>
                
                {isProjectsExpanded && (
                    <>
                        <div className="px-2 mb-2">
                            <div className="relative">
                                <Search size={12} className="absolute left-2 top-2 text-slate-500 pointer-events-none"/>
                                <input 
                                    type="text" 
                                    value={projectFilter}
                                    onChange={(e) => setProjectFilter(e.target.value)}
                                    placeholder={t.sidebar.filterProjects}
                                    className="w-full bg-slate-800 text-xs text-slate-300 rounded-md py-1.5 pl-7 pr-2 border border-slate-700 focus:border-indigo-500 focus:outline-none placeholder:text-slate-600 transition-all"
                                />
                            </div>
                        </div>
                        <div className="space-y-1 max-h-[200px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent"> 
                            {projects.length === 0 ? (
                                <button 
                                    onClick={() => setProjectModal({ isOpen: true })}
                                    className="w-full text-center py-6 border border-dashed border-slate-700 rounded-lg text-xs text-slate-500 hover:border-slate-500 hover:text-slate-400 transition-colors group"
                                >
                                <div className="mb-1"><Plus size={16} className="mx-auto opacity-50 group-hover:opacity-100"/></div>
                                {t.sidebar.noProjects}
                                </button>
                            ) : (
                                projects
                                    .filter(p => p.name.toLowerCase().includes(projectFilter.toLowerCase()))
                                    .map(p => (
                                        <button 
                                            key={p.id}
                                            onClick={() => {
                                                setCurrentView({ type: 'PROJECT_BROWSER', projectId: p.id });
                                                setActiveProjectTab('docs');
                                            }}
                                            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${
                                                (currentView.type === 'PROJECT_BROWSER' || currentView.type === 'DOCUMENT_REFINERY' || currentView.type === 'KNOWLEDGE_GRAPH') && (currentView as any).projectId === p.id
                                                ? 'bg-slate-800 text-white' 
                                                : 'hover:bg-slate-800'
                                            }`}
                                        >
                                            <Layers size={16} />
                                            {p.name}
                                        </button>
                                ))
                            )}
                        </div>
                        {projects.length > 0 && (
                             <button 
                                onClick={() => setCurrentView({ type: 'PROJECT_LIST' })}
                                className="w-full text-center py-2 text-xs text-slate-500 hover:text-slate-300 transition-colors border-t border-slate-800 mt-1"
                            >
                                {t.sidebar.viewAll}
                            </button>
                        )}
                    </>
                )}
            </div>

            {/* Global Knowledge Section */}
            <div className="p-4 pt-0">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 px-2">Global Knowledge</div>
                <button 
                    onClick={() => setCurrentView({ type: 'DOMAIN_BROWSER' })}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${
                        currentView.type === 'DOMAIN_BROWSER' ? 'bg-slate-800 text-white' : 'hover:bg-slate-800'
                    }`}
                >
                    <BookOpen size={16} />
                    {t.sidebar.domains}
                </button>
            </div>

            {/* Settings Section */}
            <div className="p-4 pt-0">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 px-2">{t.sidebar.admin}</div>
                <button 
                    onClick={() => setCurrentView({ type: 'TAXONOMY_MANAGER' })}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${
                        currentView.type === 'TAXONOMY_MANAGER' ? 'bg-slate-800 text-white' : 'hover:bg-slate-800'
                    }`}
                >
                    <Settings size={16} />
                    {t.sidebar.taxonomy}
                </button>
            </div>
            
            <div className="mt-auto p-4 border-t border-slate-800">
                <div className="flex items-center gap-3 px-2 mb-4">
                    <button 
                        onClick={toggleLanguage}
                        className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
                    >
                        <Languages size={14} />
                        {lang === 'en' ? 'English' : '中文 (Chinese)'}
                    </button>
                </div>
                <div className="flex items-center gap-3 px-2">
                    <div className="w-8 h-8 rounded-full bg-slate-700"></div>
                    <div className="text-sm">
                        <div className="text-white">{t.sidebar.admin}</div>
                        <div className="text-xs text-slate-500">{t.sidebar.tenant}</div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderProjectList = () => (
        <div className="flex-1 bg-slate-50 overflow-y-auto p-8">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">{t.sidebar.projects}</h1>
                    <p className="text-slate-500 text-sm mt-1">{projects.length} Projects in tenant</p>
                </div>
                <button 
                    onClick={() => setProjectModal({ isOpen: true })}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
                >
                    <Plus size={16} /> {t.sidebar.createProject}
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {projects.map(p => {
                    const docCount = documents.filter(d => d.projectId === p.id).length;
                    const itemCount = items.filter(i => i.projectId === p.id).length;
                    
                    return (
                        <div 
                            key={p.id}
                            onClick={() => {
                                setCurrentView({ type: 'PROJECT_BROWSER', projectId: p.id });
                                setActiveProjectTab('docs');
                            }}
                            className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer group flex flex-col h-48"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div className="p-2 bg-slate-100 rounded-lg group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                    <Layers size={20} />
                                </div>
                                <div className="px-2 py-1 bg-slate-50 text-slate-400 text-[10px] font-bold rounded uppercase">
                                    {p.id.slice(0, 4)}
                                </div>
                            </div>
                            <h3 className="text-lg font-semibold text-slate-800 mb-2 group-hover:text-indigo-700 transition-colors">{p.name}</h3>
                            <p className="text-sm text-slate-500 line-clamp-2 mb-4 flex-1">{p.description}</p>
                            <div className="flex items-center gap-4 text-xs text-slate-500 border-t border-slate-100 pt-3">
                                <div className="flex items-center gap-1">
                                    <FileText size={12}/> {docCount} Docs
                                </div>
                                <div className="flex items-center gap-1">
                                    <Database size={12}/> {itemCount} Items
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );

    const renderWorkspaceDashboard = (w: Workspace) => (
        <div className="flex-1 bg-slate-50 overflow-y-auto p-8">
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-slate-900">{w.name}</h1>
                <p className="text-slate-500">{t.workspace.subtitle}</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Stats Cards */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-slate-500 text-sm font-medium mb-1">{t.workspace.stats.referencedDocs}</div>
                    <div className="text-3xl font-bold text-slate-900">{w.referencedDocumentIds.length}</div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-slate-500 text-sm font-medium mb-1">{t.workspace.stats.knowledgeItems}</div>
                    <div className="text-3xl font-bold text-indigo-600">{w.referencedItemIds.length}</div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-slate-500 text-sm font-medium mb-1">{t.workspace.stats.domains}</div>
                    <div className="text-3xl font-bold text-slate-900">{domains.length}</div>
                </div>
            </div>

            <div className="mb-6">
                <h2 className="text-lg font-semibold text-slate-800 mb-4">{t.workspace.referencedHeader}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {items.filter(i => w.referencedItemIds.includes(i.id)).map(item => (
                        <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">{item.type}</span>
                            </div>
                            <h3 className="font-semibold text-slate-800 mb-2">{item.title}</h3>
                            <p className="text-sm text-slate-500 line-clamp-2">{item.content}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderDomainBrowser = () => {
        const selectedDomainId = currentView.type === 'DOMAIN_BROWSER' ? currentView.domainId : undefined;
        const visibleItems = items.filter(i => 
            selectedDomainId ? i.domainId === selectedDomainId : true
        );
        const tDomain = i18n[lang].domain;

        return (
            <div className="flex-1 bg-slate-50 flex flex-col h-screen overflow-hidden">
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <BookOpen size={20} className="text-indigo-600"/>
                            {tDomain.title}
                        </h1>
                        <p className="text-xs text-slate-500">{tDomain.subtitle}</p>
                    </div>
                </header>

                <div className="flex-1 overflow-hidden flex">
                    {/* Domain List Sidebar */}
                    <aside className="w-64 border-r border-slate-200 bg-white overflow-y-auto p-4">
                        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 px-2">{tDomain.select}</div>
                        <button
                            onClick={() => setCurrentView({ type: 'DOMAIN_BROWSER', domainId: undefined })}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors mb-1 ${
                                selectedDomainId === undefined ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-100 text-slate-700'
                            }`}
                        >
                            <Globe size={16} />
                            {tDomain.allDomains}
                        </button>
                        {domains.map(d => (
                            <button
                                key={d.id}
                                onClick={() => setCurrentView({ type: 'DOMAIN_BROWSER', domainId: d.id })}
                                className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors mb-1 ${
                                    selectedDomainId === d.id ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-100 text-slate-700'
                                }`}
                            >
                                <Hash size={16} className="text-slate-400"/>
                                <div>
                                    <div className="font-medium">{d.name}</div>
                                </div>
                            </button>
                        ))}
                    </aside>

                    {/* Domain Content */}
                    <div className="flex-1 overflow-auto p-8">
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {visibleItems.map(item => {
                                const project = projects.find(p => p.id === item.projectId);
                                const domain = domains.find(d => d.id === item.domainId);
                                
                                return (
                                    <div 
                                        key={item.id} 
                                        onClick={() => setItemModal({ isOpen: true, mode: 'edit', item })}
                                        className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer flex flex-col h-56 group relative"
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded uppercase self-start">
                                                    {item.type}
                                                </span>
                                                {/* Project Badge */}
                                                <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                                    <Layers size={10} /> {project?.name}
                                                </span>
                                            </div>
                                            <Edit2 size={14} className="text-slate-300 group-hover:text-indigo-500 opacity-0 group-hover:opacity-100 transition-all"/>
                                        </div>
                                        
                                        <h4 className="font-semibold text-slate-800 mb-2">{item.title}</h4>
                                        <p className="text-sm text-slate-500 flex-1 overflow-hidden line-clamp-3 leading-relaxed mb-2">
                                            {item.content}
                                        </p>

                                        <div className="mt-auto border-t border-slate-100 pt-2 flex justify-between items-center">
                                             <div className="flex gap-1 flex-wrap h-5 overflow-hidden">
                                                {item.tags.slice(0, 2).map(tag => (
                                                    <span key={tag} className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded flex items-center gap-1">
                                                        <TagIcon size={8} /> {tag}
                                                    </span>
                                                ))}
                                            </div>
                                            <span className="text-[10px] text-slate-400">
                                                {domain ? domain.name : tDomain.noDomain}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        {visibleItems.length === 0 && (
                             <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300 text-slate-400">
                                <Database size={32} className="mx-auto mb-2 opacity-50"/>
                                No items found in this domain.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const renderProjectBrowser = (p: Project) => {
        const currentFolderId = currentView.type === 'PROJECT_BROWSER' ? currentView.folderId : undefined;
        
        // Data for current view
        const projectFolders = folders.filter(f => f.projectId === p.id);
        const projectDocs = documents.filter(d => d.projectId === p.id);
        const projectItems = items.filter(i => i.projectId === p.id);
        
        // Filter content
        const visibleDocs = projectDocs.filter(d => 
            currentFolderId ? d.folderId === currentFolderId : !d.folderId
        );
        const visibleFolders = projectFolders.filter(f => 
            currentFolderId ? f.parentId === currentFolderId : !f.parentId
        );

        // Filter Items by Category
        const visibleItems = projectItems.filter(i => 
            selectedCategoryFilter ? i.type === selectedCategoryFilter : true
        );

        // Build breadcrumb
        const breadcrumb: {id?: string, name: string}[] = [{ name: t.project.root }];
        if (currentFolderId) {
            const path: ProjectFolder[] = [];
            let curr = projectFolders.find(f => f.id === currentFolderId);
            while (curr) {
                path.unshift(curr);
                curr = projectFolders.find(f => f.id === curr?.parentId);
            }
            path.forEach(f => breadcrumb.push({ id: f.id, name: f.name }));
        }

        // Recursive Folder Tree Component
        const FolderTreeItem: React.FC<{ folder: ProjectFolder, level?: number }> = ({ folder, level = 0 }) => {
            const isSelected = currentFolderId === folder.id;
            const hasChildren = projectFolders.some(f => f.parentId === folder.id);
            const [isExpanded, setIsExpanded] = useState(true);

            return (
                <div className="select-none">
                    <div 
                        className={`flex items-center justify-between group rounded-lg pr-2 py-1 mb-0.5 cursor-pointer transition-colors ${
                            isSelected ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-100 text-slate-700'
                        }`}
                        style={{ paddingLeft: `${level * 12 + 8}px` }}
                        onClick={() => setCurrentView({ type: 'PROJECT_BROWSER', projectId: p.id, folderId: folder.id })}
                    >
                        <div className="flex items-center gap-2 overflow-hidden">
                            <div 
                                onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
                                className={`p-0.5 rounded hover:bg-slate-200 ${hasChildren ? 'visible' : 'invisible'}`}
                            >
                                {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                            </div>
                            <Folder size={16} className={`shrink-0 ${isSelected ? 'fill-indigo-200' : 'fill-slate-100 text-slate-400'}`} />
                            <span className="text-sm font-medium truncate">{folder.name}</span>
                        </div>
                        <button 
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-200 rounded text-slate-500"
                            onClick={(e) => {
                                e.stopPropagation();
                                setFolderModal({ isOpen: true, mode: 'edit', folder });
                            }}
                        >
                            <MoreVertical size={12} />
                        </button>
                    </div>
                    {isExpanded && (
                        <div>
                            {projectFolders.filter(child => child.parentId === folder.id).map(child => (
                                <FolderTreeItem key={child.id} folder={child} level={level + 1} />
                            ))}
                        </div>
                    )}
                </div>
            );
        };

        const itemCategories = categories.filter(c => c.targetEntityType === 'item');

        return (
            <div className="flex-1 bg-slate-50 flex flex-col h-screen overflow-hidden">
                {/* Header */}
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
                    <div>
                        <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                            <Layers size={14} /> {t.project.label}
                        </div>
                        <div className="flex items-baseline gap-4">
                            <h1 className="text-xl font-bold text-slate-900">{p.name}</h1>
                            {/* Tab Switcher */}
                            <div className="flex bg-slate-100 rounded-lg p-1">
                                <button 
                                    onClick={() => setActiveProjectTab('docs')}
                                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${activeProjectTab === 'docs' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    {t.project.tabs.docs}
                                </button>
                                <button 
                                    onClick={() => setActiveProjectTab('items')}
                                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${activeProjectTab === 'items' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    {t.project.tabs.items}
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <div className="flex items-center bg-slate-100 rounded-lg px-2 py-1 mr-2 text-xs text-slate-500 border border-slate-200" title="Global Search">
                             <span className="mr-1"><Search size={12}/></span> ⌘ K
                        </div>
                        <button 
                            onClick={() => setCurrentView({ type: 'KNOWLEDGE_GRAPH', projectId: p.id })}
                            className="flex items-center gap-2 px-3 py-2 text-slate-600 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg text-sm font-medium transition-colors"
                        >
                            <Network size={16} /> {t.project.graphView}
                        </button>
                        
                        {activeProjectTab === 'docs' ? (
                            <button 
                                onClick={() => setDocModal({ isOpen: true })}
                                className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                            >
                                <Plus size={16} /> {t.project.newDoc}
                            </button>
                        ) : (
                             <button 
                                onClick={() => setItemModal({ isOpen: true, mode: 'create' })}
                                className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                            >
                                <Plus size={16} /> {t.project.newItem}
                            </button>
                        )}
                    </div>
                </header>

                <div className="flex-1 overflow-hidden flex">
                    {/* Left Sidebar: Structure / Filters */}
                    <aside className="w-64 border-r border-slate-200 bg-white flex flex-col overflow-hidden">
                         <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                                {activeProjectTab === 'docs' ? t.project.structure : t.project.itemTypes}
                            </span>
                            {activeProjectTab === 'docs' && (
                                <button 
                                    onClick={() => setFolderModal({ isOpen: true, mode: 'create' })}
                                    className="p-1 hover:bg-slate-100 rounded text-indigo-600 transition-colors" 
                                    title={t.project.folders.new}
                                >
                                    <FolderPlus size={16} />
                                </button>
                            )}
                         </div>
                         
                         <div className="flex-1 overflow-y-auto p-2">
                             {activeProjectTab === 'docs' ? (
                                <>
                                    {/* Root Node */}
                                    <div 
                                        className={`flex items-center gap-2 px-3 py-2 rounded-lg mb-1 cursor-pointer ${
                                            !currentFolderId ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-100 text-slate-700'
                                        }`}
                                        onClick={() => setCurrentView({ type: 'PROJECT_BROWSER', projectId: p.id })}
                                    >
                                        <div className="w-4"></div> {/* Spacer for indent */}
                                        <Layout size={16} className={!currentFolderId ? 'text-indigo-600' : 'text-slate-400'} />
                                        <span className="text-sm font-medium">{t.project.root}</span>
                                    </div>
                                    {/* Folder Tree */}
                                    {projectFolders.filter(f => !f.parentId).map(f => (
                                        <FolderTreeItem key={f.id} folder={f} />
                                    ))}
                                </>
                             ) : (
                                 <div className="space-y-1">
                                    <button
                                        onClick={() => setSelectedCategoryFilter(undefined)}
                                        className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${
                                            selectedCategoryFilter === undefined ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-100 text-slate-700'
                                        }`}
                                    >
                                        <LayoutGrid size={16} />
                                        {t.project.allTypes}
                                    </button>
                                     {itemCategories.map(cat => (
                                        <button 
                                            key={cat.id}
                                            onClick={() => setSelectedCategoryFilter(cat.name)}
                                            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${
                                                selectedCategoryFilter === cat.name ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-100 text-slate-700'
                                            }`}
                                        >
                                            <Hash size={14} className="text-slate-400"/>
                                            {cat.name}
                                        </button>
                                     ))}
                                 </div>
                             )}
                         </div>
                    </aside>

                    {/* Main Content */}
                    <div className="flex-1 overflow-auto p-8">
                        {/* Tab Content: Documents */}
                        {activeProjectTab === 'docs' && (
                            <>
                                <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
                                    {breadcrumb.map((item, idx) => (
                                        <React.Fragment key={item.name}>
                                            {idx > 0 && <ChevronRight size={14} className="text-slate-300" />}
                                            <button 
                                                onClick={() => setCurrentView({ type: 'PROJECT_BROWSER', projectId: p.id, folderId: item.id })}
                                                className={`hover:text-indigo-600 transition-colors flex items-center gap-1 ${idx === breadcrumb.length - 1 ? 'font-semibold text-slate-800' : ''}`}
                                            >
                                                {idx === 0 && <Layout size={14}/>}
                                                {idx > 0 && idx === breadcrumb.length - 1 && <FolderOpen size={14}/>}
                                                {item.name}
                                            </button>
                                        </React.Fragment>
                                    ))}
                                </div>

                                <div className="grid grid-cols-12 gap-8">
                                    <div className="col-span-12">
                                        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">{t.project.documents}</h3>
                                        
                                        {/* Subfolders */}
                                        {visibleFolders.length > 0 && (
                                            <div className="grid grid-cols-4 gap-4 mb-6">
                                                {visibleFolders.map(f => (
                                                    <div 
                                                        key={f.id}
                                                        onClick={() => setCurrentView({ type: 'PROJECT_BROWSER', projectId: p.id, folderId: f.id })}
                                                        className="bg-white p-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:shadow-sm cursor-pointer flex items-center gap-3 transition-all"
                                                    >
                                                        <Folder size={20} className="fill-indigo-50 text-indigo-400" />
                                                        <span className="text-sm font-medium text-slate-700 truncate">{f.name}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Documents */}
                                        <div className="space-y-3">
                                            {visibleDocs.map(d => (
                                                <div 
                                                    key={d.id} 
                                                    onClick={() => setCurrentView({ type: 'DOCUMENT_REFINERY', documentId: d.id, projectId: p.id })}
                                                    className="group bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer flex items-center justify-between"
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center text-slate-500 group-hover:text-indigo-600 group-hover:bg-indigo-50 transition-colors">
                                                            <FileText size={20} />
                                                        </div>
                                                        <div>
                                                            <h4 className="font-medium text-slate-800">{d.title}</h4>
                                                            <div className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                                                                <span>{t.project.edited} {d.lastModified}</span>
                                                                <span>•</span>
                                                                <span className={`${d.status === 'refined' ? 'text-emerald-600' : 'text-amber-600'}`}>
                                                                    {d.status === 'refined' ? t.project.refined : t.project.draft}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-4">
                                                        {d.extractedItemIds.length > 0 && (
                                                            <div className="flex items-center gap-1 text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">
                                                                <Database size={12} /> {d.extractedItemIds.length} {t.project.items}
                                                            </div>
                                                        )}
                                                        
                                                        <button 
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setMoveDocModal({ isOpen: true, document: d });
                                                            }}
                                                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                                                            title={i18n[lang].project.moveDoc.move}
                                                        >
                                                            <FolderInput size={18} />
                                                        </button>
                                                        
                                                        <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                                                    </div>
                                                </div>
                                            ))}
                                            {visibleDocs.length === 0 && visibleFolders.length === 0 && (
                                                <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300 text-slate-500">
                                                    {t.project.noDocs}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* Tab Content: Knowledge Items */}
                        {activeProjectTab === 'items' && (
                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {visibleItems.map(item => (
                                    <div 
                                        key={item.id} 
                                        onClick={() => setItemModal({ isOpen: true, mode: 'edit', item })}
                                        className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer flex flex-col h-48 group"
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2 py-1 rounded uppercase tracking-wide">
                                                {item.type}
                                            </span>
                                            <Edit2 size={14} className="text-slate-300 group-hover:text-indigo-500 opacity-0 group-hover:opacity-100 transition-all"/>
                                        </div>
                                        <h4 className="font-semibold text-slate-800 mb-2">{item.title}</h4>
                                        <p className="text-sm text-slate-500 flex-1 overflow-hidden line-clamp-3 leading-relaxed">
                                            {item.content}
                                        </p>
                                        <div className="flex gap-1 mt-3 flex-wrap h-6 overflow-hidden">
                                            {item.tags.slice(0, 3).map(tag => (
                                                <span key={tag} className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded flex items-center gap-1">
                                                    <TagIcon size={8} /> {tag}
                                                </span>
                                            ))}
                                            {item.tags.length > 3 && (
                                                <span className="text-[10px] text-slate-400 px-1">+{item.tags.length - 3}</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {visibleItems.length === 0 && (
                                    <div className="col-span-full text-center py-20 bg-white rounded-xl border border-dashed border-slate-300 text-slate-400">
                                        <Database size={32} className="mx-auto mb-2 opacity-50"/>
                                        {t.project.noItems}
                                    </div>
                                )}
                             </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900">
            {renderSidebar()}
            
            <main className="flex-1 flex flex-col h-full overflow-hidden">
                {currentView.type === 'WORKSPACE_DASHBOARD' && activeWorkspace && renderWorkspaceDashboard(activeWorkspace)}
                
                {currentView.type === 'PROJECT_LIST' && renderProjectList()}

                {currentView.type === 'PROJECT_BROWSER' && activeProject && renderProjectBrowser(activeProject)}
                
                {currentView.type === 'DOCUMENT_REFINERY' && activeProject && (
                    <DocumentRefinery 
                        project={activeProject}
                        document={documents.find(d => d.id === (currentView as any).documentId)!}
                        existingItems={items}
                        onSaveDocument={handleSaveDocument}
                        onSaveItems={handleSaveItems}
                        lang={lang}
                    />
                )}
                
                {currentView.type === 'DOMAIN_BROWSER' && renderDomainBrowser()}

                {currentView.type === 'KNOWLEDGE_GRAPH' && activeProject && (
                    <div className="flex flex-col h-full">
                         <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => setCurrentView({ type: 'PROJECT_BROWSER', projectId: activeProject.id })}
                                    className="p-2 hover:bg-slate-100 rounded-full text-slate-500"
                                >
                                    <Layers size={20} />
                                </button>
                                <h1 className="text-xl font-bold text-slate-900">Knowledge Graph: {activeProject.name}</h1>
                            </div>
                         </header>
                         <div className="flex-1 p-4 bg-slate-50 overflow-hidden">
                            <KnowledgeGraph 
                                items={items.filter(i => i.projectId === activeProject.id)}
                                documents={documents.filter(d => d.projectId === activeProject.id)}
                                onNodeClick={(id, type) => {
                                    if(type === 'doc') {
                                        setCurrentView({ type: 'DOCUMENT_REFINERY', documentId: id, projectId: activeProject.id});
                                    } else {
                                        const item = items.find(i => i.id === id);
                                        if (item) setItemModal({ isOpen: true, mode: 'edit', item });
                                    }
                                }}
                                lang={lang}
                            />
                         </div>
                    </div>
                )}

                {currentView.type === 'TAXONOMY_MANAGER' && (
                    <TaxonomyManager 
                        tags={tags}
                        categories={categories}
                        onUpdateTags={setTags}
                        onUpdateCategories={setCategories}
                        lang={lang}
                    />
                )}
            </main>

            {/* Global Modals */}
            <GlobalSearch 
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
                documents={documents}
                items={items}
                onSelect={handleSearchResultSelect}
                lang={lang}
            />

            <FolderModal 
                isOpen={folderModal.isOpen}
                mode={folderModal.mode}
                folder={folderModal.folder}
                allFolders={folders}
                projectId={activeProject?.id || ''}
                currentFolderId={currentView.type === 'PROJECT_BROWSER' ? currentView.folderId : undefined}
                onClose={() => setFolderModal({ ...folderModal, isOpen: false })}
                onSave={folderModal.mode === 'create' ? handleCreateFolder : handleUpdateFolder}
                onDelete={handleDeleteFolder}
                lang={lang}
            />

            <MoveDocumentModal 
                isOpen={moveDocModal.isOpen}
                document={moveDocModal.document}
                allFolders={folders}
                projectId={activeProject?.id || ''}
                onClose={() => setMoveDocModal({ ...moveDocModal, isOpen: false })}
                onMove={handleMoveDocument}
                lang={lang}
            />

            <DocModal 
                isOpen={docModal.isOpen}
                onClose={() => setDocModal({ isOpen: false })}
                onSave={handleCreateDocument}
                lang={lang}
            />

            <ItemModal 
                isOpen={itemModal.isOpen}
                mode={itemModal.mode}
                item={itemModal.item}
                categories={categories}
                domains={domains}
                onClose={() => setItemModal({ ...itemModal, isOpen: false })}
                onSave={itemModal.mode === 'create' ? handleCreateItem : handleUpdateItem}
                onDelete={handleDeleteItem}
                lang={lang}
            />

            <ProjectModal 
                isOpen={projectModal.isOpen}
                onClose={() => setProjectModal({ isOpen: false })}
                onSave={handleCreateProject}
                lang={lang}
            />
        </div>
    );
};

export default App;