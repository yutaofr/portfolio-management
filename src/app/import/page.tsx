"use client";

import { useState, useEffect } from "react";
import { UploadCloud, FileText, CheckCircle, AlertTriangle, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useRouter } from "next/navigation";

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [llmResult, setLlmResult] = useState<any>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    date: "",
    isin: "",
    qty: 0,
    price: 0,
    fees: 0,
    tx_id: "",
    currency: "EUR"
  });
  const [saveRule, setSaveRule] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setLlmResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
        alert("No file selected!");
        return;
    }
    console.log("Starting upload...", file.name);
    setAnalyzing(true);
    setLlmResult(null);
    
    const dataForm = new FormData();
    dataForm.append("file", file);

    try {
      console.log("Sending request to /api/upload");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: dataForm,
      });
      console.log("Response received", res.status);
      
      if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `Server Error: ${res.status}`);
      }

      const data = await res.json();
      console.log("Data parsed", data);
      
      if (data.llm_analysis) {
        setLlmResult(data.llm_analysis);
        // Pre-fill form from LLM data
        const val = data.llm_analysis.values || {};
        setFormData({
            date: val.date || new Date().toISOString().split('T')[0],
            isin: val.isin || "",
            qty: parseFloat(val.qty) || 0,
            price: parseFloat(val.price) || 0,
            fees: parseFloat(val.fees) || 0,
            tx_id: val.tx_id || `REF-${Math.floor(Math.random()*10000)}`, // Fallback if missing
            currency: val.currency || "EUR"
        });
      }
    } catch (e: any) {
      console.error("Upload Error:", e);
      alert(`Upload failed: ${e.message}`);
    } finally {
      setAnalyzing(false);
    }
  };

  const confirmImport = async () => {
      setIsSaving(true);
      try {
          // 1. Save Transaction
          const txRes = await fetch("/api/transactions", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                  id: formData.tx_id,
                  date: formData.date,
                  type: formData.qty > 0 ? "BUY" : "SELL", // Simple heuristic
                  isin: formData.isin,
                  qty: formData.qty,
                  price: formData.price,
                  fee: formData.fees,
                  tax: 0,
                  currency: formData.currency,
                  source_file: file?.name
              })
          });

          if (txRes.status === 409) {
              alert("Duplicate Transaction ID! Please change the ID.");
              setIsSaving(false);
              return;
          }

          if (!txRes.ok) throw new Error("Failed to save transaction");

          // 2. Save Rule (Optional)
          if (saveRule && llmResult?.regex_suggestions) {
             await fetch("/api/rules", {
                 method: "POST",
                 headers: { "Content-Type": "application/json" },
                 body: JSON.stringify({
                     id: `RULE-${formData.isin}-${Date.now()}`,
                     institution: llmResult.institution_name || "Unknown",
                     signature: "Manual Save",
                     field_map: llmResult.regex_suggestions
                 })
             });
          }

          alert("Transaction Imported Successfully!");
          router.push("/transactions");

      } catch (e: any) {
          alert(`Error: ${e.message}`);
      } finally {
          setIsSaving(false);
      }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight">Import Statements</h1>
        <p className="text-gray-500">Upload PDF statements from your bank (BoursoBank, Fortuneo, etc.)</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Left: Upload */}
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
                   <button onClick={() => setFile(null)}><X className="h-4 w-4 text-gray-500 hover:text-red-500"/></button>
               </div>
               <div className="flex gap-2">
                 <Button onClick={handleUpload} disabled={analyzing || !!llmResult}>
                   {analyzing ? "Analyzing..." : "Process File"}
                 </Button>
               </div>
               {analyzing && <p className="text-xs text-gray-500 mt-2 animate-pulse">Consulting Local LLM...</p>}
             </div>
           )}
        </Card>

        {/* Right: Review Form */}
        <Card className="p-6 bg-white shadow-sm min-h-[400px]">
           <h3 className="font-semibold mb-4 border-b pb-2">Review & Confirm</h3>
           
           {!llmResult ? (
               <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm">
                   <p>Upload a file to see extracted data here.</p>
               </div>
           ) : (
               <div className="space-y-4">
                   <div className="bg-green-50 text-green-800 p-3 rounded-md text-sm flex items-center gap-2">
                       <CheckCircle className="h-4 w-4" />
                       Data Extracted. Please verify before saving.
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-1">
                           <label className="text-xs font-medium text-gray-500">Date</label>
                           <input type="date" className="w-full p-2 border rounded-md text-sm" 
                               value={formData.date}
                               onChange={e => setFormData({...formData, date: e.target.value})}
                           />
                       </div>
                       <div className="space-y-1">
                           <label className="text-xs font-medium text-gray-500">Transaction ID</label>
                           <input type="text" className="w-full p-2 border rounded-md text-sm font-mono" 
                               value={formData.tx_id}
                               onChange={e => setFormData({...formData, tx_id: e.target.value})}
                           />
                       </div>
                       <div className="col-span-2 space-y-1">
                           <label className="text-xs font-medium text-gray-500">ISIN / Asset</label>
                           <input type="text" className="w-full p-2 border rounded-md text-sm" 
                               value={formData.isin}
                               onChange={e => setFormData({...formData, isin: e.target.value})}
                           />
                       </div>
                       <div className="space-y-1">
                           <label className="text-xs font-medium text-gray-500">Qty (- for Sell)</label>
                           <input type="number" step="any" className="w-full p-2 border rounded-md text-sm" 
                               value={formData.qty}
                               onChange={e => setFormData({...formData, qty: parseFloat(e.target.value)})}
                           />
                       </div>
                       <div className="space-y-1">
                           <label className="text-xs font-medium text-gray-500">Price</label>
                           <input type="number" step="0.01" className="w-full p-2 border rounded-md text-sm" 
                               value={formData.price}
                               onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})}
                           />
                       </div>
                       <div className="space-y-1">
                           <label className="text-xs font-medium text-gray-500">Fees</label>
                           <input type="number" step="0.01" className="w-full p-2 border rounded-md text-sm" 
                               value={formData.fees}
                               onChange={e => setFormData({...formData, fees: parseFloat(e.target.value)})}
                           />
                       </div>
                   </div>

                   {/* Rule Saving Option */}
                   {llmResult.regex_suggestions && (
                       <div className="flex items-center gap-2 mt-4 p-3 bg-gray-50 rounded-md">
                           <input type="checkbox" id="saveRule" checked={saveRule} onChange={e => setSaveRule(e.target.checked)} />
                           <label htmlFor="saveRule" className="text-sm cursor-pointer select-none">
                               Save LLM patterns as a Rule for {llmResult.institution_name || "this bank"}?
                           </label>
                       </div>
                   )}

                   <Button className="w-full mt-4 bg-green-600 hover:bg-green-700" onClick={confirmImport} disabled={isSaving}>
                       {isSaving ? "Saving..." : <><Save className="h-4 w-4 mr-2"/> Confirm & Add to Portfolio</>}
                   </Button>
               </div>
           )}
        </Card>
      </div>
    </div>
  );
}
