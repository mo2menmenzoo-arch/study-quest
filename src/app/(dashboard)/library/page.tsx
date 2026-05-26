"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Upload, FileText, BookOpen, CheckCircle2, Loader2, AlertCircle, RefreshCw, XCircle, Trash2 } from "lucide-react";

interface DocumentItem {
  id: string;
  name: string;
  type: string;
  status: string;
  filename?: string;
  error?: string;
  createdAt: string;
}

export default function LibraryPage() {
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await fetch("/api/documents");
      const data = await res.json();
      if (data.success) {
        setDocuments(data.data);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  async function handleUpload(file: File) {
    setUploading(true);
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const validExts = ["pdf", "docx", "txt", "pptx"];

    if (!validExts.includes(ext)) {
      toast.error("Only PDF, DOCX, and TXT files are supported.");
      setUploading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        toast.success("Document uploaded! Processing...");
        fetchDocuments();
      } else {
        toast.error(data.error || "Upload failed");
      }
    } catch {
      toast.error("Upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(subjectId: string) {
    try {
      const res = await fetch("/api/documents", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectId }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Document deleted");
        fetchDocuments();
      } else {
        toast.error(data.error || "Delete failed");
      }
    } catch {
      toast.error("Failed to delete document");
    }
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case "ready": return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case "error": return <XCircle className="w-5 h-5 text-red-400" />;
      default: return <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />;
    }
  }

  function getStatusBadge(status: string) {
    switch (status) {
      case "ready": return <Badge size="sm" variant="success">Ready</Badge>;
      case "error": return <Badge size="sm" variant="danger">Error</Badge>;
      case "processing": return <Badge size="sm" variant="default">Processing</Badge>;
      default: return <Badge size="sm" variant="default">{status}</Badge>;
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Library</h1>
            <p className="text-sm text-slate-400">Upload your study materials</p>
          </div>
          <button
            onClick={fetchDocuments}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-all"
            title="Refresh"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </motion.div>

        {/* Upload Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <label className="block">
            <input
              type="file"
              accept=".pdf,.docx,.txt,.pptx"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUpload(file);
              }}
              className="hidden"
              disabled={uploading}
            />
            <div className="border-2 border-dashed border-slate-700/50 rounded-2xl p-12 text-center cursor-pointer hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all duration-300">
              {uploading ? (
                <Loader2 className="w-10 h-10 mx-auto mb-4 text-indigo-400 animate-spin" />
              ) : (
                <Upload className="w-10 h-10 mx-auto mb-4 text-slate-500" />
              )}
              <h3 className="text-lg font-semibold text-slate-200 mb-1">
                {uploading ? "Processing..." : "Upload Study Material"}
              </h3>
              <p className="text-sm text-slate-500 mb-2">PDF, DOCX, TXT supported</p>
              <Badge variant="info" size="sm">AI will transform this into a game world</Badge>
            </div>
          </label>
        </motion.div>

        {/* Recent Documents */}
        <div>
          <h2 className="text-lg font-semibold text-slate-200 mb-3">Your Documents</h2>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-12 text-slate-600">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No documents uploaded yet</p>
              <p className="text-xs text-slate-700 mt-1">Upload a PDF to begin your adventure</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {documents.map((doc, i) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className={`p-4 ${doc.status === "error" ? "border-red-800/40" : ""}`}>
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        doc.status === "error" ? "bg-red-500/20 border-red-500/30" :
                        doc.status === "ready" ? "bg-green-500/20 border-green-500/30" :
                        "bg-indigo-500/20 border-indigo-500/30"
                      } border`}>
                        {doc.status === "error" ? (
                          <AlertCircle className="w-5 h-5 text-red-400" />
                        ) : (
                          <FileText className={`w-5 h-5 ${
                            doc.status === "ready" ? "text-green-400" : "text-indigo-400"
                          }`} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-200 truncate">{doc.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {getStatusBadge(doc.status)}
                          <span className="text-xs text-slate-500">.{doc.type}</span>
                        </div>
                        {doc.status === "error" && doc.error && (
                          <p className="text-xs text-red-400 mt-1 truncate">{doc.error}</p>
                        )}
                      </div>
                      {getStatusIcon(doc.status)}
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
