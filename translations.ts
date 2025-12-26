
import { Language } from './types';

export const i18n = {
  en: {
    sidebar: {
      brand: "Arcwise",
      workspaces: "Workspaces",
      projects: "Projects",
      taxonomy: "Taxonomy",
      domains: "Knowledge Domains",
      admin: "Admin User",
      tenant: "Tenant: Acme Corp",
      noProjects: "No projects yet. Click to create.",
      createProject: "Create Project",
      filterProjects: "Filter projects...",
      viewAll: "View All Projects"
    },
    workspace: {
      subtitle: "Your personalized view of knowledge across the tenant.",
      stats: {
        referencedDocs: "Referenced Docs",
        knowledgeItems: "Knowledge Items",
        domains: "Domains"
      },
      referencedHeader: "Referenced Knowledge Items"
    },
    project: {
      label: "Project",
      graphView: "Graph View",
      newDoc: "New Document",
      newItem: "New Item",
      dataSources: "Data Sources",
      addSource: "Add Source",
      structure: "Structure",
      itemTypes: "Item Types",
      documents: "Documents",
      noDocs: "No documents found in this folder.",
      noItems: "No knowledge items found.",
      edited: "Edited",
      items: "items",
      draft: "Draft",
      refined: "Refined",
      root: "Project Root",
      allTypes: "All Types",
      tabs: {
        docs: "Documents",
        items: "Knowledge Items"
      },
      folders: {
        new: "New Folder",
        edit: "Edit Folder",
        name: "Folder Name",
        parent: "Parent Folder",
        create: "Create",
        update: "Update",
        move: "Move",
        delete: "Delete",
        cancel: "Cancel",
        noParent: "No Parent (Root)",
        deleteConfirm: "Are you sure? Contents will move to root.",
        actions: "Actions"
      },
      newDocModal: {
        title: "New Document",
        docTitle: "Document Title",
        initialContent: "Initial Content (Optional)",
        create: "Create Document",
        cancel: "Cancel"
      },
      newProjectModal: {
        title: "Create New Project",
        name: "Project Name",
        desc: "Description",
        create: "Create Project"
      },
      itemModal: {
        newTitle: "New Knowledge Item",
        editTitle: "Edit Knowledge Item",
        title: "Title",
        type: "Type",
        domain: "Knowledge Domain",
        summary: "Summary",
        tags: "Tags (comma separated)",
        deleteConfirm: "Delete this item?"
      },
      moveDoc: {
        title: "Move Document",
        destination: "Destination Folder",
        move: "Move Document"
      }
    },
    domain: {
        title: "Knowledge Domains",
        subtitle: "Explore knowledge assets organized by business domain across all projects.",
        select: "Select a Domain",
        allDomains: "All Domains",
        noDomain: "Uncategorized",
        projectPrefix: "Project"
    },
    refinery: {
      saveDraft: "Save Draft",
      refine: "Refine with AI",
      refining: "Refining...",
      knowledgeAssets: "Knowledge Assets",
      manageAssets: "Manage items extracted from this document.",
      suggestions: "Suggestions",
      refinedItems: "Refined Items",
      noItems: "No knowledge items extracted yet.",
      approve: "Approve & Create Item"
    },
    graph: {
      document: "Document",
      item: "Knowledge Item",
      controls: "Graph Controls",
      showDocuments: "Show Documents",
      filterTypes: "Filter Item Types",
      reset: "Reset View"
    },
    taxonomy: {
        title: "Taxonomy Management",
        subtitle: "Manage global tags and categories for the tenant.",
        tabs: {
            tags: "Tags",
            categories: "Categories"
        },
        tags: {
            create: "Create Tag",
            name: "Tag Name",
            group: "Tag Group",
            color: "Color",
            edit: "Edit Tag",
            deleteConfirm: "Delete this tag?",
            ungrouped: "Ungrouped",
            newGroupPlaceholder: "e.g. Technical, Status..."
        },
        categories: {
            create: "Create Category",
            name: "Category Name",
            parent: "Parent Category",
            edit: "Edit Category",
            itemTypes: "Item Types",
            docTypes: "Document Types",
            deleteConfirm: "Delete this category?"
        }
    },
    globalSearch: {
        placeholder: "Search documents, items, tags... (Cmd+K)",
        documents: "Documents",
        items: "Knowledge Items",
        noResults: "No results found matching your query.",
        open: "Open"
    }
  },
  zh: {
    sidebar: {
      brand: "Arcwise",
      workspaces: "工作空间",
      projects: "项目",
      taxonomy: "分类管理",
      domains: "知识领域",
      admin: "管理员",
      tenant: "租户: Acme Corp",
      noProjects: "暂无项目，点击创建。",
      createProject: "创建项目",
      filterProjects: "筛选项目...",
      viewAll: "查看所有项目"
    },
    workspace: {
      subtitle: "您的跨租户知识资产个性化视图。",
      stats: {
        referencedDocs: "引用文档",
        knowledgeItems: "知识条目",
        domains: "知识领域"
      },
      referencedHeader: "引用的知识条目"
    },
    project: {
      label: "项目",
      graphView: "图谱视图",
      newDoc: "新建文档",
      newItem: "新建条目",
      dataSources: "数据源",
      addSource: "添加数据源",
      structure: "目录结构",
      itemTypes: "条目类型",
      documents: "文档列表",
      noDocs: "此文件夹下暂无文档。",
      noItems: "暂无知识条目。",
      edited: "编辑于",
      items: "条目",
      draft: "草稿",
      refined: "已精炼",
      root: "项目根目录",
      allTypes: "所有类型",
      tabs: {
        docs: "文档",
        items: "知识条目"
      },
      folders: {
        new: "新建文件夹",
        edit: "编辑文件夹",
        name: "文件夹名称",
        parent: "父文件夹",
        create: "创建",
        update: "更新",
        move: "移动",
        delete: "删除",
        cancel: "取消",
        noParent: "无父级 (根目录)",
        deleteConfirm: "确定删除吗？内容将移动到根目录。",
        actions: "操作"
      },
      newDocModal: {
        title: "新建文档",
        docTitle: "文档标题",
        initialContent: "初始内容 (可选)",
        create: "创建文档",
        cancel: "取消"
      },
      newProjectModal: {
        title: "创建新项目",
        name: "项目名称",
        desc: "描述",
        create: "创建项目"
      },
      itemModal: {
        newTitle: "新建知识条目",
        editTitle: "编辑知识条目",
        title: "标题",
        type: "类型",
        domain: "知识领域",
        summary: "摘要内容",
        tags: "标签 (逗号分隔)",
        deleteConfirm: "确定删除此条目？"
      },
      moveDoc: {
        title: "移动文档",
        destination: "目标文件夹",
        move: "移动文档"
      }
    },
    domain: {
        title: "知识领域",
        subtitle: "按业务领域浏览跨项目的知识资产。",
        select: "选择领域",
        allDomains: "所有领域",
        noDomain: "未分类",
        projectPrefix: "项目"
    },
    refinery: {
      saveDraft: "保存草稿",
      refine: "AI 精炼",
      refining: "精炼中...",
      knowledgeAssets: "知识资产",
      manageAssets: "管理从本文档提取的知识条目。",
      suggestions: "智能建议",
      refinedItems: "已精炼条目",
      noItems: "暂无提取的知识条目。",
      approve: "批准并创建条目"
    },
    graph: {
      document: "文档",
      item: "知识条目",
      controls: "图谱控制",
      showDocuments: "显示文档节点",
      filterTypes: "过滤条目类型",
      reset: "重置视图"
    },
    taxonomy: {
        title: "分类体系管理",
        subtitle: "管理租户级别的全局标签和分类。",
        tabs: {
            tags: "标签管理",
            categories: "分类树管理"
        },
        tags: {
            create: "新建标签",
            name: "标签名称",
            group: "标签分组",
            color: "颜色",
            edit: "编辑标签",
            deleteConfirm: "确定删除此标签？",
            ungrouped: "未分组",
            newGroupPlaceholder: "例如：技术, 状态, 部门..."
        },
        categories: {
            create: "新建分类",
            name: "分类名称",
            parent: "父分类",
            edit: "编辑分类",
            itemTypes: "知识条目类型",
            docTypes: "文档类型",
            deleteConfirm: "确定删除此分类？"
        }
    },
    globalSearch: {
        placeholder: "搜索文档、条目、标签... (Cmd+K)",
        documents: "文档",
        items: "知识条目",
        noResults: "未找到相关结果。",
        open: "打开"
    }
  }
};