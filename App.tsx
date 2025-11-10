import React, { useState, useCallback } from 'react';
import { InputForm } from './components/InputForm';
import { ResultsDisplay } from './components/ResultsDisplay';
import { Header } from './components/Header';
import type { FormData, CalculationResult } from './types';
import { analyzeInvoice } from './services/geminiService';

const App: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    taxBase: '',
    oib: '',
    period: '',
  });
  const [results, setResults] = useState<CalculationResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [filePreview, setFilePreview] = useState<{ url: string; type: string; name: string } | null>(null);


  const handleCalculate = useCallback((data: FormData) => {
    setError('');
    const taxBase = parseFloat(data.taxBase);
    const oib = data.oib;
    const period = data.period;

    if (isNaN(taxBase) || taxBase <= 0 || !oib.match(/^\d{11}$/) || !period.match(/^(0[1-9]|1[0-2])\/\d{4}$/)) {
      setError('Molimo unesite ispravne podatke. Provjerite jesu li sva polja popunjena.');
      setResults(null);
      return;
    }

    const calculatedVat = taxBase * 0.25;
    const totalCost = taxBase + calculatedVat;

    setResults({
      taxBase: taxBase,
      vatAmount: calculatedVat,
      totalCost: totalCost,
    });
  }, []);
  
  const handleAnalyze = useCallback(async (file: File) => {
    setIsLoading(true);
    setError('');
    setResults(null);
    
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const fileUrl = reader.result as string;
        const base64Data = fileUrl.split(',')[1];
        if (!base64Data) {
            throw new Error("Could not read image file.");
        }
        
        setFilePreview({
          url: fileUrl,
          type: file.type,
          name: file.name
        });

        const extractedData = await analyzeInvoice(base64Data, file.type);
        
        const updatedFormData = {
          taxBase: extractedData.taxBase?.toString() || '',
          oib: extractedData.oib || '',
          period: extractedData.period || '',
        };
        
        setFormData(updatedFormData);

        if (updatedFormData.taxBase && updatedFormData.oib && updatedFormData.period) {
          handleCalculate(updatedFormData);
        } else {
          setError("AI nije uspio izvući sve potrebne podatke. Molimo popunite ručno.");
        }
      };
      reader.onerror = () => {
          throw new Error("Error reading file.");
      }
    } catch (err) {
      console.error(err);
      setError('Došlo je do pogreške prilikom analize računa. Molimo pokušajte ponovo.');
    } finally {
      setIsLoading(false);
    }
  }, [handleCalculate]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      <main className="container mx-auto px-4 py-8 md:py-12">
        <Header />
        <div className="max-w-4xl mx-auto mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            <InputForm
              formData={formData}
              setFormData={setFormData}
              onCalculate={handleCalculate}
              onAnalyze={handleAnalyze}
              isLoading={isLoading}
              filePreview={filePreview}
              setFilePreview={setFilePreview}
            />

          <div className="space-y-6">
            {error && (
              <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
                <p className="font-bold">Greška</p>
                <p>{error}</p>
              </div>
            )}
            
            {results && <ResultsDisplay results={results} formData={formData} />}

             {!results && !isLoading && !error && (
                <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 rounded-md">
                    <p className="font-bold">Dobrodošli!</p>
                    <p>Unesite podatke s računa ili prenesite sliku/PDF računa za automatsku analizu i izračun.</p>
                </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;