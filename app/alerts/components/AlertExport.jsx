"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Download, FileSpreadsheet, FileText, File } from "lucide-react"
import { exportToCSV, exportToExcel, exportToPDF } from "../utils/alertsExport"
import { toast } from "sonner"

export function AlertExport({ alerts, stats }) {
  const handleExportCSV = () => {
    try {
      exportToCSV(alerts)
      toast.success("Exportado com sucesso!", {
        description: "Arquivo CSV baixado",
      })
    } catch (error) {
      toast.error("Erro ao exportar", {
        description: "Não foi possível exportar para CSV",
      })
    }
  }

  const handleExportExcel = () => {
    try {
      exportToExcel(alerts)
      toast.success("Exportado com sucesso!", {
        description: "Arquivo Excel baixado",
      })
    } catch (error) {
      toast.error("Erro ao exportar", {
        description: "Não foi possível exportar para Excel",
      })
    }
  }

  const handleExportPDF = () => {
    try {
      exportToPDF(alerts, stats)
      toast.success("Exportado com sucesso!", {
        description: "Relatório PDF gerado",
      })
    } catch (error) {
      toast.error("Erro ao exportar", {
        description: "Não foi possível gerar o PDF",
      })
    }
  }

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Download className="w-5 h-5 text-pirelli-red" />
          Exportar Dados
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            variant="outline"
            onClick={handleExportCSV}
            className="border-gray-700 text-white hover:bg-gray-800 h-auto py-4 flex flex-col items-center gap-2"
          >
            <File className="w-8 h-8 text-green-400" />
            <div className="text-center">
              <div className="font-semibold">CSV</div>
              <div className="text-xs text-gray-400">Dados tabulares</div>
            </div>
          </Button>

          <Button
            variant="outline"
            onClick={handleExportExcel}
            className="border-gray-700 text-white hover:bg-gray-800 h-auto py-4 flex flex-col items-center gap-2"
          >
            <FileSpreadsheet className="w-8 h-8 text-green-600" />
            <div className="text-center">
              <div className="font-semibold">Excel</div>
              <div className="text-xs text-gray-400">Planilha formatada</div>
            </div>
          </Button>

          <Button
            variant="outline"
            onClick={handleExportPDF}
            className="border-gray-700 text-white hover:bg-gray-800 h-auto py-4 flex flex-col items-center gap-2"
          >
            <FileText className="w-8 h-8 text-red-400" />
            <div className="text-center">
              <div className="font-semibold">PDF</div>
              <div className="text-xs text-gray-400">Relatório completo</div>
            </div>
          </Button>
        </div>

        <p className="text-sm text-gray-500 mt-4 text-center">
          {alerts.length} {alerts.length === 1 ? "alerta" : "alertas"} serão exportados
        </p>
      </CardContent>
    </Card>
  )
}
