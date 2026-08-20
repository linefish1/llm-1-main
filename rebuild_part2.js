const fs = require('fs');
const path = 'D:/202608pro/llm-1-main/src/components/CraftDocLayoutView.tsx';
const part = `
const CraftDocLayoutView: React.FC<{
  currentLang: Language;
  setCurrentLang: (lang: Language) => void;
  wikiPages: WikiPage[];
  onUpdateWikiPage: (page: WikiPage) => void;
  rawDocuments: RawDocument[];
  layoutMode: LayoutMode;
  setLayoutMode: (mode: LayoutMode) => void;
  activeDocId?: string;
  onDocSelect: (id: string) => void;
  isDarkMode: boolean;
  setIsDarkMode: (v: boolean) => void;
}> = ({
  currentLang, setCurrentLang, wikiPages, onUpdateWikiPage,
  rawDocuments, layoutMode, setLayoutMode, activeDocId, onDocSelect, isDarkMode, setIsDarkMode
}) => {
  const t = translations[currentLang];
  const [mainView, setMainView] = useState<'home' | 'new_knowledge' | 'ai_agent' | 'search' | 'templates' | 'drafts' | 'collections' | 'archive' | 'trash' | 'settings' | 'read'>('new_knowledge');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [currentDocId, setCurrentDocId] = useState<string | undefined>(undefined);
  const [editingContent, setEditingContent] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Data states
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showSearch, setShowSearch] = useState<boolean>(false);
  const [showTemplates, setShowTemplates] = useState<boolean>(false);
  const [showDrafts, setShowDrafts] = useState<boolean>(false);
  const [showArchive, setShowArchive] = useState<boolean>(false);
  const [showTrash, setShowTrash] = useState<boolean>(false);

  // Table of contents & UI states
  const [activeTocSection, setActiveTocSection] = useState<string>('sec-0');
  const [isTocVisible, setIsTocVisible] = useState<boolean>(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [showMultiplayerCursors, setShowMultiplayerCursors] = useState<boolean>(true);
  const [copiedStatus, setCopiedStatus] = useState<string | null>(null);

  // LLM settings state
  const [llmBaseUrl, setLlmBaseUrl] = useState<string>('https://api.openai.com/v1');
  const [llmApiKey, setLlmApiKey] = useState<string>('');
  const [llmDefaultModel, setLlmDefaultModel] = useState<string>('gpt-4o');
  const [llmSystemPrompt, setLlmSystemPrompt] = useState<string>(
    '你是一位专业的企业知识库智能体助手，擅长检索、编译和分析知识文档。请用准确、简洁的语言回答用户问题，并标注引用的知识来源。'
  );
  const [llmTemperature, setLlmTemperature] = useState<number>(0.7);
  const [llmMaxTokens, setLlmMaxTokens] = useState<number>(2048);
  const [llmTopP, setLlmTopP] = useState<number>(0.9);
  const [llmStopSequences, setLlmStopSequences] = useState<string>('');
  const [llmEnvVars, setLlmEnvVars] = useState<Array<{ name: string; value: string }>>([]);
  const [llmTestResult, setLlmTestResult] = useState<'ok' | 'err' | null>(null);
  const [llmKeyVisible, setLlmKeyVisible] = useState<boolean>(false);
  const [llmModels, setLlmModels] = useState<Array<{ id: string; name: string; apiUrl: string; apiKey: string; isDefault: boolean }>>([
    { id: '1', name: 'gpt-4o', apiUrl: 'https://api.openai.com/v1', apiKey: '', isDefault: true }
  ]);
  const [showAddModel, setShowAddModel] = useState(false);
  const [newModelName, setNewModelName] = useState('');
  const [newModelApiUrl, setNewModelApiUrl] = useState('');
  const [newModelApiKey, setNewModelApiKey] = useState('');

  // Modal Dialogs
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [settingsTab, setSettingsTab] = useState<
    'language' | 'appearance' | 'collaboration' | 'obsidian' | 'about' | 'llm'
  >('language');
  const [inviteOpen, setInviteOpen] = useState<boolean>(false);
  const [newCollectionOpen, setNewCollectionOpen] = useState<boolean>(false);
  const [orgDropdownOpen, setOrgDropdownOpen] = useState<boolean>(false);
  const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Sidebar dynamic collections & custom collections
  const [customCollections, setCustomCollections] = useState<CustomCollection[]>([
    {
      id: 'coll-custom-1',
      name: '战略创新与出海',
      iconName: 'Zap',
      colorClass: 'text-amber-500',
      docIds: [wikiPages[0]?.id].filter(Boolean)
    }
  ]);
  const [newCollName, setNewCollName] = useState('');
  const [newCollColor, setNewCollColor] = useState('text-indigo-500');

  // Data states
  const [templates] = useState<DocTemplate[]>(INITIAL_TEMPLATES);
  const [drafts, setDrafts] = useState<DraftDoc[]>(INITIAL_DRAFTS);
  const [archivedDocs, setArchivedDocs] = useState<ArchivedDoc[]>(INITIAL_ARCHIVED_DOCS);
  const [trashDocs, setTrashDocs] = useState<TrashDoc[]>(INITIAL_TRASH_DOCS);
  const [collectionDocsState, setCollectionDocsState] = useState(COLLECTION_DOCS);

  const handleMoveDoc = (docId: string, targetCollectionId: string) => {
    setCollectionDocsState(prevCols => {
      let foundDoc: any = null;
      const cleanedCols = prevCols.map(col => {
        const keptDocs = col.exampleDocs.filter(d => {
          if (d.id === docId) {
            foundDoc = d;
            return false;
          }
          return true;
        });
        return { ...col, exampleDocs: keptDocs };
      });
      if (!foundDoc) return prevCols;
      const newPath = \`wiki/\${targetCollectionId}/\${foundDoc.fileName}\`;
      const updatedDoc = {
        ...foundDoc,
        path: newPath,
        frontmatter: { ...foundDoc.frontmatter, updated_at: new Date().toISOString().slice(0, 10) }
      };
      onUpdateWikiPage(updatedDoc);
      return cleanedCols.map(col => {
        if (col.id === targetCollectionId) {
          return { ...col, exampleDocs: [...col.exampleDocs, updatedDoc] };
        }
        return col;
      });
    });
  };

  // Draft editing state
  const [editingDraft, setEditingDraft] = useState<DraftDoc | null>(null);
  const [editDraftTitle, setEditDraftTitle] = useState('');
  const [editDraftCategory, setEditDraftCategory] = useState('');
  const [editDraftContent, setEditDraftContent] = useState('');

  const handleStartEditDraft = (draft: DraftDoc) => {
    setEditingDraft(draft);
    setEditDraftTitle(draft.title);
    setEditDraftCategory(draft.category);
    setEditDraftContent(draft.content);
  };

  const handleSaveDraftEdit = () => {
    if (!editingDraft) return;
    setDrafts(prev => prev.map(d => d.id === editingDraft.id ? {
      ...d, title: editDraftTitle, category: editDraftCategory,
      content: editDraftContent, updatedAt: '刚刚'
    } : d));
    setEditingDraft(null);
  };
`;
fs.appendFileSync(path, part);
console.log('Appended part 2');
