import jsPDF from 'jspdf'

export const generatePDF = async (project, estimate) => {
  const pdf = new jsPDF()
  const pageWidth = pdf.internal.pageSize.width
  const pageHeight = pdf.internal.pageSize.height
  const margin = 20
  const lineHeight = 7
  let currentY = margin

  // Helper function to add text with word wrapping
  const addText = (text, x, y, options = {}) => {
    const { fontSize = 10, fontStyle = 'normal', maxWidth = pageWidth - 2 * margin } = options
    pdf.setFontSize(fontSize)
    pdf.setFont('helvetica', fontStyle)
    
    const lines = pdf.splitTextToSize(text, maxWidth)
    pdf.text(lines, x, y)
    return y + (lines.length * lineHeight)
  }

  // Header
  pdf.setFillColor(32, 78, 127) // primary color
  pdf.rect(0, 0, pageWidth, 40, 'F')
  
  // Company info (if available)
  pdf.setTextColor(255, 255, 255)
  currentY = addText('ESTIMATE', margin, 20, { fontSize: 20, fontStyle: 'bold' })
  
  pdf.setTextColor(0, 0, 0)
  currentY = 50

  // Project Information
  currentY = addText('PROJECT INFORMATION', margin, currentY, { fontSize: 14, fontStyle: 'bold' })
  currentY += 5
  
  currentY = addText(`Client: ${project.client_name}`, margin, currentY)
  if (project.client_email) {
    currentY = addText(`Email: ${project.client_email}`, margin, currentY)
  }
  currentY = addText(`Address: ${project.job_site_address}`, margin, currentY)
  if (project.description) {
    currentY = addText(`Description: ${project.description}`, margin, currentY)
  }
  currentY = addText(`Date: ${new Date().toLocaleDateString()}`, margin, currentY)
  currentY += 10

  // Materials Table
  currentY = addText('MATERIALS', margin, currentY, { fontSize: 14, fontStyle: 'bold' })
  currentY += 5

  // Table headers
  const tableY = currentY
  pdf.setDrawColor(200, 200, 200)
  pdf.line(margin, tableY, pageWidth - margin, tableY)
  
  currentY = addText('Item', margin, currentY + 5, { fontStyle: 'bold' })
  addText('Qty', pageWidth - 150, currentY, { fontStyle: 'bold' })
  addText('Unit Cost', pageWidth - 100, currentY, { fontStyle: 'bold' })
  addText('Total', pageWidth - 50, currentY, { fontStyle: 'bold' })
  currentY += 8
  
  pdf.line(margin, currentY, pageWidth - margin, currentY)
  currentY += 5

  // Materials rows
  let materialsTotal = 0
  if (estimate.materials && estimate.materials.length > 0) {
    estimate.materials.forEach((material) => {
      const total = material.totalCost || 0
      materialsTotal += total
      
      currentY = addText(material.name, margin, currentY)
      addText(`${material.quantity} ${material.unit || ''}`, pageWidth - 150, currentY)
      addText(`$${(material.unitCost || 0).toFixed(2)}`, pageWidth - 100, currentY)
      addText(`$${total.toFixed(2)}`, pageWidth - 50, currentY)
      currentY += 8
    })
  }

  currentY += 5
  pdf.line(margin, currentY, pageWidth - margin, currentY)
  currentY += 8

  // Labor
  currentY = addText('LABOR', margin, currentY, { fontSize: 14, fontStyle: 'bold' })
  currentY += 5
  
  const laborHours = estimate.labor_hours || 0
  const laborCost = estimate.labor_cost || 0
  const hourlyRate = laborHours > 0 ? laborCost / laborHours : 75
  
  currentY = addText(`Labor Hours: ${laborHours}`, margin, currentY)
  addText(`$${laborCost.toFixed(2)}`, pageWidth - 50, currentY)
  currentY += 8

  if (estimate.ai_analysis?.labor?.description) {
    currentY = addText(`Notes: ${estimate.ai_analysis.labor.description}`, margin, currentY, { maxWidth: pageWidth - 100 })
    currentY += 5
  }

  currentY += 10
  pdf.line(margin, currentY, pageWidth - margin, currentY)
  currentY += 8

  // Total
  pdf.setFillColor(240, 240, 240)
  pdf.rect(margin, currentY - 5, pageWidth - 2 * margin, 15, 'F')
  
  currentY = addText('TOTAL ESTIMATE', margin + 5, currentY + 5, { fontSize: 16, fontStyle: 'bold' })
  addText(`$${(estimate.total_cost || 0).toFixed(2)}`, pageWidth - 50, currentY, { fontSize: 16, fontStyle: 'bold' })
  currentY += 20

  // Footer notes
  if (estimate.ai_analysis?.notes) {
    currentY = addText('NOTES', margin, currentY, { fontSize: 12, fontStyle: 'bold' })
    currentY += 5
    currentY = addText(estimate.ai_analysis.notes, margin, currentY, { maxWidth: pageWidth - 2 * margin })
  }

  // Terms and conditions
  currentY += 15
  const terms = 'This estimate is valid for 30 days. Final pricing may vary based on actual conditions and material costs at time of installation.'
  currentY = addText('TERMS & CONDITIONS', margin, currentY, { fontSize: 10, fontStyle: 'bold' })
  currentY += 5
  addText(terms, margin, currentY, { fontSize: 8, maxWidth: pageWidth - 2 * margin })

  return pdf.output('blob')
}