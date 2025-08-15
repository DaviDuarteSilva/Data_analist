"use client"

import type React from "react"
import { useState } from "react"

interface AnalysisResult {
  entregaResults: {
    TEM: number
    "NÃO TEM": number
    total: number
  }
  devolucaoResults: {
    TEM: number
    "NÃO TEM": number
    total: number
  }
  uniqueValues: {
    entrega: string[]
    devolucao: string[]
  }
  fileName: string
}

export default function ExcelAnalyzer() {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setError(null)
      setResults(null)
    }
  }

  const handleAnalyze = async () => {
    if (!file) {
      setError("Por favor, selecione um arquivo Excel")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/analyze-excel", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Erro ao processar arquivo")
      }

      const data = await response.json()
      setResults(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido")
    } finally {
      setLoading(false)
    }
  }

  const resetAnalysis = () => {
    setFile(null)
    setResults(null)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-gradient">
      <div className="container py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <span style={{ fontSize: "2rem" }}>📊</span>
              <h1 className="text-3xl font-bold">Analisador de Excel</h1>
            </div>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Faça upload de sua planilha Excel para analisar as colunas "FISICO - TERMO DE ENTREGA" e "FISICO - TERMO
              DE DEVOLUÇÃO" e contar as ocorrências de "TEM" e "NÃO TEM"
            </p>
          </div>

          {/* Upload Section */}
          {!results && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span>📤</span>
                Upload do Arquivo Excel
              </h2>
              <p className="text-gray-600 mb-4">Selecione um arquivo .xlsx ou .xls para análise</p>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="excel-file" className="font-semibold">
                    Arquivo Excel
                  </label>
                  <input
                    id="excel-file"
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileChange}
                    className="input"
                  />
                </div>

                {file && (
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700">
                      <strong>Arquivo selecionado:</strong> {file.name}
                    </p>
                    <p className="text-xs text-blue-600">Tamanho: {(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                )}

                <button onClick={handleAnalyze} disabled={!file || loading} className="btn btn-primary w-full">
                  {loading ? (
                    <>
                      <span className="animate-spin">⏳</span>
                      Analisando...
                    </>
                  ) : (
                    <>
                      <span>📈</span>
                      Analisar Arquivo
                    </>
                  )}
                </button>

                {error && <div className="alert alert-destructive">{error}</div>}
              </div>
            </div>
          )}

          {/* Results Section */}
          {results && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Resultados da Análise</h2>
                <button onClick={resetAnalysis} className="btn btn-outline">
                  Nova Análise
                </button>
              </div>

              <div className="card">
                <h3 className="text-lg font-semibold mb-4">📄 {results.fileName}</h3>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="card">
                    <h4 className="font-semibold mb-3">FISICO - TERMO DE ENTREGA</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>TEM:</span>
                        <span className="font-bold">{results.entregaResults.TEM}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>NÃO TEM:</span>
                        <span className="font-bold">{results.entregaResults["NÃO TEM"]}</span>
                      </div>
                      <div className="flex justify-between border-t pt-2">
                        <span>Total:</span>
                        <span className="font-bold">{results.entregaResults.total}</span>
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <h4 className="font-semibold mb-3">FISICO - TERMO DE DEVOLUÇÃO</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>TEM:</span>
                        <span className="font-bold">{results.devolucaoResults.TEM}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>NÃO TEM:</span>
                        <span className="font-bold">{results.devolucaoResults["NÃO TEM"]}</span>
                      </div>
                      <div className="flex justify-between border-t pt-2">
                        <span>Total:</span>
                        <span className="font-bold">{results.devolucaoResults.total}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {results.uniqueValues.entrega.length > 0 && (
                  <div className="card">
                    <h4 className="font-semibold mb-3">Valores Únicos Encontrados</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h5 className="font-semibold mb-2">Entrega:</h5>
                        <ul className="text-sm space-y-1">
                          {results.uniqueValues.entrega.map((value, index) => (
                            <li key={index} className="p-2 bg-gray-50 rounded">
                              {value || "(vazio)"}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-semibold mb-2">Devolução:</h5>
                        <ul className="text-sm space-y-1">
                          {results.uniqueValues.devolucao.map((value, index) => (
                            <li key={index} className="p-2 bg-gray-50 rounded">
                              {value || "(vazio)"}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
