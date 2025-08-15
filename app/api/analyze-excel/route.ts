import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "Nenhum arquivo foi enviado" }, { status: 400 })
    }

    // Verificar se é um arquivo Excel
    const validTypes = ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/vnd.ms-excel"]

    if (!validTypes.includes(file.type)) {
      return NextResponse.json({ error: "Por favor, envie um arquivo Excel (.xlsx ou .xls)" }, { status: 400 })
    }

    // Converter arquivo para buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Importar xlsx dinamicamente
    const XLSX = await import("xlsx")

    // Ler o arquivo Excel
    const workbook = XLSX.read(buffer, { type: "buffer" })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]

    // Converter para JSON
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][]

    if (data.length === 0) {
      return NextResponse.json({ error: "A planilha está vazia" }, { status: 400 })
    }

    // Encontrar as colunas
    const headers = data[0] as string[]
    const entregaIndex = headers.findIndex(
      (header) =>
        header &&
        header.toLowerCase().includes("fisico") &&
        header.toLowerCase().includes("termo") &&
        header.toLowerCase().includes("entrega"),
    )
    const devolucaoIndex = headers.findIndex(
      (header) =>
        header &&
        header.toLowerCase().includes("fisico") &&
        header.toLowerCase().includes("termo") &&
        header.toLowerCase().includes("devolução"),
    )

    if (entregaIndex === -1) {
      return NextResponse.json({ error: 'Coluna "FISICO - TERMO DE ENTREGA" não encontrada' }, { status: 400 })
    }

    if (devolucaoIndex === -1) {
      return NextResponse.json({ error: 'Coluna "FISICO - TERMO DE DEVOLUÇÃO" não encontrada' }, { status: 400 })
    }

    // Analisar os dados
    const entregaValues: string[] = []
    const devolucaoValues: string[] = []

    // Pular o cabeçalho (linha 0)
    for (let i = 1; i < data.length; i++) {
      const row = data[i]
      if (row && row.length > Math.max(entregaIndex, devolucaoIndex)) {
        if (row[entregaIndex] !== undefined && row[entregaIndex] !== null) {
          entregaValues.push(String(row[entregaIndex]).trim())
        }
        if (row[devolucaoIndex] !== undefined && row[devolucaoIndex] !== null) {
          devolucaoValues.push(String(row[devolucaoIndex]).trim())
        }
      }
    }

    // Contar ocorrências
    const countOccurrences = (values: string[]) => {
      const counts = { TEM: 0, "NÃO TEM": 0, total: values.length }

      values.forEach((value) => {
        const normalizedValue = value.toUpperCase()
        if (normalizedValue === "TEM") {
          counts.TEM++
        } else if (normalizedValue === "NÃO TEM") {
          counts["NÃO TEM"]++
        }
      })

      return counts
    }

    // Obter valores únicos
    const getUniqueValues = (values: string[]) => {
      return [...new Set(values)].sort()
    }

    const entregaResults = countOccurrences(entregaValues)
    const devolucaoResults = countOccurrences(devolucaoValues)

    const results = {
      entregaResults,
      devolucaoResults,
      uniqueValues: {
        entrega: getUniqueValues(entregaValues),
        devolucao: getUniqueValues(devolucaoValues),
      },
      fileName: file.name,
    }

    return NextResponse.json(results)
  } catch (error) {
    console.error("Erro ao processar arquivo:", error)
    return NextResponse.json({ error: "Erro interno do servidor ao processar o arquivo" }, { status: 500 })
  }
}
