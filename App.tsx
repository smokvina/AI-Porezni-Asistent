import React, { useState, useCallback } from 'react';
import { InputForm } from './components/InputForm';
import { ResultsDisplay } from './components/ResultsDisplay';
import { Header } from './components/Header';
import type { FormData, AnalysisResult, PdvFormData, PdvSFormData } from './types';
import { analyzeInvoice } from './services/geminiService';
import { generatePdvFormData } from './utils/pdvFormHelper';
import { generatePdvSFormData } from './utils/pdvSFormHelper';

const App: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({ taxBase: '', oib: '', period: '', taxpayerName: '' });
  const [results, setResults] = useState<AnalysisResult[] | null>(null);
  const [pdvFormsData, setPdvFormsData] = useState<PdvFormData[]>([]);
  const [pdvSFormsData, setPdvSFormsData] = useState<PdvSFormData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [invoiceFilePreviews, setInvoiceFilePreviews] = useState<{ url: string; type: string; name: string }[]>([]);
  const [error, setError] = useState<string>('');
  const [info, setInfo] = useState<string>('');

  const clearState = () => {
    setError('');
    setInfo('');
    setResults(null);
    setPdvFormsData([]);
    setPdvSFormsData([]);
    setInvoiceFilePreviews([]);
  };

  const processResults = (newResults: AnalysisResult[]) => {
    setResults(newResults);
    setPdvFormsData(newResults.map(res => generatePdvFormData(res)));
    setPdvSFormsData(newResults.map(res => generatePdvSFormData(res)));
  }

  const handleCalculate = useCallback((data: FormData) => {
    clearState();
    const taxBase = parseFloat(data.taxBase);
    const oib = data.oib;
    const period = data.period;
    const taxpayerName = data.taxpayerName;

    if (isNaN(taxBase) || taxBase <= 0 || !taxpayerName.trim() || !oib.match(/^\d{11}$/) || !period.match(/^(0[1-9]|1[0-2])\/\d{4}$/)) {
      setError('Molimo unesite ispravne podatke. Provjerite jesu li sva polja popunjena.');
      return;
    }

    const calculatedVat = taxBase * 0.25;
    const newResults: AnalysisResult[] = [{
      taxBase,
      vatAmount: calculatedVat,
      totalCost: taxBase + calculatedVat,
      oib,
      period,
      taxpayerName,
      supplierName: 'Booking.com B.V.',
      supplierVatId: 'NL805734958B01',
      supplierCountry: 'NL',
    }];
    processResults(newResults);
  }, []);
  
  const handleAnalyzeMultipleInvoices = useCallback(async (files: FileList) => {
    clearState();
    setIsLoading(true);

    const newPreviews: { url: string; type: string; name: string }[] = [];
    const analysisPromises = Array.from(files).map(file => {
        return new Promise<{ url: string, type: string, name: string }>((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve({ url: reader.result as string, type: file.type, name: file.name });
            reader.onerror = reject;
        }).then(preview => {
            newPreviews.push(preview);
            const base64Data = preview.url.split(',')[1];
            if (!base64Data) throw new Error(`Could not read file: ${file.name}`);
            return analyzeInvoice(base64Data, preview.type).then(result => ({...result, fileName: file.name}));
        });
    });

    setInvoiceFilePreviews(newPreviews);
    const settledResults = await Promise.allSettled(analysisPromises);
    
    const successfulResults: AnalysisResult[] = [];
    const failedFiles: string[] = [];

    settledResults.forEach(res => {
        if (res.status === 'fulfilled' && res.value) {
            const { taxBase, oib, period, supplierName, supplierVatId, supplierCountry, taxpayerName, fileName } = res.value;
            if (taxBase && oib && period && supplierName && supplierVatId && supplierCountry && taxpayerName) {
                const calculatedVat = taxBase * 0.25;
                successfulResults.push({
                    taxBase,
                    vatAmount: calculatedVat,
                    totalCost: taxBase + calculatedVat,
                    oib,
                    period,
                    supplierName,
                    supplierVatId,
                    supplierCountry,
                    taxpayerName,
                });
            } else {
                failedFiles.push(fileName || 'Unknown file');
            }
        } else if (res.status === 'rejected') {
            console.error("Analysis failed for one of the files:", res.reason);
        }
    });

    if (successfulResults.length > 0) {
        processResults(successfulResults);
        setInfo(`Uspješno obrađeno ${successfulResults.length} od ${files.length} računa.`);
         if (failedFiles.length > 0) {
            setError(`Nije uspjela obrada za ${failedFiles.length} računa: ${failedFiles.join(', ')}. Molimo provjerite jesu li datoteke ispravne.`);
        }
        setFormData({
            taxBase: successfulResults[0].taxBase.toString(),
            oib: successfulResults[0].oib,
            period: successfulResults[0].period,
            taxpayerName: successfulResults[0].taxpayerName,
        });
    } else {
        setError(`Nije uspjela analiza niti jednog računa. Molimo provjerite datoteke i pokušajte ponovo.`);
        setInvoiceFilePreviews([]);
    }

    setIsLoading(false);
  }, []);
  
  const handlePdvSFormChange = (index: number, field: keyof PdvSFormData['podaci_poreznog_obveznika'] | keyof PdvSFormData['izjava_i_potpis'], value: string) => {
    setPdvSFormsData(prevForms => {
        const newForms = [...prevForms];
        const formToUpdate = { ...newForms[index] };
        
        if (field in formToUpdate.podaci_poreznog_obveznika) {
            (formToUpdate.podaci_poreznog_obveznika as any)[field] = value;
        } else if (field in formToUpdate.izjava_i_potpis) {
            (formToUpdate.izjava_i_potpis as any)[field] = value;
        }
        
        newForms[index] = formToUpdate;
        return newForms;
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        <Header />
        <div className="max-w-4xl mx-auto mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            <InputForm
              formData={formData}
              setFormData={setFormData}
              onCalculate={handleCalculate}
              onAnalyzeMultipleInvoices={handleAnalyzeMultipleInvoices}
              isLoading={isLoading}
              invoiceFilePreviews={invoiceFilePreviews}
              setInvoiceFilePreviews={setInvoiceFilePreviews}
            />

          <div className="space-y-6">
            {error && (
              <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
                <p className="font-bold">Greška</p>
                <p>{error}</p>
              </div>
            )}

            {info && (
                 <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md" role="alert">
                    <p className="font-bold">Informacija</p>
                    <p>{info}</p>
                </div>
            )}
            
            {results && results.length > 0 && (
              <ResultsDisplay 
                results={results} 
                pdvFormsData={pdvFormsData}
                pdvSFormsData={pdvSFormsData}
                onPdvSFormChange={handlePdvSFormChange}
              />
            )}

            {!results && !isLoading && !error && (
                <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 rounded-md animate-fade-in">
                    <p className="font-bold">Dobrodošli!</p>
                    <p>Unesite podatke za izračun PDV-a ili prenesite jedan ili više računa za automatsko popunjavanje obrazaca.</p>
                </div>
            )}
          </div>
        </div>
      </main>
      <footer className="text-center py-4 text-sm text-slate-500">
        <p>Created by AppsBYSmokvina +38598667806</p>
      </footer>
    </div>
  );
};

export default App;
