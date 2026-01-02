"use client";

import { useState } from "react";
import { UploadCloud, FileText, CheckCircle, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setAnalyzing(true);
    
    // Create FormData
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      console.error(e);
      alert("Upload failed");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight">Import Statements</h1>
        <p className="text-gray-500">Upload PDF statements from your bank (BoursoBank, Fortuneo, etc.)</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Upload Area */}
        <Card className="p-8 border-dashed border-2 flex flex-col items-center justify-center min-h-[300px] bg-gray-50/50">
           <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center mb-4 text-blue-600">
               <UploadCloud className="h-8 w-8" />
           </div>
           
           {!file ? (
             <>
               <label htmlFor="file-upload" className="cursor-pointer text-center">
                  <span className="mt-2 block text-sm font-semibold text-gray-900">Click to upload PDF</span>
                  <input id="file-upload" name="file-upload" type="file" accept=".pdf" className="sr-only" onChange={handleFileChange} />
               </label>
               <p className="text-xs text-gray-500 mt-2">PDF files up to 10MB</p>
             </>
           ) : (
             <div className="flex flex-col items-center">
               <div className="flex items-center gap-2 mb-4 p-3 bg-white border rounded-md">
                   <FileText className="h-5 w-5 text-gray-400" />
                   <span className="text-sm font-medium">{file.name}</span>
               </div>
               <div className="flex gap-2">
                 <Button onClick={handleUpload} disabled={analyzing}>
                   {analyzing ? "Analyzing..." : "Process File"}
                 </Button>
                 <Button variant="outline" onClick={() => { setFile(null); setResult(null); }}>
                   Cancel
                 </Button>
               </div>
             </div>
           )}
        </Card>

        {/* Results Area */}
        <Card className="p-6 bg-white min-h-[300px]">
           <h3 className="font-semibold mb-4">Analysis Result</h3>
           
           {!result && !analyzing && (
               <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm">
                   <p>Results will appear here</p>
               </div>
           )}

           {analyzing && (
               <div className="flex flex-col items-center justify-center h-full space-y-4">
                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                   <p className="text-sm text-gray-500">Sending to Local LLM (Qwen2-VL)...</p>
               </div>
           )}

           {result && (
               <div className="space-y-4 text-sm">
                   <div className={`p-3 rounded-md border ${result.llm_analysis ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200'}`}>
                       <div className="flex items-center gap-2">
                           <CheckCircle className="h-4 w-4" />
                           <span className="font-medium">Extraction Complete</span>
                       </div>
                   </div>
                   
                   <div className="prose prose-sm max-w-none">
                       <pre className="bg-gray-100 p-4 rounded-md overflow-auto max-h-[200px] text-xs">
                           {JSON.stringify(result.llm_analysis, null, 2)}
                       </pre>
                   </div>
                   
                   <Button className="w-full">
                       Confirm & Save Transactions
                   </Button>
               </div>
           )}
        </Card>
      </div>
    </div>
  );
}
