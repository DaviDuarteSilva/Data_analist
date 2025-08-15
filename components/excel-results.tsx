import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { FileText, TrendingUp, CheckCircle, XCircle } from "lucide-react"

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

interface ExcelResultsProps {
  results: AnalysisResult
}

export function ExcelResults({ results }: ExcelResultsProps) {
  const { entregaResults, devolucaoResults, uniqueValues, fileName } = results

  const calculatePercentage = (value: number, total: number) => {
    return total > 0 ? Math.round((value / total) * 100) : 0
  }

  const StatCard = ({
    title,
    icon: Icon,
    temCount,
    naoTemCount,
    total,
    color,
  }: {
    title: string
    icon: any
    temCount: number
    naoTemCount: number
    total: number
    color: string
  }) => {
    const temPercentage = calculatePercentage(temCount, total)
    const naoTemPercentage = calculatePercentage(naoTemCount, total)

    return (
      <Card className="h-full">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Icon className={`h-5 w-5 ${color}`} />
            {title}
          </CardTitle>
          <CardDescription>Total de registros analisados: {total}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="font-medium">TEM</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  {temCount}
                </Badge>
                <span className="text-sm text-muted-foreground">{temPercentage}%</span>
              </div>
            </div>
            <Progress value={temPercentage} className="h-2" />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-600" />
                <span className="font-medium">NÃO TEM</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-red-100 text-red-800">
                  {naoTemCount}
                </Badge>
                <span className="text-sm text-muted-foreground">{naoTemPercentage}%</span>
              </div>
            </div>
            <Progress value={naoTemPercentage} className="h-2" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* File Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            Arquivo Analisado
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="font-medium">{fileName}</p>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <StatCard
          title="FISICO - TERMO DE ENTREGA"
          icon={TrendingUp}
          temCount={entregaResults.TEM}
          naoTemCount={entregaResults["NÃO TEM"]}
          total={entregaResults.total}
          color="text-blue-600"
        />

        <StatCard
          title="FISICO - TERMO DE DEVOLUÇÃO"
          icon={TrendingUp}
          temCount={devolucaoResults.TEM}
          naoTemCount={devolucaoResults["NÃO TEM"]}
          total={devolucaoResults.total}
          color="text-purple-600"
        />
      </div>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Resumo Geral</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="space-y-1">
              <p className="text-2xl font-bold text-green-600">{entregaResults.TEM + devolucaoResults.TEM}</p>
              <p className="text-sm text-muted-foreground">Total "TEM"</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold text-red-600">
                {entregaResults["NÃO TEM"] + devolucaoResults["NÃO TEM"]}
              </p>
              <p className="text-sm text-muted-foreground">Total "NÃO TEM"</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold text-blue-600">{entregaResults.total}</p>
              <p className="text-sm text-muted-foreground">Registros Entrega</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold text-purple-600">{devolucaoResults.total}</p>
              <p className="text-sm text-muted-foreground">Registros Devolução</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Unique Values */}
      {(uniqueValues.entrega.length > 0 || uniqueValues.devolucao.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Valores Únicos Encontrados</CardTitle>
            <CardDescription>Todos os valores diferentes encontrados nas colunas analisadas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {uniqueValues.entrega.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">FISICO - TERMO DE ENTREGA:</h4>
                <div className="flex flex-wrap gap-2">
                  {uniqueValues.entrega.map((value, index) => (
                    <Badge key={index} variant="outline">
                      {value || "(vazio)"}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {uniqueValues.devolucao.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">FISICO - TERMO DE DEVOLUÇÃO:</h4>
                <div className="flex flex-wrap gap-2">
                  {uniqueValues.devolucao.map((value, index) => (
                    <Badge key={index} variant="outline">
                      {value || "(vazio)"}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
