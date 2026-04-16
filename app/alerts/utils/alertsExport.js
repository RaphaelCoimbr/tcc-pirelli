import jsPDF from "jspdf"
import "jspdf-autotable"
import * as XLSX from "xlsx"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

const severityLabels = {
  critical: "Crítico",
  high: "Alto",
  medium: "Médio",
  low: "Baixo",
}

const statusLabels = {
  active: "Ativo",
  acknowledged: "Reconhecido",
  resolved: "Resolvido",
}

export const exportToCSV = (alerts) => {
  const headers = [
    "ID",
    "Máquina",
    "Tipo",
    "Severidade",
    "Status",
    "Mensagem",
    "Valor",
    "Limite",
    "Data de Criação",
    "Data de Resolução",
  ]

  const rows = alerts.map((alert) => [
    alert.id,
    alert.machine_name,
    alert.type,
    severityLabels[alert.severity],
    statusLabels[alert.status],
    alert.message,
    alert.value || "-",
    alert.threshold || "-",
    format(new Date(alert.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR }),
    alert.resolved_at ? format(new Date(alert.resolved_at), "dd/MM/yyyy HH:mm", { locale: ptBR }) : "-",
  ])

  const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")

  const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)

  link.setAttribute("href", url)
  link.setAttribute("download", `alertas_${format(new Date(), "yyyy-MM-dd_HH-mm")}.csv`)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export const exportToExcel = (alerts) => {
  const data = alerts.map((alert) => ({
    ID: alert.id,
    Máquina: alert.machine_name,
    Tipo: alert.type,
    Severidade: severityLabels[alert.severity],
    Status: statusLabels[alert.status],
    Mensagem: alert.message,
    Valor: alert.value || "-",
    Limite: alert.threshold || "-",
    "Data de Criação": format(new Date(alert.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR }),
    "Data de Resolução": alert.resolved_at
      ? format(new Date(alert.resolved_at), "dd/MM/yyyy HH:mm", { locale: ptBR })
      : "-",
  }))

  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, "Alertas")

  // Ajustar largura das colunas
  const maxWidth = 50
  const colWidths = Object.keys(data[0] || {}).map((key) => ({
    wch: Math.min(
      maxWidth,
      Math.max(
        key.length,
        ...data.map((row) => String(row[key]).length),
      ),
    ),
  }))
  worksheet["!cols"] = colWidths

  XLSX.writeFile(workbook, `alertas_${format(new Date(), "yyyy-MM-dd_HH-mm")}.xlsx`)
}

export const exportToPDF = (alerts, stats) => {
  const doc = new jsPDF()

  // Título
  doc.setFontSize(20)
  doc.setTextColor(40)
  doc.text("Relatório de Alertas - Dashboard Pirelli", 14, 22)

  // Data do relatório
  doc.setFontSize(10)
  doc.setTextColor(100)
  doc.text(`Gerado em: ${format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}`, 14, 30)

  // Estatísticas
  doc.setFontSize(14)
  doc.setTextColor(40)
  doc.text("Resumo Estatístico", 14, 42)

  const statsData = [
    ["Total de Alertas", alerts.length],
    ["Alertas Críticos", stats?.critical || 0],
    ["Alertas Altos", stats?.high || 0],
    ["Alertas Médios", stats?.medium || 0],
    ["Alertas Baixos", stats?.low || 0],
    ["Alertas Ativos", stats?.active || 0],
    ["Alertas Reconhecidos", stats?.acknowledged || 0],
    ["Alertas Resolvidos", stats?.resolved || 0],
  ]

  doc.autoTable({
    startY: 48,
    head: [["Métrica", "Valor"]],
    body: statsData,
    theme: "grid",
    headStyles: { fillColor: [220, 38, 38] },
    margin: { left: 14 },
  })

  // Lista de alertas
  const finalY = doc.lastAutoTable.finalY || 48
  doc.setFontSize(14)
  doc.text("Lista Detalhada de Alertas", 14, finalY + 10)

  const tableData = alerts.map((alert) => [
    alert.id,
    alert.machine_name,
    alert.type,
    severityLabels[alert.severity],
    statusLabels[alert.status],
    format(new Date(alert.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR }),
  ])

  doc.autoTable({
    startY: finalY + 16,
    head: [["ID", "Máquina", "Tipo", "Severidade", "Status", "Data"]],
    body: tableData,
    theme: "striped",
    headStyles: { fillColor: [220, 38, 38] },
    margin: { left: 14 },
    styles: { fontSize: 8 },
    columnStyles: {
      0: { cellWidth: 15 },
      1: { cellWidth: 35 },
      2: { cellWidth: 40 },
      3: { cellWidth: 25 },
      4: { cellWidth: 30 },
      5: { cellWidth: 35 },
    },
  })

  // Rodapé
  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(150)
    doc.text(
      `Página ${i} de ${pageCount}`,
      doc.internal.pageSize.getWidth() / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" },
    )
  }

  doc.save(`relatorio_alertas_${format(new Date(), "yyyy-MM-dd_HH-mm")}.pdf`)
}
