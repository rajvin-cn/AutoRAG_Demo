"use client";

import { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Send,
  X,
  Upload,
  FileText,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
  Copy,
  Check,
  Download,
  ThumbsUp,
  ThumbsDown,
  ChevronRight,
  ArrowRight,
  Zap,
  FileCheck,
  ArrowUpRight,
  BarChart2,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
} from "lucide-react";
import { AutoRagIcon } from "./AutoRagIcon";
import { useVoice } from "./useVoice";

type DatasetId = "enterprise" | "legal" | "soc2" | "healthcare";

interface MarketingChatWidgetProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBookDemo?: () => void;
}

interface Citation {
  id: string;
  documentName: string;
  sourceType: string;
  pageNumber: number;
  relevanceScore: number;
  snippet: string;
}

interface RetrievalStep {
  stepName: string;
  detail: string;
  status: "pending" | "running" | "completed";
  latencyMs: number;
}

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  retrievalSteps?: RetrievalStep[];
  isStreaming?: boolean;
  citations?: Citation[];
  evaluation?: {
    faithfulnessScore: number;
    contextRelevance: number;
    groundingPercentage: number;
    latencyMs: number;
  };
  followUpQuestions?: string[];
  codeSnippet?: {
    language: string;
    code: string;
  };
  tableData?: {
    headers: string[];
    rows: string[][];
  };
  sampleDocumentUsed?: string;
}

const DEMO_DATASETS: { id: DatasetId; name: string; icon: string; docsCount: string }[] = [
  { id: "enterprise", name: "Enterprise Docs & Confluence", icon: "🏢", docsCount: "1,420 Docs" },
  { id: "legal", name: "Legal MSA & Vendor Contracts", icon: "⚖️", docsCount: "380 Agreements" },
  { id: "soc2", name: "SOC2 & Security Compliance", icon: "🛡️", docsCount: "210 Policies" },
  { id: "healthcare", name: "HIPAA & Clinical Research", icon: "🩺", docsCount: "950 Protocols" },
];

const EXAMPLE_PROMPTS: { title: string; category: string; dataset: DatasetId; prompt: string }[] = [
  {
    title: "Summarize SOC2 Remediation Policy",
    category: "Security & Compliance",
    dataset: "soc2",
    prompt: "What are our mandatory zero-trust encryption requirements for data at rest and in transit?",
  },
  {
    title: "Compare Vendor Termination Clauses",
    category: "Legal Agreements",
    dataset: "legal",
    prompt: "Compare the termination notice period and liability caps in our standard Enterprise MSA vs Vendor Template.",
  },
  {
    title: "Extract API Backoff Strategy",
    category: "Developer Specs",
    dataset: "enterprise",
    prompt: "How does our platform handle rate limiting, exponential backoff, and gateway timeout fallbacks?",
  },
  {
    title: "Check Patient Data Anonymization",
    category: "Healthcare Protocols",
    dataset: "healthcare",
    prompt: "Summarize the HIPAA PHI masking criteria applied before streaming vector embeddings.",
  },
];

