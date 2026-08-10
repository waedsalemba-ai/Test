import React, { useState } from 'react';
import { Terminal, Copy, Check, Play, Code2, ExternalLink } from 'lucide-react';

export function ApiDocsView() {
  const [selectedEndpoint, setSelectedEndpoint] = useState<'scan' | 'get_scan' | 'get_bugs' | 'remediate' | 'generate_tests' | 'heal_tests'>('scan');
  const [requestBody, setRequestBody] = useState<string>(
    JSON.stringify(
      {
        target: {
          type: 'url',
          value: 'http://localhost:3000',
        },
        engines: ['e2e', 'api', 'security', 'static_analysis'],
        ai_config: {
          exploration_depth: 'deep',
          auto_remediate: true,
          generate_tests: true,
        },
      },
      null,
      2
    )
  );
  const [responseJson, setResponseJson] = useState<string>('// Click "Send API Request" to test endpoint live');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  const endpoints = [
    {
      id: 'scan',
      method: 'POST',
      path: '/v1/scan',
      title: 'Start a new multi-engine scan',
      defaultBody: {
        target: { type: 'url', value: 'http://localhost:3000' },
        engines: ['e2e', 'api', 'security', 'static_analysis'],
        ai_config: { exploration_depth: 'deep', auto_remediate: true },
      },
    },
    {
      id: 'get_scan',
      method: 'GET',
      path: '/v1/scan/scan-001',
      title: 'Get scan status and progress',
      defaultBody: null,
    },
    {
      id: 'get_bugs',
      method: 'GET',
      path: '/v1/scan/scan-001/bugs',
      title: 'List discovered bugs for scan',
      defaultBody: null,
    },
    {
      id: 'remediate',
      method: 'POST',
      path: '/v1/scan/scan-001/bugs/BUG-2026-0847/remediate',
      title: 'Generate auto-remediation patch & PR',
      defaultBody: { create_pr: true },
    },
    {
      id: 'generate_tests',
      method: 'POST',
      path: '/v1/tests/generate',
      title: 'Generate tests from natural language description',
      defaultBody: {
        prompt: 'Verify discount coupon application during checkout',
        framework: 'playwright',
        language: 'typescript',
      },
    },
    {
      id: 'heal_tests',
      method: 'POST',
      path: '/v1/tests/heal',
      title: 'Heal broken test selector automatically',
      defaultBody: {
        testId: 'test-1',
        brokenSelector: '#checkout-nav-link',
      },
    },
  ];

  const currentEp = endpoints.find((e) => e.id === selectedEndpoint) || endpoints[0];

  const handleSelectEndpoint = (id: typeof selectedEndpoint) => {
    setSelectedEndpoint(id);
    const ep = endpoints.find((e) => e.id === id);
    if (ep?.defaultBody) {
      setRequestBody(JSON.stringify(ep.defaultBody, null, 2));
    } else {
      setRequestBody('');
    }
    setResponseJson('// Click "Send API Request" to test endpoint live');
  };

  const handleSendRequest = async () => {
    setIsLoading(true);
    setResponseJson('Executing request to local Express server...');

    let url = `/api${currentEp.path}`;
    let options: RequestInit = {
      method: currentEp.method,
      headers: { 'Content-Type': 'application/json' },
    };

    if (currentEp.method === 'POST' && requestBody) {
      options.body = requestBody;
    }

    try {
      const res = await fetch(url, options);
      const data = await res.json();
      setResponseJson(JSON.stringify(data, null, 2));
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setResponseJson(JSON.stringify({ error: errorMessage || 'Request failed' }, null, 2));
    } finally {
      setIsLoading(false);
    }
  };

  const curlCommand = `curl -X ${currentEp.method} http://localhost:3000/api${currentEp.path} \\
  -H "Content-Type: application/json" ${
    currentEp.method === 'POST' && requestBody ? `\\\n  -d '${requestBody.replace(/\n/g, '')}'` : ''
  }`;

  const handleCopyCurl = () => {
    navigator.clipboard.writeText(curlCommand);
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#161922] border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-bold text-white">9. API Specification & Live Interactive Playground</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Test Omnitest REST API endpoints directly against the backend server with live execution and JSON validation.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Endpoint Selector */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            API Endpoints
          </h3>

          <div className="space-y-2">
            {endpoints.map((ep) => {
              const isSelected = ep.id === selectedEndpoint;
              return (
                <div
                  key={ep.id}
                  onClick={() => handleSelectEndpoint(ep.id as typeof selectedEndpoint)}
                  className={`p-3 rounded-xl border transition cursor-pointer space-y-1 ${
                    isSelected
                      ? 'bg-[#111318] border-blue-500 shadow-lg shadow-blue-500/10'
                      : 'bg-[#161922] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        ep.method === 'POST'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      }`}
                    >
                      {ep.method}
                    </span>
                    <span className="font-mono text-xs text-white font-semibold truncate">{ep.path}</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{ep.title}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Request & Response Console */}
        <div className="lg:col-span-8 bg-[#161922] border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <span
                className={`px-2.5 py-1 rounded text-xs font-mono font-bold ${
                  currentEp.method === 'POST'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                }`}
              >
                {currentEp.method}
              </span>
              <span className="font-mono text-sm text-white font-bold">/api{currentEp.path}</span>
            </div>

            <button
              onClick={handleSendRequest}
              disabled={isLoading}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white transition flex items-center gap-2 shadow-lg shadow-purple-500/20 disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {isLoading ? 'Executing...' : 'Send API Request'}
            </button>
          </div>

          {/* cURL Display */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>cURL Representation</span>
              <button
                onClick={handleCopyCurl}
                className="text-slate-400 hover:text-white transition flex items-center gap-1"
              >
                {copiedCurl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                Copy cURL
              </button>
            </div>
            <pre className="font-mono text-[11px] bg-slate-950 text-purple-300 p-3 rounded-lg border border-slate-800 overflow-x-auto whitespace-pre-wrap">
              {curlCommand}
            </pre>
          </div>

          {/* Request Body (If POST) */}
          {currentEp.method === 'POST' && (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 block">JSON Request Body:</label>
              <textarea
                value={requestBody}
                onChange={(e) => setRequestBody(e.target.value)}
                rows={6}
                className="w-full font-mono text-xs bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-purple-500"
              ></textarea>
            </div>
          )}

          {/* Response JSON */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400 block">Response Output:</span>
            <pre className="font-mono text-xs bg-slate-950 text-emerald-400 p-4 rounded-xl border border-slate-800 overflow-x-auto min-h-[160px] whitespace-pre-wrap">
              {responseJson}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
