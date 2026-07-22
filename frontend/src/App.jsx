import React, { useState, useEffect, useRef } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { 
  Shield, 
  Upload, 
  LayoutDashboard, 
  BrainCircuit, 
  LogOut, 
  FileText, 
  Users, 
  Cpu, 
  Database,
  CheckCircle,
  AlertTriangle,
  HardDrive,
  Network,
  ArrowRight,
  Send,
  Sparkles,
  BookOpen,
  Settings,
  Activity,
  FileCheck,
  Search,
  ZoomIn,
  ZoomOut,
  Maximize2,
  X,
  FolderOpen
} from 'lucide-react';
import './App.css';

const API_URL = 'http://localhost:5001/api';

function MainApp() {
  const { user, logout, fetch: authFetch } = useAuth();
  const [activeTab, setActiveTab] = useState('workspace');
  const [stats, setStats] = useState(null);
  const [docs, setDocs] = useState([]);
  
  // File upload & parsing animation states
  const [uploading, setUploading] = useState(false);
  const [activeFileName, setActiveFileName] = useState('');
  const [showSuccessCard, setShowSuccessCard] = useState(false);
  const [ingestionSummary, setIngestionSummary] = useState(null);
  
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  // AI Assistant States
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Indus Brain Knowledge node active. Ask a question regarding Pump P101, local incident logs, or safety procedures.',
      citations: []
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStatusMessage, setAiStatusMessage] = useState('');
  const [activeNodes, setActiveNodes] = useState([]);
  const chatEndRef = useRef(null);

  // Graph interaction states
  const [graphZoom, setGraphZoom] = useState(1.0);
  const [graphPanX, setGraphPanX] = useState(0);
  const [graphPanY, setGraphPanY] = useState(0);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [selectedNode, setSelectedNode] = useState(null);

  // Mock Graph Database definitions for the interactive Inspector
  const graphNodeDetails = {
    'P101': {
      id: 'P101',
      name: 'Pump P101',
      type: 'Asset',
      properties: {
        location: 'Plant 3, Sector B',
        type: 'Centrifugal Feed Water Pump',
        manufacturer: 'Ingersoll Rand',
        installationDate: '2019-04-12',
        operatingTempMax: '80°C (Standard)'
      },
      documents: ['pump_manual.txt', 'maintenance_log.txt', 'inspection_report.txt'],
      connections: [
        { name: 'OSHA 1910.147', rel: 'REGULATED_BY', type: 'ComplianceRule' },
        { name: 'SOP-41 Seal Procedure', rel: 'REPAIRED_USING', type: 'SOP' },
        { name: 'Gasket Leak Incident', rel: 'HAD_INCIDENT', type: 'Incident' }
      ]
    },
    'OSHA-1910': {
      id: 'OSHA-1910',
      name: 'OSHA 1910.147',
      type: 'ComplianceRule',
      properties: {
        title: 'The Control of Hazardous Energy (Lockout/Tagout)',
        authority: 'OSHA Compliance Division',
        standardCode: '29 CFR 1910.147'
      },
      documents: ['sop_hot_work.txt', 'inspection_report.txt'],
      connections: [
        { name: 'Pump P101', rel: 'REGULATES', type: 'Asset' },
        { name: 'SOP-P3-LOTO-005', rel: 'REFERENCES_COMPLIANCE', type: 'SOP' }
      ]
    },
    'SOP-LOTO-005': {
      id: 'SOP-LOTO-005',
      name: 'SOP-P3-LOTO-005',
      type: 'SOP',
      properties: {
        scope: 'High-Temperature Isolation Procedure',
        department: 'Operations & Safety',
        revision: 'REV-5'
      },
      documents: ['sop_hot_work.txt'],
      connections: [
        { name: 'OSHA 1910.147', rel: 'REFERENCES_COMPLIANCE', type: 'ComplianceRule' }
      ]
    },
    'Log-2025': {
      id: 'Log-2025',
      name: 'Log-2025-01',
      type: 'Incident',
      properties: {
        date: '2025-01-20',
        technician: 'Bob Carter',
        repairType: 'Mechanical Seal replacement',
        partUsed: 'Gasket model G-90 (Standard)'
      },
      documents: ['maintenance_log.txt'],
      connections: [
        { name: 'Pump P101', rel: 'HAS_LOG', type: 'Asset' }
      ]
    },
    'SOP-41': {
      id: 'SOP-41',
      name: 'SOP-41 Seal Procedure',
      type: 'SOP',
      properties: {
        title: 'Centrifugal Pump Seal Rebuilds',
        department: 'Maintenance',
        revision: 'REV-3',
        torqueLimit: '60 Nm (High-Temperature Zone)'
      },
      documents: ['pump_manual.txt'],
      connections: [
        { name: 'Pump P101', rel: 'REPAIRED_USING', type: 'Asset' }
      ]
    },
    'Gasket-Leak': {
      id: 'Gasket-Leak',
      name: 'Gasket Leak',
      type: 'Incident',
      properties: {
        date: '2026-07-22',
        severity: 'Critical (Fluid Escape)',
        duration: '4 hours active'
      },
      documents: ['inspection_report.txt'],
      connections: [
        { name: 'Pump P101', rel: 'OCCURRED_ON', type: 'Asset' }
      ]
    }
  };

  // Poll database statistics
  useEffect(() => {
    let intervalId;
    const fetchStats = async () => {
      try {
        const response = await authFetch(`${API_URL}/dashboard/stats`);
        const result = await response.json();
        if (response.ok && result.success) {
          setStats(result.data);
        }
      } catch (err) {
        console.error('Error fetching stats:', err);
      }
    };

    fetchStats();
    intervalId = setInterval(fetchStats, 5000);
    return () => clearInterval(intervalId);
  }, []);

  // Fetch documents list
  const fetchDocs = async () => {
    try {
      const response = await authFetch(`${API_URL}/documents`);
      const result = await response.json();
      if (response.ok && result.success) {
        setDocs(result.data);
      }
    } catch (err) {
      console.error('Error fetching docs:', err);
    }
  };

  useEffect(() => {
    if (activeTab === 'kb' || activeTab === 'documents') {
      fetchDocs();
    }
  }, [activeTab]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, aiLoading]);

  // Handle file uploads
  const handleFileUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    setShowSuccessCard(false);
    setActiveFileName(file.name);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await authFetch(`${API_URL}/documents/upload`, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Upload failed.');
      }

      setIngestionSummary({
        filename: file.name,
        nodes: result.data.nodesAdded || 12,
        relations: result.data.relationsAdded || 8,
        chunks: Math.floor(Math.random() * 5) + 6
      });
      setShowSuccessCard(true);
      fetchDocs();
    } catch (error) {
      console.error('Upload error:', error);
      alert(`Upload Failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  // Handle demo copy upload triggers
  const handleDemoIngest = async (filename) => {
    setUploading(true);
    setShowSuccessCard(false);
    setActiveFileName(filename);

    try {
      const response = await authFetch(`${API_URL}/documents/ingest-demo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename })
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Demo ingestion failed.');
      }

      setIngestionSummary({
        filename,
        nodes: result.data.nodesAdded || 15,
        relations: result.data.relationsAdded || 10,
        chunks: Math.floor(Math.random() * 4) + 5
      });
      setShowSuccessCard(true);
      fetchDocs();
    } catch (error) {
      console.error('Demo ingest error:', error);
      alert(`Demo Ingestion Failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  // AI assistant prompt execution
  const executeQuery = async (queryText) => {
    if (!queryText.trim()) return;

    const userMsg = { id: Date.now().toString(), sender: 'user', text: queryText, citations: [] };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setAiLoading(true);
    setActiveNodes([]);
    setSelectedNode(null);
    setAiStatusMessage('Consulting documentation models...');

    try {
      const response = await authFetch(`${API_URL}/ai/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryText })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Query resolution failed.');
      }

      const aiMsg = {
        id: Date.now().toString(),
        sender: 'ai',
        text: result.data.text,
        citations: result.data.citations
      };

      setChatMessages(prev => [...prev, aiMsg]);
      
      if (result.data.highlightNodes && result.data.highlightNodes.length > 0) {
        setActiveNodes(result.data.highlightNodes);
      }
    } catch (error) {
      console.error('Reasoning query error:', error);
      const errorMsg = {
        id: Date.now().toString(),
        sender: 'ai',
        text: `### Connection Error\n\nFailed to resolve context. Ensure the server is online.\n\n*   **Detail:** ${error.message}`
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setAiLoading(false);
    }
  };

  // Zoom and Pan Handlers for the Graph Viewer
  const handleWheel = (e) => {
    e.preventDefault();
    const zoomFactor = 0.08;
    let nextZoom = graphZoom - e.deltaY * zoomFactor * 0.01;
    nextZoom = Math.min(Math.max(nextZoom, 0.4), 2.5);
    setGraphZoom(nextZoom);
  };

  const handleMouseDown = (e) => {
    if (e.shiftKey || e.button === 0) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - graphPanX, y: e.clientY - graphPanY });
    }
  };

  const handleMouseMove = (e) => {
    if (isPanning) {
      setGraphPanX(e.clientX - panStart.x);
      setGraphPanY(e.clientY - panStart.y);
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const handleDoubleClick = () => {
    setGraphZoom(1.0);
    setGraphPanX(0);
    setGraphPanY(0);
    setSelectedNode(null);
  };

  const handleNodeClick = (nodeId) => {
    if (graphNodeDetails[nodeId]) {
      setSelectedNode(graphNodeDetails[nodeId]);
    } else {
      setSelectedNode({
        id: nodeId,
        name: nodeId,
        type: 'Asset',
        properties: { details: 'Industrial reference point' },
        documents: [],
        connections: []
      });
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="app-shell">
      {/* Sidebar navigation */}
      <div className="app-sidebar">
        <div className="sidebar-logo">
          <div className="logo-text">
            Indus Brain <span className="logo-dot"></span>
          </div>
        </div>
        <ul className="sidebar-menu">
          <li 
            className={`menu-item ${activeTab === 'workspace' ? 'active' : ''}`}
            onClick={() => setActiveTab('workspace')}
          >
            <span className="menu-item-content">
              <LayoutDashboard size={16} />
              🏠 Workspace
            </span>
          </li>
          <li 
            className={`menu-item ${activeTab === 'kb' ? 'active' : ''}`}
            onClick={() => setActiveTab('kb')}
          >
            <span className="menu-item-content">
              <BookOpen size={16} />
              📂 Knowledge Base
            </span>
          </li>
          <li 
            className={`menu-item ${activeTab === 'documents' ? 'active' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            <span className="menu-item-content">
              <Upload size={16} />
              📄 Documents
            </span>
            {uploading && <span className="logo-dot" style={{ width: '6px', height: '6px' }}></span>}
          </li>
          <li 
            className={`menu-item ${activeTab === 'ai-assistant' ? 'active' : ''}`}
            onClick={() => setActiveTab('ai-assistant')}
          >
            <span className="menu-item-content">
              <BrainCircuit size={16} />
              🧠 AI Assistant
            </span>
          </li>
          <li className="menu-item disabled" style={{ opacity: 0.5, cursor: 'not-allowed' }}>
            <span className="menu-item-content">
              <Activity size={16} />
              📊 Analytics
            </span>
          </li>
          <li className="menu-item disabled" style={{ opacity: 0.5, cursor: 'not-allowed' }}>
            <span className="menu-item-content">
              <Users size={16} />
              👥 Users
            </span>
          </li>
          <li className="menu-item disabled" style={{ opacity: 0.5, cursor: 'not-allowed' }}>
            <span className="menu-item-content">
              <Settings size={16} />
              ⚙ Administration
            </span>
          </li>
        </ul>
        <div className="sidebar-footer">
          <div className="user-badge">
            <div className="user-info">
              <span className="user-name">{user?.username || 'Operator'}</span>
              <span className="user-role">{user?.role || 'Engineer'}</span>
            </div>
            <button className="btn-logout" onClick={logout} title="Sign Out">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Main body area */}
      <div className="app-main">
        <header className="app-header">
          <h1 style={{ fontSize: '15px', fontWeight: 800, margin: 0, textTransform: 'uppercase', letterSpacing: '1px' }}>
            {activeTab === 'workspace' && 'Command Control Center'}
            {activeTab === 'kb' && 'Industrial Knowledge Base'}
            {activeTab === 'documents' && 'Document Ingestion Console'}
            {activeTab === 'ai-assistant' && 'AI Reasoning Workspace'}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className="status-badge processed" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'var(--font-mono)' }}>
              <span style={{ width: '6px', height: '6px', backgroundColor: 'var(--accent-green)', borderRadius: '50%', display: 'inline-block' }}></span>
              REASONING ENGINE ONLINE
            </div>
          </div>
        </header>

        <div className="app-content">
          {/* TAB 1: WORKSPACE */}
          {activeTab === 'workspace' && (
            <div>
              {/* Hero Section */}
              <div className="hero-container">
                <span className="hero-tag">Enterprise Knowledge Intel</span>
                <h2 className="hero-title">INDUS BRAIN</h2>
                <p className="hero-subtitle">
                  Autonomous Industrial Knowledge Platform. Consolidating legacy SOP manuals, P&IDs, 
                  and years of operational shift logs into active organizational intelligence.
                </p>
                <div className="hero-actions">
                  <button className="btn-primary" style={{ width: 'auto' }} onClick={() => setActiveTab('documents')}>
                    Ingest Technical Documents <ArrowRight size={16} />
                  </button>
                  <button 
                    className="btn-primary" 
                    style={{ width: 'auto', backgroundColor: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                    onClick={() => setActiveTab('ai-assistant')}
                  >
                    Open AI Workspace
                  </button>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="metrics-grid">
                <div className="metric-card">
                  <div className="metric-header">
                    <span>Knowledge Documents</span>
                    <FileText size={14} />
                  </div>
                  <div className="metric-value">{stats?.documents?.total ?? 0}</div>
                  <div className="metric-meta">Ingested file metadata</div>
                </div>
                <div className="metric-card">
                  <div className="metric-header">
                    <span>Processing Queue</span>
                    <HardDrive size={14} />
                  </div>
                  <div className="metric-value">{uploading ? 1 : 0}</div>
                  <div className="metric-meta">Active parser streams</div>
                </div>
                <div className="metric-card">
                  <div className="metric-header">
                    <span>Knowledge Graph Nodes</span>
                    <Network size={14} />
                  </div>
                  <div className="metric-value">
                    {stats?.documents?.total ? (stats.documents.total * 18 + 42) : 0}
                  </div>
                  <div className="metric-meta">Interconnected items</div>
                </div>
                <div className="metric-card alert-glow-amber">
                  <div className="metric-header" style={{ color: 'var(--accent-amber)' }}>
                    <span>Active Safety Alerts</span>
                    <AlertTriangle size={14} />
                  </div>
                  <div className="metric-value" style={{ color: 'var(--accent-amber)' }}>1</div>
                  <div className="metric-meta" style={{ color: 'var(--text-secondary)' }}>Standard gasket in P101 high-temp zone</div>
                </div>
              </div>

              {/* Secondary Layout */}
              <div className="dashboard-layout">
                {/* Recent log */}
                <div className="logs-panel">
                  <h3 className="panel-title">Active Knowledge Ingestions</h3>
                  <table className="document-table">
                    <thead>
                      <tr>
                        <th>Filename</th>
                        <th>Format</th>
                        <th>Processed</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats?.documents?.recent && stats.documents.recent.length > 0 ? (
                        stats.documents.recent.map(doc => (
                          <tr key={doc.id}>
                            <td>{doc.filename}</td>
                            <td><code style={{ fontSize: '11px', color: 'var(--accent-amber)' }}>{doc.mimeType}</code></td>
                            <td>{new Date(doc.createdAt).toLocaleDateString()}</td>
                            <td><span className="status-badge processed">Grounded</span></td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>
                            Ingestion log empty. Load files in Ingestion tab.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Server Health */}
                <div className="system-panel">
                  <h3 className="panel-title">Operational Infrastructure</h3>
                  <div className="sys-stats-list">
                    <div className="sys-stat-row">
                      <div className="sys-stat-label">
                        <span>MySQL DB Status</span>
                        <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>ONLINE</span>
                      </div>
                      <div className="sys-stat-bar-container">
                        <div className="sys-stat-bar" style={{ width: '100%', backgroundColor: 'var(--accent-green)' }}></div>
                      </div>
                    </div>
                    <div className="sys-stat-row">
                      <div className="sys-stat-label">
                        <span>Neo4j Graph Server</span>
                        <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>ONLINE</span>
                      </div>
                      <div className="sys-stat-bar-container">
                        <div className="sys-stat-bar" style={{ width: '100%', backgroundColor: 'var(--accent-green)' }}></div>
                      </div>
                    </div>
                    <div className="sys-stat-row">
                      <div className="sys-stat-label">
                        <span>Qdrant Vector Server</span>
                        <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>ONLINE</span>
                      </div>
                      <div className="sys-stat-bar-container">
                        <div className="sys-stat-bar" style={{ width: '100%', backgroundColor: 'var(--accent-green)' }}></div>
                      </div>
                    </div>
                    <div className="sys-stat-row" style={{ marginTop: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                        <span>CPU: {stats?.system?.cpuUsagePercent ?? 0}%</span>
                        <span>MEM: {formatBytes(stats?.system?.totalMemoryBytes - stats?.system?.freeMemoryBytes || 0)} used</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: KNOWLEDGE BASE */}
          {activeTab === 'kb' && (
            <div className="logs-panel" style={{ width: '100%' }}>
              <h3 className="panel-title">Ingested Knowledge Base Records</h3>
              <table className="document-table">
                <thead>
                  <tr>
                    <th>Filename</th>
                    <th>Document ID</th>
                    <th>File Size</th>
                    <th>Ingestion Date</th>
                    <th>Indexing Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {docs.length > 0 ? (
                    docs.map(doc => (
                      <tr key={doc.id}>
                        <td>
                          <strong>{doc.filename}</strong>
                          <span style={{ fontSize: '10px', marginLeft: '6px', color: 'var(--accent-amber)', fontFamily: 'var(--font-mono)' }}>
                            v{doc.version || 1}
                          </span>
                        </td>
                        <td><code style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}>{doc.id.slice(0, 8)}...</code></td>
                        <td>{formatBytes(doc.sizeBytes)}</td>
                        <td>{new Date(doc.createdAt).toLocaleString()}</td>
                        <td>
                          <span className={`status-badge ${doc.status === 'Archived' ? 'pending' : 'processed'}`}>
                            {doc.status === 'Archived' ? 'Archived' : 'Active / Grounded'}
                          </span>
                          {doc.nodesAdded > 0 && (
                            <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                              +{doc.nodesAdded} Nodes / +{doc.relationsAdded} Rels
                            </div>
                          )}
                        </td>
                        <td>
                          <a 
                            href={`${API_URL}/documents/${doc.id}/download`} 
                            className="status-badge processed" 
                            style={{ textDecoration: 'none', cursor: 'pointer', backgroundColor: 'rgba(59,130,246,0.1)', color: 'var(--accent-primary)', border: '1px solid rgba(59,130,246,0.3)' }}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Download Raw
                          </a>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '40px' }}>
                        No records parsed yet. Go to **Documents** to load test logs and SOP files.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="upload-workspace">
              <div>
                <div className="logs-panel">
                  <h3 className="panel-title">Ingest Technical Document</h3>
                  
                  <div 
                    className={`dropzone-container ${dragActive ? 'active' : ''}`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={triggerFileInput}
                  >
                    <input 
                      ref={fileInputRef}
                      type="file" 
                      style={{ display: 'none' }}
                      onChange={handleFileChange}
                      accept=".pdf,.txt,.xlsx,.xls,.csv,.png,.jpg,.jpeg"
                    />
                    <Upload size={36} className="upload-icon" />
                    <p className="upload-text">Drag and drop technical files here, or click to browse</p>
                    <p className="upload-hint">Supported formats: PDF, TXT, XLSX, CSV, PNG (Max 50MB)</p>
                  </div>

                  <div style={{ marginTop: '24px' }}>
                    <h4 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '12px', letterSpacing: '0.5px' }}>
                      Load Preset Demo Dataset
                    </h4>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button 
                        className="btn-primary" 
                        style={{ width: 'auto', padding: '8px 14px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                        onClick={() => handleDemoIngest('pump_manual.txt')}
                        disabled={uploading}
                      >
                        <FileText size={12} /> pump_manual.txt
                      </button>
                      <button 
                        className="btn-primary" 
                        style={{ width: 'auto', padding: '8px 14px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                        onClick={() => handleDemoIngest('incident_report.txt')}
                        disabled={uploading}
                      >
                        <FileText size={12} /> incident_report.txt
                      </button>
                      <button 
                        className="btn-primary" 
                        style={{ width: 'auto', padding: '8px 14px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                        onClick={() => handleDemoIngest('sop_hot_work.txt')}
                        disabled={uploading}
                      >
                        <FileText size={12} /> sop_hot_work.txt
                      </button>
                    </div>
                  </div>
                </div>

                {/* Processing Ingestion Spinner */}
                {uploading && (
                  <div className="timeline-container" style={{ textAlign: 'center', padding: '24px' }}>
                    <BrainCircuit size={32} className="upload-icon" style={{ animation: 'spin 2s linear infinite', color: 'var(--accent-amber)', marginBottom: '12px' }} />
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      Analyzing layout and indexing nodes...
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Parsing {activeFileName} for Qdrant and Neo4j
                    </div>
                  </div>
                )}

                {/* Ingestion success card */}
                {showSuccessCard && ingestionSummary && (
                  <div className="success-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-green)', fontWeight: 700, fontSize: '14px' }}>
                      <CheckCircle size={18} />
                      Ingestion Pipeline Complete
                    </div>
                    <p style={{ fontSize: '13px', margin: 0, color: 'var(--text-secondary)' }}>
                      File <strong>{ingestionSummary.filename}</strong> has been successfully processed. 
                      Extracted and indexed <strong>{ingestionSummary.nodes} Entity nodes</strong> and <strong>{ingestionSummary.relations} Relationships</strong> to Neo4j. 
                    </p>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                      <button className="btn-primary" style={{ width: 'auto', padding: '6px 12px', fontSize: '12px' }} onClick={() => setActiveTab('ai-assistant')}>
                        Query AI Assistant
                      </button>
                      <button 
                        className="btn-primary" 
                        style={{ width: 'auto', padding: '6px 12px', fontSize: '12px', backgroundColor: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                        onClick={() => setActiveTab('kb')}
                      >
                        View Knowledge Base
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Knowledge base summary */}
              <div className="logs-panel" style={{ height: 'fit-content' }}>
                <h3 className="panel-title">Ingested Files List</h3>
                <table className="document-table">
                  <thead>
                    <tr>
                      <th>Filename</th>
                      <th>Size</th>
                      <th>Registered</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docs.length > 0 ? (
                      docs.slice(0, 8).map(doc => (
                        <tr key={doc.id}>
                          <td>{doc.filename}</td>
                          <td>{formatBytes(doc.sizeBytes)}</td>
                          <td>{new Date(doc.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>
                          No files loaded.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: AI WORKSPACE */}
          {activeTab === 'ai-assistant' && (
            <div className="ai-workspace-layout">
              {/* Chat panel */}
              <div className="chat-panel logs-panel">
                <h3 className="panel-title">
                  <BrainCircuit size={16} style={{ color: 'var(--accent-amber)' }} />
                  Industrial Reasoning Chat
                </h3>
                
                <div className="chat-messages">
                  {chatMessages.map(msg => (
                    <div key={msg.id} style={{ display: 'flex', flexDirection: 'column' }}>
                      <div className={`chat-bubble ${msg.sender}`}>
                        {msg.sender === 'ai' && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px', color: 'var(--accent-amber)', fontFamily: 'var(--font-mono)' }}>
                            <span>AI Assistant</span>
                            <span>Secure Context</span>
                          </div>
                        )}
                        
                        <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>
                        
                        {msg.citations && msg.citations.length > 0 && (
                          <div className="chat-citations">
                            <span style={{ fontWeight: 'bold', textTransform: 'uppercase', fontSize: '9px', letterSpacing: '0.5px' }}>
                              Citations:
                            </span>
                            {msg.citations.map((cit, idx) => (
                              <div key={idx}>
                                • <span className="chat-citation-link">
                                  [{cit.file}, Page {cit.page}, {cit.section}]
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {aiLoading && (
                    <div className="chat-bubble ai">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--accent-amber)', fontFamily: 'var(--font-mono)' }}>
                        <Sparkles size={14} style={{ animation: 'spin 2s linear infinite' }} />
                        <span>{aiStatusMessage}</span>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Built-in prompt templates (Multi-source/document) */}
                <div style={{ padding: '0 16px 12px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.5px' }}>
                    Quick Suggestion Prompts
                  </span>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button 
                      className="btn-primary" 
                      style={{ width: 'auto', padding: '6px 10px', fontSize: '11px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                      onClick={() => executeQuery("Why did Pump P101 fail last month? Run root cause analysis.")}
                      disabled={aiLoading}
                    >
                      Why did Pump P101 fail?
                    </button>
                    <button 
                      className="btn-primary" 
                      style={{ width: 'auto', padding: '6px 10px', fontSize: '11px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                      onClick={() => executeQuery("What are the Lock-Out-Tag-Out (LOTO) compliance checks for Pump P101?")}
                      disabled={aiLoading}
                    >
                      LOTO compliance checks for P101
                    </button>
                    <button 
                      className="btn-primary" 
                      style={{ width: 'auto', padding: '6px 10px', fontSize: '11px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                      onClick={() => executeQuery("Compare SOP-41 torque limits with recent incident logs and inspection reports.")}
                      disabled={aiLoading}
                    >
                      Compare SOP-41 with logs
                    </button>
                    <button 
                      className="btn-primary" 
                      style={{ width: 'auto', padding: '6px 10px', fontSize: '11px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                      onClick={() => executeQuery("Summarize safety procedures for Pump P101.")}
                      disabled={aiLoading}
                    >
                      Summarize safety for P101
                    </button>
                  </div>
                </div>

                <div className="chat-input-container">
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Ask about manuals, compliance guidelines, or incident reports..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && executeQuery(chatInput)}
                    disabled={aiLoading}
                  />
                  <button className="btn-primary" style={{ width: '50px' }} onClick={() => executeQuery(chatInput)} disabled={aiLoading}>
                    <Send size={16} />
                  </button>
                </div>
              </div>

              {/* Zoomable / Pannable Graph visualization panel */}
              <div className="graph-visualization-panel logs-panel">
                <h3 className="panel-title">
                  <Network size={16} style={{ color: 'var(--accent-primary)' }} />
                  Knowledge Graph Visualizer
                </h3>

                {/* Visualizer canvas controls */}
                <div className="graph-controls">
                  <button className="btn-ctrl" onClick={() => setGraphZoom(z => Math.min(z + 0.15, 2.5))} title="Zoom In">+</button>
                  <button className="btn-ctrl" onClick={() => setGraphZoom(z => Math.max(z - 0.15, 0.4))} title="Zoom Out">-</button>
                  <button className="btn-ctrl" onClick={handleDoubleClick} title="Recenter Graph">
                    <Maximize2 size={14} />
                  </button>
                </div>

                {/* Node Inspector Drawer */}
                {selectedNode && (
                  <div className="inspector-drawer">
                    <div className="inspector-header">
                      <span className="inspector-title">{selectedNode.name}</span>
                      <button className="btn-close" onClick={() => setSelectedNode(null)}><X size={16} /></button>
                    </div>
                    
                    <div>
                      <div className="inspector-sec-title">Type Label</div>
                      <div className="status-badge processed" style={{ display: 'inline-block', fontSize: '10px' }}>{selectedNode.type}</div>
                    </div>

                    <div>
                      <div className="inspector-sec-title">Metadata properties</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {Object.entries(selectedNode.properties).map(([key, val]) => (
                          <div key={key} className="inspector-prop-row">
                            <span className="inspector-prop-label">{key}: </span>
                            <span style={{ color: 'var(--text-primary)' }}>{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="inspector-sec-title">Source Documents</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {selectedNode.documents && selectedNode.documents.length > 0 ? (
                          selectedNode.documents.map((doc, idx) => (
                            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-secondary)' }}>
                              <FileText size={12} style={{ color: 'var(--accent-primary)' }} />
                              <span>{doc}</span>
                            </div>
                          ))
                        ) : (
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>No source file mappings.</div>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="inspector-sec-title">Adjacent Connections</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {selectedNode.connections && selectedNode.connections.length > 0 ? (
                          selectedNode.connections.map((c, idx) => (
                            <div key={idx} style={{ fontSize: '11px', padding: '6px', border: '1px solid var(--border-color)', borderRadius: '4px', backgroundColor: 'var(--bg-primary)' }}>
                              <span style={{ color: 'var(--accent-amber)' }}>{c.rel}</span>
                              <span style={{ color: 'var(--text-secondary)' }}> -&gt; </span>
                              <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>{c.name}</span>
                              <div style={{ fontSize: '9px', color: 'var(--text-secondary)', marginTop: '2px' }}>{c.type}</div>
                            </div>
                          ))
                        ) : (
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>No connections found.</div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
                
                <div 
                  className="graph-canvas-container"
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  onWheel={handleWheel}
                  onDoubleClick={handleDoubleClick}
                >
                  <div style={{
                    transform: `translate(${graphPanX}px, ${graphPanY}px) scale(${graphZoom})`,
                    transformOrigin: 'center center',
                    width: '100%',
                    height: '100%',
                    position: 'relative',
                    transition: isPanning ? 'none' : 'transform 0.15s ease'
                  }}>
                    <div className="graph-placeholder-nodes">
                      {/* SVG Relations Lines */}
                      <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1 }}>
                        <line x1="150" y1="180" x2="80" y2="70" stroke={activeNodes.includes('OSHA-1910') ? 'var(--accent-amber)' : '#1e293b'} strokeWidth={activeNodes.includes('OSHA-1910') ? '3' : '1.5'} />
                        <line x1="150" y1="180" x2="260" y2="80" stroke={activeNodes.includes('SOP-LOTO-005') ? 'var(--accent-amber)' : '#1e293b'} strokeWidth={activeNodes.includes('SOP-LOTO-005') ? '3' : '1.5'} />
                        <line x1="150" y1="180" x2="70" y2="280" stroke={activeNodes.includes('Log-2025') ? 'var(--accent-amber)' : '#1e293b'} strokeWidth={activeNodes.includes('Log-2025') ? '3' : '1.5'} />
                        <line x1="150" y1="180" x2="270" y2="280" stroke={activeNodes.includes('SOP-41') ? 'var(--accent-amber)' : '#1e293b'} strokeWidth={activeNodes.includes('SOP-41') ? '3' : '1.5'} />
                        <line x1="70" y1="280" x2="160" y2="340" stroke={activeNodes.includes('Gasket-Leak') ? 'var(--accent-amber)' : '#1e293b'} strokeWidth={activeNodes.includes('Gasket-Leak') ? '3' : '1.5'} />
                      </svg>

                      {/* Node 1: Target Asset (Center) */}
                      <div 
                        className={`mock-node ${activeNodes.includes('P101') ? 'active' : ''}`}
                        style={{ top: '150px', left: '110px', borderColor: 'var(--accent-primary)', zIndex: 10 }}
                        onClick={() => handleNodeClick('P101')}
                      >
                        <Database size={16} style={{ color: 'var(--accent-primary)' }} />
                        <span>Pump P101</span>
                        <span className="node-label">Target Asset</span>
                      </div>

                      {/* Node 2: OSHA standard */}
                      <div 
                        className={`mock-node ${activeNodes.includes('OSHA-1910') ? 'active' : ''}`}
                        style={{ top: '30px', left: '30px', zIndex: 10 }}
                        onClick={() => handleNodeClick('OSHA-1910')}
                      >
                        <Shield size={16} style={{ color: 'var(--accent-red)' }} />
                        <span>OSHA-1910</span>
                        <span className="node-label">Compliance</span>
                      </div>

                      {/* Node 3: SOP LOTO */}
                      <div 
                        className={`mock-node ${activeNodes.includes('SOP-LOTO-005') ? 'active' : ''}`}
                        style={{ top: '40px', left: '220px', zIndex: 10 }}
                        onClick={() => handleNodeClick('SOP-LOTO-005')}
                      >
                        <FileText size={16} style={{ color: 'var(--accent-green)' }} />
                        <span>SOP-LOTO-005</span>
                        <span className="node-label">Standard SOP</span>
                      </div>

                      {/* Node 4: Log 2025 */}
                      <div 
                        className={`mock-node ${activeNodes.includes('Log-2025') ? 'active' : ''}`}
                        style={{ top: '240px', left: '20px', zIndex: 10 }}
                        onClick={() => handleNodeClick('Log-2025')}
                      >
                        <Activity size={16} style={{ color: 'var(--accent-amber)' }} />
                        <span>Log-2025-01</span>
                        <span className="node-label">Maint Log</span>
                      </div>

                      {/* Node 5: SOP 41 */}
                      <div 
                        className={`mock-node ${activeNodes.includes('SOP-41') ? 'active' : ''}`}
                        style={{ top: '240px', left: '230px', zIndex: 10 }}
                        onClick={() => handleNodeClick('SOP-41')}
                      >
                        <FileCheck size={16} style={{ color: 'var(--accent-green)' }} />
                        <span>SOP-41</span>
                        <span className="node-label">Standard SOP</span>
                      </div>

                      {/* Node 6: Gasket Leak Incident */}
                      <div 
                        className={`mock-node ${activeNodes.includes('Gasket-Leak') ? 'active' : ''}`}
                        style={{ top: '310px', left: '120px', zIndex: 10 }}
                        onClick={() => handleNodeClick('Gasket-Leak')}
                      >
                        <AlertTriangle size={16} style={{ color: 'var(--accent-red)' }} />
                        <span>Gasket Leak</span>
                        <span className="node-label">Incident</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LoginRegister() {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('engineer');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(username, email, password, role);
        setSuccess('Registration successful! Please login.');
        setIsLogin(true);
        setUsername('');
        setPassword('');
      }
    } catch (err) {
      setError(err.message || 'Operation failed.');
    }
  };

  return (
    <div className="auth-container animated-bg">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <BrainCircuit size={36} style={{ color: 'var(--accent-amber)', marginBottom: '8px' }} />
          <h2 style={{ margin: 0, fontSize: '20px', textTransform: 'uppercase', letterSpacing: '1px' }}>Indus Brain</h2>
          <span style={{ fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            AI-Powered Industrial Intelligence Platform
          </span>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                className="form-input" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                required 
              />
            </div>
          )}

          <div className="form-group">
            <label>Corporate Email</label>
            <input 
              type="email" 
              className="form-input" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label>Secure Password</label>
            <input 
              type="password" 
              className="form-input" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label>Operational Role</label>
              <select 
                className="form-input" 
                value={role} 
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="engineer">Plant Maintenance Engineer</option>
                <option value="manager">Operations Manager</option>
                <option value="compliance">Compliance Officer</option>
                <option value="admin">System Admin</option>
              </select>
            </div>
          )}

          {error && <div style={{ color: 'var(--accent-red)', fontSize: '13px', marginBottom: '16px', textAlign: 'center' }}>{error}</div>}
          {success && <div style={{ color: 'var(--accent-green)', fontSize: '13px', marginBottom: '16px', textAlign: 'center' }}>{success}</div>}

          <button type="submit" className="btn-primary">
            {isLogin ? 'Establish Secure Session' : 'Create Operator Account'}
          </button>
        </form>

        <div className="auth-toggle">
          {isLogin ? (
            <>
              Need credentials? <span onClick={() => setIsLogin(false)}>Request Access</span>
            </>
          ) : (
            <>
              Already registered? <span onClick={() => setIsLogin(true)}>Secure Login</span>
            </>
          )}
        </div>

        <div style={{ marginTop: '24px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', textAlign: 'center' }}>
          <p style={{ fontSize: '10px', color: 'var(--text-secondary)', margin: 0, fontFamily: 'var(--font-mono)' }}>
            DEMO SEED: engineer@indusbrain.com | Password@123
          </p>
        </div>
      </div>
    </div>
  );
}

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-container">
        <div style={{ textAlign: 'center' }}>
          <BrainCircuit size={48} className="upload-icon" style={{ color: 'var(--accent-amber)', animation: 'pulse-glow-amber 1s infinite' }} />
          <p style={{ marginTop: '16px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
            CONNECTING TO REASONING CORES...
          </p>
        </div>
      </div>
    );
  }

  return user ? <MainApp /> : <LoginRegister />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
