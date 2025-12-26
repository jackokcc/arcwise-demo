
import { Project, Workspace, Document, KnowledgeItem, ProjectFolder, DataSource, Tag, Category, KnowledgeDomain } from './types';

export const MOCK_PROJECTS: Project[] = [
    { id: 'p1', name: 'Alpha Protocol', description: 'Next-gen defi protocol specifications', tenantId: 't1', ownerId: 'u1' },
    { id: 'p2', name: 'Project Titan', description: 'Internal infrastructure overhaul', tenantId: 't1', ownerId: 'u1' },
];

export const MOCK_WORKSPACES: Workspace[] = [
    { id: 'w1', name: 'My Research', tenantId: 't1', referencedDocumentIds: ['d1'], referencedItemIds: ['i1', 'i2'] },
    { id: 'w2', name: 'Engineering Team', tenantId: 't1', referencedDocumentIds: ['d2'], referencedItemIds: ['i3'] },
];

export const MOCK_FOLDERS: ProjectFolder[] = [
    { id: 'f1', name: 'Specifications', projectId: 'p1' },
    { id: 'f2', name: 'Meeting Notes', projectId: 'p1' },
    { id: 'f3', name: 'Architecture', projectId: 'p2' },
];

export const MOCK_DOCUMENTS: Document[] = [
    { 
        id: 'd1', 
        title: 'Q1 Strategy Brainstorm', 
        projectId: 'p1', 
        folderId: 'f2',
        content: `Meeting Date: Jan 15, 2024\n\nWe need to focus on scalability this quarter. The current implementation of the order matching engine is lagging when concurrent users exceed 10,000. \n\nIdea: Implement a sharding mechanism based on asset class. \n\nAlso, the UI team suggests moving to a micro-frontend architecture to allow faster independent deployments.`,
        status: 'draft',
        extractedItemIds: [],
        lastModified: '2024-01-15'
    },
    { 
        id: 'd2', 
        title: 'Titan Architecture Overview', 
        projectId: 'p2', 
        folderId: 'f3',
        content: '# Architecture\n\nTitan relies on a Kubernetes-based container orchestration layer...',
        status: 'refined',
        extractedItemIds: ['i3'],
        lastModified: '2024-01-20'
    }
];

export const MOCK_DOMAINS: KnowledgeDomain[] = [
    { id: 'kd1', name: 'Financial Tech', description: 'Core business logic and trading mechanics' },
    { id: 'kd2', name: 'Cloud Infrastructure', description: 'Server, network, and deployment architecture' },
    { id: 'kd3', name: 'Software Engineering', description: 'Coding standards and patterns' },
];

export const MOCK_ITEMS: KnowledgeItem[] = [
    { id: 'i1', title: 'Order Engine Latency', content: 'Latency spikes observed at 10k+ concurrent users.', type: 'Problem', projectId: 'p1', domainId: 'kd1', tags: ['performance', 'backend'], relations: ['i2'], createdAt: '2024-01-16' },
    { id: 'i2', title: 'Asset Class Sharding', content: 'Proposed solution to shard matching engine by asset type.', type: 'Solution', projectId: 'p1', domainId: 'kd1', tags: ['architecture', 'backend'], relations: ['i1'], createdAt: '2024-01-16' },
    { id: 'i3', title: 'K8s Orchestration', content: 'Titan uses Kubernetes for container management.', type: 'Standard', projectId: 'p2', domainId: 'kd2', tags: ['infra', 'devops'], relations: [], createdAt: '2024-01-21' },
];

export const MOCK_SOURCES: DataSource[] = [
    { id: 's1', name: 'Confluence Import', type: 'web', status: 'active', lastSynced: '2h ago' },
    { id: 's2', name: 'GitHub Repo', type: 'repo', status: 'syncing', lastSynced: '5m ago' },
];

export const MOCK_TAGS: Tag[] = [
    { id: 't1', name: 'performance', color: 'bg-red-100 text-red-700', group: 'Technical' },
    { id: 't2', name: 'backend', color: 'bg-blue-100 text-blue-700', group: 'Technical' },
    { id: 't3', name: 'frontend', color: 'bg-pink-100 text-pink-700', group: 'Technical' },
    { id: 't4', name: 'architecture', color: 'bg-purple-100 text-purple-700', group: 'Context' },
    { id: 't5', name: 'infra', color: 'bg-slate-100 text-slate-700', group: 'Technical' },
    { id: 't6', name: 'devops', color: 'bg-green-100 text-green-700', group: 'Technical' },
    { id: 't7', name: 'priority-high', color: 'bg-amber-100 text-amber-700', group: 'Management' },
    { id: 't8', name: 'priority-low', color: 'bg-slate-100 text-slate-500', group: 'Management' },
];

export const MOCK_CATEGORIES: Category[] = [
    // Item Types
    { id: 'c1', name: 'Problem', targetEntityType: 'item' },
    { id: 'c2', name: 'Solution', targetEntityType: 'item' },
    { id: 'c3', name: 'Decision', targetEntityType: 'item' },
    { id: 'c4', name: 'Standard', targetEntityType: 'item' },
    { id: 'c5', name: 'Technical', parentId: 'c2', targetEntityType: 'item' },
    
    // Doc Types
    { id: 'd1', name: 'Meeting Notes', targetEntityType: 'doc_type' },
    { id: 'd2', name: 'Specification', targetEntityType: 'doc_type' },
];
