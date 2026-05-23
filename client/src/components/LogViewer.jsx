import React, { useState } from 'react';
import { Terminal, Trash2, Filter, Search, Download } from 'lucide-react';

export function LogViewer({ logs, onClearLogs }) {
  const [filterRole, setFilterRole] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Filtering logs
  const filteredLogs = logs.filter(log => {
    const matchesRole = filterRole === 'all' || log.role === filterRole;
    const matchesSearch = log.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          log.intent.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesRole && matchesSearch;
  });

  const downloadLogs = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", "swarconnect_voice_logs.json");
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e) {
      console.error('Failed to download logs JSON:', e);
    }
  };

  const getRoleColor = (role) => {
    return role === 'user' ? 'text-brand-cyan' : 'text-brand-coral';
  };

  const formatLogTime = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour12: false }) + `.${String(date.getMilliseconds()).padStart(3, '0')}`;
    } catch {
      return '';
    }
  };

  return (
    <div className="w-full glass-card rounded-2xl border-white/5 flex flex-col overflow-hidden max-h-[450px]">
      {/* Logger Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-white/5 bg-slate-950/20 shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-brand-coral" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Server Transaction Logs</span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Download Logs */}
          <button
            onClick={downloadLogs}
            disabled={logs.length === 0}
            className="p-1.5 rounded-lg bg-slate-900 border border-white/5 hover:border-white/10 text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-50"
            title="Download JSON Logs"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          
          {/* Clear Logs */}
          <button
            onClick={onClearLogs}
            className="p-1.5 rounded-lg bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 hover:border-red-800/40 text-red-400 hover:text-red-300 transition-all duration-200 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider"
            title="Clear persistent logs database"
          >
            <Trash2 className="w-3 h-3" />
            <span className="hidden sm:inline">Flush</span>
          </button>
        </div>
      </div>

      {/* Filters bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 px-4 py-2 border-b border-white/5 bg-slate-900/10 shrink-0">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search transcripts..."
            className="w-full pl-8 pr-3 py-1 bg-slate-950/40 border border-white/5 rounded-lg text-xs placeholder:text-slate-600 focus:outline-none focus:border-brand-coral/30"
          />
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1.5 self-end">
          <Filter className="w-3 h-3 text-slate-500 mr-1" />
          {['all', 'user', 'bot'].map((role) => (
            <button
              key={role}
              onClick={() => setFilterRole(role)}
              className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all duration-150 ${
                filterRole === role
                  ? 'bg-slate-800 text-slate-200 border border-white/10'
                  : 'text-slate-500 hover:text-slate-350 border border-transparent'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Terminal Display Viewport */}
      <div className="flex-1 overflow-y-auto p-4 bg-slate-950/60 font-mono text-xs leading-relaxed min-h-[150px]">
        {filteredLogs.length === 0 ? (
          <div className="text-slate-600 text-center py-8">
            {logs.length === 0 ? '-- SYSTEM READY: NO TRANSACTION RECORDS --' : '-- FILTERED SEARCH YIELDED ZERO RESULTS --'}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredLogs.map((log, idx) => (
              <div 
                key={idx}
                className="pb-2.5 border-b border-white/[0.03] last:border-b-0 flex flex-col gap-0.5"
              >
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span className="text-slate-600">[{formatLogTime(log.timestamp)}]</span>
                  <div className="flex gap-2">
                    <span className="uppercase font-bold tracking-widest text-[9px] bg-slate-900 border border-slate-800 px-1 py-0.25 rounded">
                      {log.intent}
                    </span>
                    <span className="text-slate-600 font-bold uppercase">
                      {log.language}
                    </span>
                  </div>
                </div>
                
                <div className="mt-1 flex items-start gap-1">
                  <span className={`capitalize font-bold shrink-0 ${getRoleColor(log.role)}`}>
                    {log.role === 'user' ? 'USR' : 'SYS'}:
                  </span>
                  <span className="text-slate-300 select-all pr-2">{log.text}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
export default LogViewer;
