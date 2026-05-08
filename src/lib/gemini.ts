import { GoogleGenAI, Type } from "@google/genai";
import { BusinessProfile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeBusinessSupport(profile: BusinessProfile) {
  const prompt = `
    As a world-class Business Development & Grant Strategy AI, your mission is to discover the absolute best domestic and international support resources for the following business.
    
    You MUST use your built-in Google Search capability to find ACTIVE, REAL-WORLD opportunities in: ${profile.targetCountry}.
    Identify specific grants, government programs, tax credits, accelerators, and domestic subsidies that match this business's unique profile.
    
    Business Profile:
    - Name: ${profile.businessName}
    - Industry: ${profile.industry}
    - Stage: ${profile.stage}
    - Physical Location: ${profile.location}, ${profile.operatingCountry}
    - Target Market/Expansion: ${profile.targetCountry}
    - Description: ${profile.description}
    - Products/Services: ${profile.products}
    - Problem Solved: ${profile.problemSolved}
    - Target Customers: ${profile.targetCustomers}
    - Revenue Status: ${profile.generatingRevenue}, range: ${profile.revenueRange}
    - Technical Edge: AI used? ${profile.usesAI}, Innovation? ${profile.innovativeProduct}, R&D? ${profile.conductsRD}
    - Social Impact/Sustainability: ${profile.sustainabilityGoals}, ${profile.socialImpact}, ${profile.ownershipDiversity}
    - Immediate Goals: ${profile.goals12Months}
    - Biggest Barriers: ${profile.biggestChallenges}
    
    RESEARCH GUIDELINES:
    1. Search for national government grants (e.g., IRAP in Canada, SBIR in US, Horizon Europe).
    2. Search for regional incentives (Provincial/State/City level).
    3. Look for industry-specific subsidies (e.g., Green initiatives, Tech breakthroughs).
    4. Find startup-specific tax credits (e.g., SRED).
    5. Identify domestic support for export/import if applicable.
    
    OUTPUT REQUIREMENTS:
    - Provide a high-level strategic summary of the support landscape for them.
    - Provide 6-10 specific, high-quality recommendations.
    - For each recommendation, provide as much detail as possible (Eligibility, Link, Funding Amount, Deadlines).
    
    Return the response strictly in JSON format according to this schema:
    {
      "summary": "string",
      "recommendations": [
        {
          "title": "string",
          "type": "string (Grant | Loan | Tax Credit | Program | Subsidy)",
          "description": "string",
          "eligibilityScore": "number (0-100)",
          "requiredDocuments": ["string"],
          "link": "string (The official URL or most relevant source)",
          "deadline": "string (Specific date or 'Ongoing')",
          "fundingAmount": "string (e.g., 'Up to $50,000' or 'Varies')"
        }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  type: { type: Type.STRING },
                  description: { type: Type.STRING },
                  eligibilityScore: { type: Type.NUMBER },
                  requiredDocuments: { type: Type.ARRAY, items: { type: Type.STRING } },
                  link: { type: Type.STRING },
                  deadline: { type: Type.STRING },
                  fundingAmount: { type: Type.STRING }
                },
                required: ["title", "type", "description", "eligibilityScore"]
              }
            }
          },
          required: ["summary", "recommendations"]
        },
        tools: [
          { googleSearch: {} }
        ]
      }
    });

    const text = response.text || "{}";
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      summary: "We encountered an error while searching for support. Please try again later.",
      recommendations: []
    };
  }
}
