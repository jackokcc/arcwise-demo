import React, { useState } from 'react';
import { Tag, Category, Language } from '../types';
import { i18n } from '../translations';
import { Tag as TagIcon, Hash, Plus, Edit2, Trash2, Folder, ChevronRight, ChevronDown, Layers } from 'lucide-react';

interface TaxonomyManagerProps {
    tags: Tag[];
    categories: Category[];
    onUpdateTags: (tags: Tag[]) => void;
    onUpdateCategories: (categories: Category[]) => void;
    lang: Language;
}

const COLORS = [
    { name: 'Red', val: 'bg-red-100 text-red-700' },
    { name: 'Blue', val: 'bg-blue-100 text-blue-700' },
    { name: 'Green', val: 'bg-green-100 text-green-700' },
    { name: 'Amber', val: 'bg-amber-100 text-amber-700' },
    { name: 'Purple', val: 'bg-purple-100 text-purple-700' },
    { name: 'Pink', val: 'bg-pink-100 text-pink-700' },
    { name: 'Slate', val: 'bg-slate-100 text-slate-700' },
    { name: 'Indigo', val: 'bg-indigo-100 text-indigo-700' },
];

const TaxonomyManager: React.FC<TaxonomyManagerProps> = ({ tags, categories, onUpdateTags, onUpdateCategories, lang }) => {
    const [activeTab, setActiveTab] = useState<'tags' | 'categories'>('tags');
    const t = i18n[lang].taxonomy;
    const tActions = i18n[lang].project.folders; // Use project folder actions for generic create/update/cancel labels

    // --- Tag State ---
    const [tagModal, setTagModal] = useState<{ isOpen: boolean, tag?: Tag }>({ isOpen: false });
    const [tagName, setTagName] = useState('');
    const [tagGroup, setTagGroup] = useState('');
    const [tagColor, setTagColor] = useState(COLORS[6].val);

    // --- Category State ---
    const [categoryType, setCategoryType] = useState<'item' | 'doc_type'>('item');
    const [catModal, setCatModal] = useState<{ isOpen: boolean, category?: Category }>({ isOpen: false });
    const [catName, setCatName] = useState('');
    const [catParent, setCatParent] = useState<string | undefined>(undefined);

    const openTagModal = (tag?: Tag) => {
        setTagName(tag?.name || '');
        setTagColor(tag?.color || COLORS[6].val);
        setTagGroup(tag?.group || '');
        setTagModal({ isOpen: true, tag });
    };

    const handleSaveTag = () => {
        if (!tagName.trim()) return;
        if (tagModal.tag) {
            // Edit
            const updated = tags.map(t => t.id === tagModal.tag!.id ? { ...t, name: tagName, color: tagColor, group: tagGroup || undefined } : t);
            onUpdateTags(updated);
        } else {
            // Create
            const newTag: Tag = { id: `t-${Date.now()}`, name: tagName, color: tagColor, group: tagGroup || undefined };
            onUpdateTags([...tags, newTag]);
        }
        setTagModal({ isOpen: false });
    };

    const handleDeleteTag = (id: string) => {
        if (window.confirm(t.tags.deleteConfirm)) {
            onUpdateTags(tags.filter(t => t.id !== id));
            setTagModal({ isOpen: false });
        }
    };

    const openCatModal = (category?: Category) => {
        setCatName(category?.name || '');
        setCatParent(category?.parentId);
        setCatModal({ isOpen: true, category });
    };

    const handleSaveCategory = () => {
        if (!catName.trim()) return;
        if (catModal.category) {
            // Edit
            const updated = categories.map(c => c.id === catModal.category!.id ? { ...c, name: catName, parentId: catParent } : c);
            onUpdateCategories(updated);
        } else {
            // Create
            const newCat: Category = { 
                id: `c-${Date.now()}`, 
                name: catName, 
                parentId: catParent,
                targetEntityType: categoryType 
            };
            onUpdateCategories([...categories, newCat]);
        }
        setCatModal({ isOpen: false });
    };

    const handleDeleteCategory = (id: string) => {
        if (window.confirm(t.categories.deleteConfirm)) {
            // Logic to move children to root? Or delete children? For now, move to root.
            const updated = categories
                .filter(c => c.id !== id)
                .map(c => c.parentId === id ? { ...c, parentId: undefined } : c);
            onUpdateCategories(updated);
            setCatModal({ isOpen: false });
        }
    };

    // Recursive Category Tree
    const CategoryTreeItem: React.FC<{ category: Category, allCats: Category[], level?: number }> = ({ category, allCats, level = 0 }) => {
        const children = allCats.filter(c => c.parentId === category.id);
        const [isExpanded, setIsExpanded] = useState(true);

        return (
            <div className="select-none">
                 <div 
                    className="flex items-center justify-between group rounded-lg pr-4 py-2 hover:bg-slate-50 border-b border-slate-50"
                    style={{ paddingLeft: `${level * 20 + 12}px` }}
                >
                    <div className="flex items-center gap-2">
                         <div 
                            onClick={() => setIsExpanded(!isExpanded)}
                            className={`p-1 rounded hover:bg-slate-200 cursor-pointer ${children.length > 0 ? 'visible' : 'invisible'}`}
                        >
                            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </div>
                        <Folder size={18} className="text-indigo-400 fill-indigo-50" />
                        <span className="text-sm text-slate-700 font-medium">{category.name}</span>
                    </div>
                    <button 
                        onClick={() => openCatModal(category)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-indigo-600 transition-opacity"
                    >
                        <Edit2 size={14} />
                    </button>
                </div>
                {isExpanded && children.map(child => (
                    <CategoryTreeItem key={child.id} category={child} allCats={allCats} level={level + 1} />
                ))}
            </div>
        );
    };

    const filteredCategories = categories.filter(c => c.targetEntityType === categoryType);

    // Group Tags logic
    const groupedTags = tags.reduce((acc: Record<string, Tag[]>, tag) => {
        const group = tag.group || t.tags.ungrouped;
        if (!acc[group]) acc[group] = [];
        acc[group].push(tag);
        return acc;
    }, {} as Record<string, Tag[]>);

    // Get unique existing groups for datalist
    const existingGroups = Array.from(new Set(tags.map(t => t.group).filter(Boolean))) as string[];

    return (
        <div className="flex-1 bg-slate-50 flex flex-col h-full overflow-hidden">
            <header className="bg-white border-b border-slate-200 px-8 py-6">
                <h1 className="text-2xl font-bold text-slate-900 mb-2">{t.title}</h1>
                <p className="text-slate-500">{t.subtitle}</p>
                
                <div className="flex gap-6 mt-6">
                    <button 
                        onClick={() => setActiveTab('tags')}
                        className={`pb-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'tags' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        <Hash size={16} /> {t.tabs.tags}
                    </button>
                    <button 
                        onClick={() => setActiveTab('categories')}
                        className={`pb-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'categories' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        <TagIcon size={16} /> {t.tabs.categories}
                    </button>
                </div>
            </header>

            <div className="flex-1 overflow-y-auto p-8">
                {/* TAGS TAB */}
                {activeTab === 'tags' && (
                    <div>
                        <div className="flex justify-end mb-6">
                            <button 
                                onClick={() => openTagModal()}
                                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm"
                            >
                                <Plus size={16} /> {t.tags.create}
                            </button>
                        </div>
                        
                        <div className="space-y-8">
                            {Object.entries(groupedTags).sort((a,b) => a[0] === t.tags.ungrouped ? 1 : b[0] === t.tags.ungrouped ? -1 : a[0].localeCompare(b[0])).map(([groupName, groupTags]: [string, Tag[]]) => (
                                <div key={groupName}>
                                    <div className="flex items-center gap-2 mb-3 text-slate-500">
                                        <Layers size={14} />
                                        <h3 className="text-xs font-bold uppercase tracking-wider">{groupName}</h3>
                                        <span className="text-xs bg-slate-200 px-1.5 rounded-full text-slate-600">{groupTags.length}</span>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                        {groupTags.map(tag => (
                                            <button 
                                                key={tag.id}
                                                onClick={() => openTagModal(tag)}
                                                className={`p-4 rounded-xl border border-slate-200 hover:shadow-md hover:border-indigo-300 transition-all text-left group bg-white`}
                                            >
                                                <div className={`inline-block px-2 py-0.5 rounded text-xs font-bold mb-2 ${tag.color}`}>
                                                    <Hash size={10} className="inline mr-1" />
                                                    Tag
                                                </div>
                                                <div className="font-semibold text-slate-800">{tag.name}</div>
                                                <div className="text-[10px] text-slate-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    Click to edit
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* CATEGORIES TAB */}
                {activeTab === 'categories' && (
                    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col min-h-[500px]">
                        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50 rounded-t-xl">
                            <div className="flex bg-slate-200 p-1 rounded-lg">
                                <button 
                                    onClick={() => setCategoryType('item')}
                                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${categoryType === 'item' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    {t.categories.itemTypes}
                                </button>
                                <button 
                                    onClick={() => setCategoryType('doc_type')}
                                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${categoryType === 'doc_type' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    {t.categories.docTypes}
                                </button>
                            </div>
                            <button 
                                onClick={() => openCatModal()}
                                className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-50"
                            >
                                <Plus size={14} /> {t.categories.create}
                            </button>
                        </div>
                        <div className="flex-1 p-2 overflow-y-auto">
                            {filteredCategories.filter(c => !c.parentId).map(c => (
                                <CategoryTreeItem key={c.id} category={c} allCats={filteredCategories} />
                            ))}
                            {filteredCategories.length === 0 && (
                                <div className="text-center py-12 text-slate-400 text-sm">No categories defined.</div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* TAG MODAL */}
            {tagModal.isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-96 p-6">
                        <h3 className="text-lg font-semibold mb-4 text-slate-800">{tagModal.tag ? t.tags.edit : t.tags.create}</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.tags.name}</label>
                                <input value={tagName} onChange={e => setTagName(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-indigo-500" autoFocus />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.tags.group}</label>
                                <input 
                                    value={tagGroup} 
                                    onChange={e => setTagGroup(e.target.value)} 
                                    list="tag-groups"
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-indigo-500" 
                                    placeholder={t.tags.newGroupPlaceholder}
                                />
                                <datalist id="tag-groups">
                                    {existingGroups.map(g => <option key={g} value={g} />)}
                                </datalist>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.tags.color}</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {COLORS.map((c, i) => (
                                        <button 
                                            key={i} 
                                            onClick={() => setTagColor(c.val)}
                                            className={`h-8 rounded-md border-2 ${c.val} ${tagColor === c.val ? 'border-slate-600' : 'border-transparent'}`}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-between mt-6">
                             {tagModal.tag ? (
                                <button onClick={() => handleDeleteTag(tagModal.tag!.id)} className="text-red-500 hover:bg-red-50 p-2 rounded"><Trash2 size={18} /></button>
                            ) : <div></div>}
                            <div className="flex gap-2">
                                <button onClick={() => setTagModal({isOpen: false})} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm">{tActions.cancel}</button>
                                <button onClick={handleSaveTag} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm">{tagModal.tag ? tActions.update : tActions.create}</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* CATEGORY MODAL */}
            {catModal.isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-96 p-6">
                        <h3 className="text-lg font-semibold mb-4 text-slate-800">{catModal.category ? t.categories.edit : t.categories.create}</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.categories.name}</label>
                                <input value={catName} onChange={e => setCatName(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-indigo-500" autoFocus />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">{t.categories.parent}</label>
                                <select 
                                    value={catParent || ''} 
                                    onChange={e => setCatParent(e.target.value || undefined)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-indigo-500 bg-white"
                                >
                                    <option value="">{tActions.noParent}</option>
                                    {filteredCategories.filter(c => c.id !== catModal.category?.id).map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                         <div className="flex justify-between mt-6">
                             {catModal.category ? (
                                <button onClick={() => handleDeleteCategory(catModal.category!.id)} className="text-red-500 hover:bg-red-50 p-2 rounded"><Trash2 size={18} /></button>
                            ) : <div></div>}
                            <div className="flex gap-2">
                                <button onClick={() => setCatModal({isOpen: false})} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm">{tActions.cancel}</button>
                                <button onClick={handleSaveCategory} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm">{catModal.category ? tActions.update : tActions.create}</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TaxonomyManager;