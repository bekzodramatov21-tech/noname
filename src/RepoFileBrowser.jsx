import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

function getFileIcon(name, type) {
  if (type === 'dir') return '📁';
  const ext = name.split('.').pop().toLowerCase();
  const iconMap = {
    js: '📜', jsx: '⚛️', ts: '📘', tsx: '⚛️',
    json: '📋', html: '🌐', css: '🎨', scss: '🎨',
    md: '📝', py: '🐍', java: '☕', cpp: '⚙️',
    c: '⚙️', h: '⚙️', go: '🔵', rs: '🦀',
    php: '🐘', rb: '💎', swift: '🕊️', kt: '🅱️',
    yml: '📋', yaml: '📋', xml: '📋', sql: '🗃️',
    sh: '💻', bat: '💻', ps1: '💻', dockerfile: '🐳',
    gitignore: '🙈', lock: '🔒', toml: '📋',
    vue: '💚', svelte: '🧡', astro: '🚀',
  };
  return iconMap[ext] || '📄';
}

function formatFileSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getLanguageFromFilename(name) {
  const ext = name.split('.').pop().toLowerCase();
  const langMap = {
    js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript',
    html: 'html', css: 'css', scss: 'scss', json: 'json',
    md: 'markdown', py: 'python', java: 'java', cpp: 'cpp',
    c: 'c', go: 'go', rs: 'rust', php: 'php',
    rb: 'ruby', swift: 'swift', kt: 'kotlin', yml: 'yaml',
    yaml: 'yaml', xml: 'xml', sql: 'sql', sh: 'bash',
    bat: 'batch', ps1: 'powershell', vue: 'vue', svelte: 'svelte',
    dockerfile: 'dockerfile', toml: 'toml', astro: 'astro',
  };
  if (name === 'Dockerfile') return 'dockerfile';
  if (name === '.gitignore') return 'ignore';
  return langMap[ext] || 'plaintext';
}

function CodeViewer({ content, language, fileName, onClose }) {
  return (
    <div style={codeViewerStyles.overlay} onClick={onClose}>
      <div style={codeViewerStyles.modal} onClick={e => e.stopPropagation()}>
        <div style={codeViewerStyles.header}>
          <span style={codeViewerStyles.fileName}>{getFileIcon(fileName, 'file')} {fileName}</span>
          <button onClick={onClose} style={codeViewerStyles.closeBtn}>✕</button>
        </div>
        <div style={codeViewerStyles.content}>
          <pre style={codeViewerStyles.pre}>
            <code>{content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}

const codeViewerStyles = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
    padding: '20px',
  },
  modal: {
    backgroundColor: '#1e1e1e',
    borderRadius: '12px',
    width: '100%',
    maxWidth: '900px',
    maxHeight: '85vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 20px',
    backgroundColor: '#2d2d2d',
    borderBottom: '1px solid #404040',
  },
  fileName: {
    color: '#e0e0e0',
    fontSize: '14px',
    fontWeight: '600',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: '#888',
    fontSize: '20px',
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: '4px',
  },
  content: {
    overflow: 'auto',
    padding: '0',
  },
  pre: {
    margin: 0,
    padding: '16px 20px',
    fontSize: '13px',
    lineHeight: '1.6',
    color: '#d4d4d4',
    fontFamily: "'Fira Code', 'Consolas', 'Monaco', monospace",
    whiteSpace: 'pre',
    overflowX: 'auto',
    minHeight: '200px',
  },
};

function TreeNode({ item, depth, onFileClick, onToggle, expandedItems, loadingItems }) {
  const isDir = item.type === 'dir';
  const isExpanded = expandedItems.has(item.path);
  const isLoading = loadingItems.has(item.path);
  const paddingLeft = 12 + depth * 20;

  return (
    <div>
      <div
        style={treeStyles.row}
        onClick={() => isDir ? onToggle(item) : onFileClick(item)}
      >
        <span style={{ ...treeStyles.icon, paddingLeft }}>
          {isDir ? (isExpanded ? '📂' : '📁') : getFileIcon(item.name, 'file')}
        </span>
        <span style={treeStyles.name}>{item.name}</span>
        {isDir && isLoading && <span style={treeStyles.loading}>⏳</span>}
        {!isDir && item.size > 0 && (
          <span style={treeStyles.size}>{formatFileSize(item.size)}</span>
        )}
      </div>
      {isDir && isExpanded && item.children && (
        <div>
          {item.children.length === 0 && !isLoading && (
            <div style={{ ...treeStyles.empty, paddingLeft: paddingLeft + 20 }}>Bo'sh papka</div>
          )}
          {item.children.map(child => (
            <TreeNode
              key={child.path}
              item={child}
              depth={depth + 1}
              onFileClick={onFileClick}
              onToggle={onToggle}
              expandedItems={expandedItems}
              loadingItems={loadingItems}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const treeStyles = {
  row: {
    display: 'flex',
    alignItems: 'center',
    padding: '6px 0',
    cursor: 'pointer',
    borderRadius: '4px',
    transition: 'background 0.15s',
    gap: '6px',
  },
  icon: {
    fontSize: '16px',
    flexShrink: 0,
  },
  name: {
    color: '#24292f',
    fontSize: '14px',
    fontWeight: 500,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  size: {
    color: '#8b949e',
    fontSize: '12px',
    marginLeft: 'auto',
    paddingRight: '8px',
    flexShrink: 0,
  },
  loading: {
    fontSize: '12px',
    marginLeft: 'auto',
    paddingRight: '8px',
  },
  empty: {
    color: '#8b949e',
    fontSize: '13px',
    padding: '8px 0',
    fontStyle: 'italic',
  },
};

export default function RepoFileBrowser({ owner, repo, githubAccessToken, onClose }) {
  const [rootItems, setRootItems] = useState([]);
  const [expandedItems, setExpandedItems] = useState(new Set());
  const [loadingItems, setLoadingItems] = useState(new Set());
  const [treeData, setTreeData] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileContent, setFileContent] = useState(null);
  const [fileLoading, setFileLoading] = useState(false);
  const [error, setError] = useState(null);

  const headers = {
    Authorization: `Bearer ${githubAccessToken}`,
    Accept: 'application/vnd.github+json',
  };

  // Fetch root contents on mount
  useEffect(() => {
    if (!owner || !repo) return;
    const fetchRoot = async () => {
      try {
        setLoadingItems(prev => new Set(prev).add(`root:${owner}/${repo}`));
        const res = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/contents`,
          { headers }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (Array.isArray(data)) {
          setRootItems(data);
          setTreeData(prev => ({ ...prev, [`root:${owner}/${repo}`]: data }));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingItems(prev => {
          const next = new Set(prev);
          next.delete(`root:${owner}/${repo}`);
          return next;
        });
      }
    };
    fetchRoot();
  }, [owner, repo]);

  const toggleFolder = useCallback(async (item) => {
    const key = item.path;
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });

    // If already have children data, don't fetch again
    if (treeData[key]) return;

    // Fetch children
    try {
      setLoadingItems(prev => new Set(prev).add(key));
      const res = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/${key}`,
        { headers }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setTreeData(prev => ({ ...prev, [key]: data }));
        // Also update parent to include children
        setRootItems(prev => addChildrenToTree(prev, key, data));
      }
    } catch (err) {
      console.error('Folder fetch error:', err);
    } finally {
      setLoadingItems(prev => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  }, [owner, repo, treeData]);

  const openFile = useCallback(async (item) => {
    setSelectedFile(item);
    setFileLoading(true);
    setFileContent(null);
    try {
      const res = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/${item.path}`,
        { headers }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.content) {
        const decoded = atob(data.content.replace(/\n/g, ''));
        setFileContent(decoded);
      }
    } catch (err) {
      setFileContent(`// Xatolik: ${err.message}`);
    } finally {
      setFileLoading(false);
    }
  }, [owner, repo]);

  // Helper to recursively add children to tree
  function addChildrenToTree(items, targetPath, children) {
    return items.map(item => {
      if (item.path === targetPath) {
        return { ...item, children };
      }
      if (item.children) {
        return { ...item, children: addChildrenToTree(item.children, targetPath, children) };
      }
      return item;
    });
  }

  // Build tree with children from treeData
  function buildTree(items) {
    return items.map(item => {
      const key = item.path;
      if (treeData[key]) {
        return { ...item, children: buildTree(treeData[key]) };
      }
      return item;
    });
  }

  const treeWithChildren = buildTree(rootItems);

  return (
    <div style={browserStyles.container}>
      <div style={browserStyles.header}>
        <div style={browserStyles.headerLeft}>
          <span style={browserStyles.repoIcon}>📦</span>
          <span style={browserStyles.repoName}>{owner}/{repo}</span>
        </div>
        <button onClick={onClose} style={browserStyles.closeBtn}>✕</button>
      </div>

      {error && (
        <div style={browserStyles.error}>
          ⚠️ Fayllarni yuklashda xatolik: {error}
        </div>
      )}

      <div style={browserStyles.body}>
        <div style={browserStyles.sidebar}>
          <div style={browserStyles.sidebarHeader}>
            <span>📂 Fayllar</span>
          </div>
          <div style={browserStyles.treeContainer}>
            {rootItems.length === 0 && !error && (
              <div style={browserStyles.loadingText}>Yuklanmoqda...</div>
            )}
            {treeWithChildren.map(item => (
              <TreeNode
                key={item.path}
                item={item}
                depth={0}
                onFileClick={openFile}
                onToggle={toggleFolder}
                expandedItems={expandedItems}
                loadingItems={loadingItems}
              />
            ))}
          </div>
        </div>

        <div style={browserStyles.content}>
          {!selectedFile && (
            <div style={browserStyles.placeholder}>
              <div style={browserStyles.placeholderIcon}>📄</div>
              <p style={browserStyles.placeholderText}>Ko'rish uchun faylni tanlang</p>
            </div>
          )}
          {selectedFile && fileLoading && (
            <div style={browserStyles.placeholder}>
              <div style={browserStyles.spinner} />
              <p style={browserStyles.placeholderText}>Yuklanmoqda...</p>
            </div>
          )}
          {selectedFile && !fileLoading && fileContent !== null && (
            <CodeViewer
              content={fileContent}
              language={getLanguageFromFilename(selectedFile.name)}
              fileName={selectedFile.name}
              onClose={() => { setSelectedFile(null); setFileContent(null); }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

const browserStyles = {
  container: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    border: '1px solid #e5e7eb',
    marginTop: '12px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    backgroundColor: '#f6f8fa',
    borderBottom: '1px solid #e5e7eb',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  repoIcon: {
    fontSize: '18px',
  },
  repoName: {
    color: '#0969da',
    fontSize: '14px',
    fontWeight: '600',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: '#6b7280',
    fontSize: '18px',
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: '4px',
  },
  error: {
    padding: '12px 16px',
    backgroundColor: '#fff0f0',
    color: '#d32f2f',
    fontSize: '14px',
    borderBottom: '1px solid #ffcdd2',
  },
  body: {
    display: 'flex',
    minHeight: '400px',
    maxHeight: '600px',
  },
  sidebar: {
    width: '280px',
    borderRight: '1px solid #e5e7eb',
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
  },
  sidebarHeader: {
    padding: '10px 12px',
    backgroundColor: '#f6f8fa',
    borderBottom: '1px solid #e5e7eb',
    fontSize: '13px',
    fontWeight: '600',
    color: '#374151',
  },
  treeContainer: {
    overflow: 'auto',
    flex: 1,
    padding: '4px 0',
  },
  loadingText: {
    padding: '20px',
    textAlign: 'center',
    color: '#6b7280',
    fontSize: '14px',
  },
  content: {
    flex: 1,
    overflow: 'auto',
    position: 'relative',
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    minHeight: '300px',
    color: '#9ca3af',
  },
  placeholderIcon: {
    fontSize: '48px',
    marginBottom: '12px',
    opacity: 0.5,
  },
  placeholderText: {
    fontSize: '14px',
    margin: 0,
  },
  spinner: {
    width: '32px',
    height: '32px',
    border: '3px solid #e5e7eb',
    borderTop: '3px solid #4f46e5',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '12px',
  },
};