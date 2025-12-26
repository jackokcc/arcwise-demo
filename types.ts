
// Core Concepts based on Arcwise Model v0.1

export enum EntityType {
    ITEM = 'item',
    DOCUMENT = 'document',
    PROJECT = 'project',
    WORKSPACE = 'workspace'
}

export type Language = 'en' | 'zh';

// 3.5 Knowledge Domain (Cross-Project Context)
export interface KnowledgeDomain {
    id: string;
    name: string;
    description: string;
}

// 2.1 Knowledge Item
export interface KnowledgeItem {
    id: string;
    title: string;
    content: string; // Summary or core insight
    type: string; // From Category system
    projectId: string;
    domainId?: string; // Link to Knowledge Domain
    tags: string[]; // From Tag system
    relations: string[]; // IDs of related items
    createdAt: string;
}

// 2.2 Document
export interface Document {
    id: string;
    title: string;
    content: string; // Markdown/HTML content
    projectId: string;
    folderId?: string; // Project Folder
    status: 'draft' | 'refined' | 'archived';
    extractedItemIds: string[]; // Links to items refined from this doc
    lastModified: string;
}

// 2.3 Project
export interface Project {
    id: string;
    name: string;
    description: string;
    tenantId: string;
    ownerId: string;
}

// 2.4 Workspace
export interface Workspace {
    id: string;
    name: string;
    tenantId: string;
    // References to items/docs from various projects
    referencedDocumentIds: string[];
    referencedItemIds: string[];
}

// 3.1 Project Folder
export interface ProjectFolder {
    id: string;
    name: string;
    projectId: string;
    parentId?: string;
}

// 3.2 Category (Global Taxonomy)
export interface Category {
    id: string;
    name: string;
    parentId?: string;
    targetEntityType: 'item' | 'doc_type'; // What is this categorizing?
}

// 3.3 Tag (Global Taxonomy)
export interface Tag {
    id: string;
    name: string;
    color: string; // hex code or tailwind class
    group?: string; // Optional grouping for tags
}

// 3.4 Source (Simplified for UI)
export interface DataSource {
    id: string;
    name: string;
    type: 'file' | 'web' | 'repo';
    status: 'active' | 'syncing' | 'error';
    lastSynced: string;
}

export type ViewState = 
    | { type: 'WORKSPACE_DASHBOARD'; workspaceId: string }
    | { type: 'PROJECT_LIST' }
    | { type: 'PROJECT_BROWSER'; projectId: string; folderId?: string }
    | { type: 'DOCUMENT_REFINERY'; documentId: string; projectId: string }
    | { type: 'KNOWLEDGE_GRAPH'; projectId: string }
    | { type: 'TAXONOMY_MANAGER' }
    | { type: 'DOMAIN_BROWSER'; domainId?: string };