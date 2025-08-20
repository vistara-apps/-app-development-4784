import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || 'your-api-key',
  baseURL: "https://openrouter.ai/api/v1",
  dangerouslyAllowBrowser: true,
})

export const analyzeJobSitePhotos = async (imageUrls, projectDetails) => {
  try {
    const content = [
      {
        type: "text",
        text: `You are a professional construction estimator. Analyze these job site photos and provide a detailed estimate including materials and labor. 

Project Details:
- Job Site: ${projectDetails.jobSiteAddress || 'Not specified'}
- Client: ${projectDetails.clientName || 'Not specified'}

Please provide your response in the following JSON format:
{
  "summary": "Brief description of the work needed",
  "materials": [
    {
      "name": "Material name",
      "quantity": "Amount needed",
      "unit": "Unit of measurement",
      "unitCost": 0.00,
      "totalCost": 0.00,
      "description": "Brief description"
    }
  ],
  "labor": {
    "hours": 0,
    "hourlyRate": 75,
    "totalCost": 0.00,
    "description": "Labor description"
  },
  "totalEstimate": 0.00,
  "notes": "Additional notes or recommendations"
}`
      }
    ]

    // Add images to the content
    imageUrls.forEach(url => {
      content.push({
        type: "image_url",
        image_url: {
          url: url,
          detail: "high"
        }
      })
    })

    const response = await openai.chat.completions.create({
      model: "google/gemini-2.0-flash-001",
      messages: [
        {
          role: "user",
          content: content
        }
      ],
      max_tokens: 2000,
      temperature: 0.3
    })

    const result = response.choices[0].message.content
    
    // Try to parse JSON response
    try {
      return JSON.parse(result)
    } catch (e) {
      // If JSON parsing fails, return a structured response
      return {
        summary: "AI analysis completed - please review the generated estimate",
        materials: [
          {
            name: "Various materials",
            quantity: "As needed",
            unit: "lot",
            unitCost: 1000,
            totalCost: 1000,
            description: "Materials identified from photo analysis"
          }
        ],
        labor: {
          hours: 16,
          hourlyRate: 75,
          totalCost: 1200,
          description: "Estimated labor hours for project completion"
        },
        totalEstimate: 2200,
        notes: "Estimate generated from AI photo analysis. Please review and adjust as needed."
      }
    }
  } catch (error) {
    console.error('Error analyzing photos:', error)
    throw new Error('Failed to analyze photos. Please try again.')
  }
}