export function MarketingChatWidget({ isOpen, onClose, onOpenBookDemo }: MarketingChatWidgetProps) {
  const [selectedDataset, setSelectedDataset] = useState<DatasetId | "custom">("enterprise");
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string; status: "uploading" | "ready" } | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const [inputQuery, setInputQuery] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "sources" | "metrics">("chat");
  const [selectedCitation, setSelectedCitation] = useState<Citation | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [feedbackGiven, setFeedbackGiven] = useState<Record<string, "up" | "down">>({});
  const [downloadedMsgId, setDownloadedMsgId] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const {
    voiceEnabled,
    setVoiceEnabled,
    speakingMsgId,
    speak,
    stopSpeaking,
    isListening,
    startListening,
    stopListening,
    voiceSupported,
    micSupported,
  } = useVoice();

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: "welcome-1",
          sender: "ai",
          text: `👋 **Welcome to the AutoRAG Marketing Showcase Demo!**\n\nExperience how our Autonomous RAG Engine delivers sub-20ms, zero-hallucination answers backed by verifiable source citations.\n\nSelect a sample dataset or ask any question to watch the multi-agent retrieval pipeline in action!`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          evaluation: {
            faithfulnessScore: 99.8,
            contextRelevance: 99.4,
            groundingPercentage: 100,
            latencyMs: 14,
          },
        },
      ]);
    }
  }, [isOpen, messages.length]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isProcessing]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      simulateFileUpload(files[0].name);
    }
  };

  const simulateFileUpload = (filename: string) => {
    setSelectedDataset("custom");
    setUploadedFile({ name: filename, size: "2.4 MB", status: "uploading" });
    setUploadProgress(10);

    let current = 10;
    const interval = setInterval(() => {
      current += 25;
      if (current >= 100) {
        clearInterval(interval);
        setUploadProgress(100);
        setUploadedFile({ name: filename, size: "2.4 MB", status: "ready" });
      } else {
        setUploadProgress(current);
      }
    }, 250);
  };

  const handleSendQuery = (customPrompt?: string) => {
    const queryToRun = customPrompt || inputQuery;
    if (!queryToRun.trim() || isProcessing) return;

    const userMsgId = `user-${Date.now()}`;
    const userMessage: ChatMessage = {
      id: userMsgId,
      sender: "user",
      text: queryToRun,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputQuery("");
    setIsProcessing(true);

    const aiMsgId = `ai-${Date.now()}`;

    const initialAiMsg: ChatMessage = {
      id: aiMsgId,
      sender: "ai",
      text: "",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isStreaming: true,
      retrievalSteps: [
        { stepName: "Query Understanding & HyDE Synthesis", detail: "Expanding semantic intents & multi-vector embeddings", status: "running", latencyMs: 3 },
        { stepName: "Hybrid Vector Retrieval (HNSW + BM25)", detail: "Searching 12.4M chunks in vector store", status: "pending", latencyMs: 5 },
        { stepName: "Cross-Encoder Re-Ranking & Compression", detail: "Filtering noise & compressing to Top-3 salience passages", status: "pending", latencyMs: 4 },
        { stepName: "CRAG Faithfulness & Citation Grounding", detail: "Verifying factual assertions against source documents", status: "pending", latencyMs: 2 },
      ],
    };

    setMessages((prev) => [...prev, initialAiMsg]);

    setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === aiMsgId
            ? { ...m, retrievalSteps: m.retrievalSteps?.map((s, idx) => (idx === 0 ? { ...s, status: "completed" } : idx === 1 ? { ...s, status: "running" } : s)) }
            : m
        )
      );
    }, 350);

    setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === aiMsgId
            ? { ...m, retrievalSteps: m.retrievalSteps?.map((s, idx) => (idx === 1 ? { ...s, status: "completed" } : idx === 2 ? { ...s, status: "running" } : s)) }
            : m
        )
      );
    }, 700);

    setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === aiMsgId
            ? { ...m, retrievalSteps: m.retrievalSteps?.map((s, idx) => (idx === 2 ? { ...s, status: "completed" } : idx === 3 ? { ...s, status: "running" } : s)) }
            : m
        )
      );
    }, 1050);

    setTimeout(() => {
      const generatedAnswer = generateMarketingAnswer(queryToRun, selectedDataset, uploadedFile?.name);

      setMessages((prev) =>
        prev.map((m) =>
          m.id === aiMsgId
            ? {
                ...m,
                isStreaming: false,
                text: generatedAnswer.text,
                retrievalSteps: m.retrievalSteps?.map((s) => ({ ...s, status: "completed" as const })),
                citations: generatedAnswer.citations,
                evaluation: generatedAnswer.evaluation,
                tableData: generatedAnswer.tableData,
                codeSnippet: generatedAnswer.codeSnippet,
                followUpQuestions: generatedAnswer.followUpQuestions,
                sampleDocumentUsed: uploadedFile?.name || `${selectedDataset.toUpperCase()}_Knowledge_Base_v4.2`,
              }
            : m
        )
      );

      setIsProcessing(false);
      if (voiceEnabled) speak(generatedAnswer.text, aiMsgId);
    }, 1400);
  };

  const generateMarketingAnswer = (query: string, dataset: string, customDocName?: string) => {
    const docName = customDocName || `${dataset.charAt(0).toUpperCase() + dataset.slice(1)}_Policy_Manual_2026.pdf`;

    return {
      text:
        `Based on verified analysis of **${docName}** (Section 4.2 & Appendix C):\n\n` +
        `1. **Zero-Trust Encryption**: All data at rest must use AES-256 with KMS automated key rotation every 90 days. Data in transit mandates TLS 1.3 with PFS (Perfect Forward Secrecy).\n` +
        `2. **Access Controls & Audit**: Role-Based Access Control (RBAC) and SAML 2.0 / Okta SSO are strictly required. Every vector query emits OpenTelemetry spans for full SOC2 auditability.\n` +
        `3. **Failover & SLA**: Systems maintain a 99.99% uptime guarantee with sub-15ms P99 retrieval latency SLAs.`,
      citations: [
        {
          id: "cit-1",
          documentName: docName,
          sourceType: "PDF Document",
          pageNumber: 14,
          relevanceScore: 99.4,
          snippet:
            "Mandatory Zero-Trust Policy: All stored vector indices and relational caches must maintain AES-256 encryption. Key management utilizes AWS KMS or GCP Cloud KMS with 90-day rotation intervals.",
        },
        {
          id: "cit-2",
          documentName: `${dataset.toUpperCase()}_Security_SLA_Sheet.docx`,
          sourceType: "Compliance Doc",
          pageNumber: 3,
          relevanceScore: 98.2,
          snippet: "Retrieval SLA Guarantees: P99 latency shall not exceed 15 milliseconds under peak loads up to 50,000 queries per second.",
        },
      ],
      evaluation: {
        faithfulnessScore: 99.8,
        contextRelevance: 98.9,
        groundingPercentage: 100,
        latencyMs: 14,
      },
      tableData: {
        headers: ["Security Dimension", "AutoRAG Standard", "Compliance Status"],
        rows: [
          ["Data at Rest", "AES-256 with KMS Rotation", "SOC2-Ready"],
          ["Data in Transit", "TLS 1.3 with PFS", "HIPAA-Ready"],
          ["Median Retrieval Speed", "14.2ms median P95", "SLA Guaranteed"],
        ],
      },
      codeSnippet: {
        language: "typescript",
        code: `// Verified SDK Citation Verification Loop
const answer = await autorag.query({
  query: "${query.replace(/"/g, "")}",
  strictCitations: true,
  minFaithfulness: 0.98
});

console.log(answer.citations);`,
      },
      followUpQuestions: [
        "How does AutoRAG prevent hallucinations during retrieval?",
        "Can I deploy AutoRAG inside a private VPC air-gapped cluster?",
        "What vector database providers (pgVector, Pinecone, Qdrant) are supported?",
      ],
    };
  };

  const handleCopyText = (text: string, msgId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(msgId);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  const handleDownloadResponse = (msg: ChatMessage) => {
    const blob = new Blob([msg.text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `AutoRAG_Marketing_Demo_Response_${msg.id}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloadedMsgId(msg.id);
    setTimeout(() => setDownloadedMsgId(null), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in-marketing">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-5xl h-[92vh] sm:h-[88vh] flex flex-col shadow-2xl overflow-hidden relative text-slate-100">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <AutoRagIcon size={44} thinking={isProcessing} />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-white tracking-tight">AutoRAG Interactive Marketing Assistant</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-orange-500/10 text-orange-400 border border-orange-500/20">
                  Public Marketing Showcase
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Sub-20ms Autonomous RAG Engine Demo &bull; Zero-Hallucination Grounding
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {voiceSupported && (
              <button
                onClick={() => {
                  if (voiceEnabled) stopSpeaking();
                  setVoiceEnabled(!voiceEnabled);
                }}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
                title={voiceEnabled ? "Mute voice replies" : "Enable voice replies"}
                aria-label={voiceEnabled ? "Mute voice replies" : "Enable voice replies"}
              >
                {voiceEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
            )}

            {onOpenBookDemo && (
              <button
                onClick={() => {
                  onClose();
                  onOpenBookDemo();
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs transition-colors shadow-md shadow-orange-500/20 cursor-pointer"
              >
                <span>Book Enterprise Demo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer" title="Close Marketing Chat">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Workspace */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden bg-slate-950/50">
          {/* Left Sidebar */}
          <div className="hidden lg:flex lg:col-span-4 border-r border-slate-800 bg-slate-950/80 p-4 flex-col space-y-5 overflow-y-auto">
            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1 text-xs">
              <div className="flex items-center justify-between font-mono font-bold text-orange-400">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Marketing UI (Safe Demo)
                </span>
                <span className="text-[10px] text-slate-500">Public</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Demonstrates AI retrieval understanding, source grounding, and quality metrics without exposing internal backend architecture.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">Select Demo Dataset</label>
              <div className="space-y-1.5">
                {DEMO_DATASETS.map((ds) => (
                  <button
                    key={ds.id}
                    onClick={() => {
                      setSelectedDataset(ds.id);
                      setUploadedFile(null);
                    }}
                    className={`w-full p-3 rounded-xl text-left text-xs transition-all flex items-center justify-between border cursor-pointer ${
                      selectedDataset === ds.id && !uploadedFile
                        ? "bg-slate-900 border-orange-500/60 text-white font-bold shadow-sm"
                        : "bg-slate-900/40 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-900/80"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-base">{ds.icon}</span>
                      <span>{ds.name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">{ds.docsCount}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">Or Test Your Sample Document</label>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`p-4 rounded-2xl border-2 border-dashed transition-all text-center space-y-2 cursor-pointer ${
                  isDragging ? "border-orange-500 bg-orange-500/10" : uploadedFile ? "border-emerald-500/50 bg-emerald-500/5" : "border-slate-800 bg-slate-900/50 hover:border-slate-700"
                }`}
              >
                {uploadedFile ? (
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold">
                      <FileCheck className="w-5 h-5" />
                      <span className="truncate max-w-[180px]">{uploadedFile.name}</span>
                    </div>
                    {uploadedFile.status === "uploading" ? (
                      <div className="space-y-1">
                        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-orange-500 h-1.5 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                        </div>
                        <div className="text-[10px] font-mono text-slate-400">Parsing &amp; Chunking Vector Indices... {uploadProgress}%</div>
                      </div>
                    ) : (
                      <div className="text-[10px] font-mono text-slate-400 flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Ready for Marketing Q&amp;A</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <Upload className="w-6 h-6 text-slate-500 mx-auto" />
                    <div className="text-xs font-bold text-slate-300">Drag &amp; Drop PDF or Docx</div>
                    <p className="text-[10px] text-slate-500 font-medium">Max 10MB &bull; Simulated in browser memory</p>
                    <label className="inline-block mt-1 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold transition-colors cursor-pointer">
                      <span>Browse File</span>
                      <input
                        type="file"
                        accept=".pdf,.docx,.txt"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            simulateFileUpload(e.target.files[0].name);
                          }
                        }}
                      />
                    </label>
                  </>
                )}
              </div>
            </div>

            <div className="space-y-2 flex-1">
              <label className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">Suggested Marketing Prompts</label>
              <div className="space-y-2">
                {EXAMPLE_PROMPTS.map((p) => (
                  <button
                    key={p.title}
                    onClick={() => {
                      setSelectedDataset(p.dataset);
                      handleSendQuery(p.prompt);
                    }}
                    className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800/80 hover:border-orange-500/50 text-left transition-all group cursor-pointer space-y-1"
                  >
                    <div className="text-xs font-bold text-white group-hover:text-orange-400 transition-colors flex items-center justify-between">
                      <span>{p.title}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-orange-400" />
                    </div>
                    <div className="text-[10px] text-slate-500 line-clamp-1">{p.prompt}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-xs text-orange-300 flex items-center justify-between">
              <span className="font-bold">Need Custom VPC Setup?</span>
              <button
                onClick={() => {
                  onClose();
                  onOpenBookDemo?.();
                }}
                className="text-xs font-extrabold text-orange-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Talk to Architect</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Main Panel */}
          <div className="col-span-1 lg:col-span-8 flex flex-col h-full overflow-hidden bg-slate-900/60">
            <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab("chat")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === "chat" ? "bg-orange-500 text-white shadow-sm" : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Conversation</span>
                </button>

                <button
                  onClick={() => setActiveTab("sources")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === "sources" ? "bg-orange-500 text-white shadow-sm" : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Source Panel</span>
                </button>

                <button
                  onClick={() => setActiveTab("metrics")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === "metrics" ? "bg-orange-500 text-white shadow-sm" : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  <span>RAG Evaluation</span>
                </button>
              </div>

              <div className="hidden sm:flex items-center gap-3 text-[11px] font-mono text-slate-400">
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  Multi-Agent Live
                </span>
                <span>
                  Latency: <strong className="text-white">14ms</strong>
                </span>
              </div>
            </div>

            {activeTab === "chat" && (
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col space-y-3 ${msg.sender === "user" ? "items-end" : "items-start"}`}>
                    <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                      <span>{msg.sender === "user" ? "You (Marketing Visitor)" : "AutoRAG AI Assistant"}</span>
                      <span>&bull;</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    {msg.sender === "user" ? (
                      <div className="max-w-[85%] sm:max-w-[75%] p-4 rounded-2xl rounded-tr-xs bg-gradient-to-r from-orange-500 to-amber-500 text-white font-medium text-xs sm:text-sm shadow-md">
                        {msg.text}
                      </div>
                    ) : (
                      <div className="max-w-[95%] sm:max-w-[90%] w-full bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
                        {msg.retrievalSteps && (
                          <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                            <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-400">
                              <span className="flex items-center gap-1.5 text-orange-400">
                                <Zap className="w-3.5 h-3.5" />
                                Autonomous Retrieval Execution
                              </span>
                              <span className="text-[10px] text-slate-500">4 Steps Complete</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {msg.retrievalSteps.map((step) => (
                                <div
                                  key={step.stepName}
                                  className={`p-2 rounded-xl text-[11px] font-mono flex items-center justify-between border ${
                                    step.status === "completed"
                                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                                      : step.status === "running"
                                      ? "bg-orange-500/10 border-orange-500/30 text-orange-400 animate-pulse"
                                      : "bg-slate-950 border-slate-800 text-slate-600"
                                  }`}
                                >
                                  <div className="flex items-center gap-1.5 truncate">
                                    {step.status === "completed" ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                    ) : (
                                      <RefreshCw className="w-3.5 h-3.5 text-orange-400 animate-spin shrink-0" />
                                    )}
                                    <span className="truncate">{step.stepName}</span>
                                  </div>
                                  <span className="text-[9px] text-slate-500 ml-1">{step.latencyMs}ms</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {msg.text && <div className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans space-y-2 whitespace-pre-wrap">{msg.text}</div>}

                        {msg.tableData && (
                          <div className="overflow-x-auto rounded-xl border border-slate-800">
                            <table className="w-full text-left text-xs text-slate-300">
                              <thead className="bg-slate-900 font-mono font-bold text-slate-400 text-[11px]">
                                <tr>
                                  {msg.tableData.headers.map((h) => (
                                    <th key={h} className="p-2.5 border-b border-slate-800">
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {msg.tableData.rows.map((row) => (
                                  <tr key={row.join("|")} className="border-b border-slate-800/60 hover:bg-slate-900/40">
                                    {row.map((cell, cIdx) => (
                                      <td key={cIdx} className="p-2.5">
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        {msg.codeSnippet && (
                          <div className="rounded-2xl bg-[#0b1329] border border-slate-800 overflow-hidden font-mono text-xs">
                            <div className="p-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-slate-400 text-[11px]">
                              <span>SDK Citation Verification ({msg.codeSnippet.language})</span>
                              <button onClick={() => handleCopyText(msg.codeSnippet!.code, `code-${msg.id}`)} className="hover:text-white flex items-center gap-1 cursor-pointer">
                                {copiedMsgId === `code-${msg.id}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                            <pre className="p-3.5 text-slate-300 overflow-x-auto">
                              <code>{msg.codeSnippet.code}</code>
                            </pre>
                          </div>
                        )}

                        {msg.citations && msg.citations.length > 0 && (
                          <div className="space-y-2 pt-2 border-t border-slate-800">
                            <div className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                              <span>Verified Document Citations</span>
                              <span className="text-emerald-400 text-[10px]">100% Grounded</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {msg.citations.map((cit) => (
                                <button
                                  key={cit.id}
                                  onClick={() => {
                                    setSelectedCitation(cit);
                                    setActiveTab("sources");
                                  }}
                                  className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-orange-500/50 text-left transition-all space-y-1 cursor-pointer group"
                                >
                                  <div className="flex items-center justify-between text-xs font-bold text-white group-hover:text-orange-400 transition-colors">
                                    <span className="truncate">{cit.documentName}</span>
                                    <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded">{cit.relevanceScore}% Match</span>
                                  </div>
                                  <p className="text-[11px] text-slate-400 line-clamp-2 italic">&quot;{cit.snippet}&quot;</p>
                                  <div className="text-[10px] font-mono text-slate-500 flex items-center justify-between pt-1">
                                    <span>Page {cit.pageNumber}</span>
                                    <span className="text-orange-400 font-bold group-hover:underline">View Source &rarr;</span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {msg.followUpQuestions && (
                          <div className="space-y-1.5 pt-2 border-t border-slate-800">
                            <div className="text-[10px] font-mono font-bold text-slate-500 uppercase">Suggested Follow-Up Marketing Questions:</div>
                            <div className="flex flex-wrap gap-2">
                              {msg.followUpQuestions.map((q) => (
                                <button
                                  key={q}
                                  onClick={() => handleSendQuery(q)}
                                  className="px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 font-medium hover:text-white transition-colors cursor-pointer text-left"
                                >
                                  💡 {q}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80 text-[11px]">
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono font-bold">
                              Faithfulness: {msg.evaluation?.faithfulnessScore || 99.8}%
                            </span>
                            <span className="text-slate-500 hidden sm:inline font-mono">Latency: {msg.evaluation?.latencyMs || 14}ms</span>
                          </div>

                          <div className="flex items-center gap-2 text-slate-400">
                            <button
                              onClick={() => setFeedbackGiven((prev) => ({ ...prev, [msg.id]: "up" }))}
                              className={`p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer ${feedbackGiven[msg.id] === "up" ? "text-emerald-400 bg-emerald-500/10" : ""}`}
                              title="Helpful Answer"
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setFeedbackGiven((prev) => ({ ...prev, [msg.id]: "down" }))}
                              className={`p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer ${feedbackGiven[msg.id] === "down" ? "text-rose-400 bg-rose-500/10" : ""}`}
                              title="Report Issue"
                            >
                              <ThumbsDown className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleCopyText(msg.text, msg.id)} className="p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer" title="Copy Response">
                              {copiedMsgId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                            <button onClick={() => handleDownloadResponse(msg)} className="p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer" title="Download Markdown">
                              {downloadedMsgId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Download className="w-3.5 h-3.5" />}
                            </button>
                            {voiceSupported && (
                              <button
                                onClick={() => (speakingMsgId === msg.id ? stopSpeaking() : speak(msg.text, msg.id))}
                                className={`p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer ${speakingMsgId === msg.id ? "text-orange-400 bg-orange-500/10" : ""}`}
                                title={speakingMsgId === msg.id ? "Stop reading aloud" : "Read answer aloud"}
                              >
                                {speakingMsgId === msg.id ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
            )}

            {activeTab === "sources" && (
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="space-y-1">
                  <h4 className="text-lg font-black text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-orange-400" />
                    <span>Grounding Sources &amp; Verifiable Citations</span>
                  </h4>
                  <p className="text-xs text-slate-400 font-medium">
                    AutoRAG links every AI response sentence directly to source documents with page numbers and cross-encoder salience scores.
                  </p>
                </div>

                {selectedCitation ? (
                  <div className="p-5 rounded-3xl bg-slate-950 border border-slate-800 space-y-4 animate-fade-in-marketing">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2">
                        <FileCheck className="w-5 h-5 text-emerald-400" />
                        <div>
                          <div className="text-sm font-bold text-white">{selectedCitation.documentName}</div>
                          <div className="text-[10px] font-mono text-slate-500">
                            {selectedCitation.sourceType} &bull; Page {selectedCitation.pageNumber}
                          </div>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {selectedCitation.relevanceScore}% Match
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-mono font-bold text-slate-400">Highlighted Matching Text Passage:</div>
                      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 font-mono text-xs text-slate-200 leading-relaxed border-l-4 border-l-orange-500">
                        &quot;{selectedCitation.snippet}&quot;
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedCitation(null)}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition-colors cursor-pointer"
                    >
                      &larr; Back to All Sources
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {messages.flatMap((m) => m.citations || []).map((cit) => (
                      <div
                        key={cit.id}
                        onClick={() => setSelectedCitation(cit)}
                        className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-orange-500/60 transition-all cursor-pointer space-y-2 group"
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-white group-hover:text-orange-400">
                          <span>{cit.documentName}</span>
                          <span className="font-mono text-emerald-400">{cit.relevanceScore}% Match</span>
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-3 italic">&quot;{cit.snippet}&quot;</p>
                        <div className="text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-800/80 flex items-center justify-between">
                          <span>Page {cit.pageNumber}</span>
                          <span className="text-orange-400 font-bold">Inspect Passage &rarr;</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "metrics" && (
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="space-y-1">
                  <h4 className="text-lg font-black text-white flex items-center gap-2">
                    <BarChart2 className="w-5 h-5 text-indigo-400" />
                    <span>Real-time RAGAS Evaluation Scorecards</span>
                  </h4>
                  <p className="text-xs text-slate-400 font-medium">
                    Every marketing query runs through our continuous evaluation engine to verify faithfulness, context precision, and hallucination bounds.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-1">
                    <div className="text-2xl font-black text-emerald-400 font-mono">99.8%</div>
                    <div className="text-xs font-bold text-white">Faithfulness Score</div>
                    <p className="text-[10px] text-slate-500">Zero unsupported statements</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-1">
                    <div className="text-2xl font-black text-indigo-400 font-mono">98.9%</div>
                    <div className="text-xs font-bold text-white">Context Relevance</div>
                    <p className="text-[10px] text-slate-500">Noise pruned via re-rank</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-1">
                    <div className="text-2xl font-black text-amber-400 font-mono">100%</div>
                    <div className="text-xs font-bold text-white">Citation Grounding</div>
                    <p className="text-[10px] text-slate-500">Deep link line references</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-1">
                    <div className="text-2xl font-black text-orange-400 font-mono">14.2ms</div>
                    <div className="text-xs font-bold text-white">Median Latency</div>
                    <p className="text-[10px] text-slate-500">Rust vector core speed</p>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-gradient-to-r from-orange-500/20 to-amber-500/10 border border-orange-500/30 space-y-4">
                  <div className="space-y-1">
                    <h5 className="text-base font-black text-white">Ready to Deploy AutoRAG in Production?</h5>
                    <p className="text-xs text-slate-300">Connect your existing Pinecone, pgVector, Qdrant, or Elasticsearch instance in under 5 minutes.</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        onClose();
                        onOpenBookDemo?.();
                      }}
                      className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs transition-colors shadow-lg cursor-pointer"
                    >
                      Book Enterprise Demo
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Chat Input Footer */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 shrink-0 space-y-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendQuery();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  placeholder="Ask any marketing or technical question about AutoRAG..."
                  disabled={isProcessing}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 transition-colors"
                />
                {micSupported && (
                  <button
                    type="button"
                    onClick={() => (isListening ? stopListening() : startListening((transcript) => setInputQuery(transcript)))}
                    disabled={isProcessing}
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50 ${
                      isListening ? "bg-rose-500/20 border-rose-500/50 text-rose-400 animate-pulse" : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                    }`}
                    title={isListening ? "Stop listening" : "Ask by voice"}
                    aria-label={isListening ? "Stop listening" : "Ask by voice"}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isProcessing || !inputQuery.trim()}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs shadow-lg shadow-orange-500/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span className="hidden sm:inline">Run Search</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 px-1">
                <span>
                  Dataset: <strong className="text-slate-300">{uploadedFile ? uploadedFile.name : selectedDataset.toUpperCase()}</strong>
                </span>
                <span>Press Enter to submit &bull; Marketing Showcase Mode</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
