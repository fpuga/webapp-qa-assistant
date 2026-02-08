import { LLMProvider } from '../llm/provider.js';

export type ReportData = {
  title: string;
  description?: string;
  type: string;
  effort: string;
  value: string;
  url?: string;
  pageTitle?: string;
  pageContent?: string;
  logs?: any[];
};

export async function processReport(data: ReportData, llm: LLMProvider) {
  const needsLlm = 
    data.type === 'auto' || 
    data.effort === 'auto' || 
    data.value === 'auto' || 
    !data.description;

  if (needsLlm) {
    const prompt = `
Analyze the following bug report/feature request from a QA engineer.
Title: ${data.title}
Current Description: ${data.description || 'None'}
Page URL: ${data.url || 'Unknown'}
Page Title: ${data.pageTitle || 'Unknown'}
Logs: ${JSON.stringify(data.logs || [])}

Return a JSON object (and nothing else) with these fields:
- description: (an improved, professional description)
- type: (one of: bug, feature request, question)
- effort: (one of: low, medium, high)
- value: (one of: low, medium, high)
- fixSuggestions: (brief clues on how to fix this, using the logs if relevant)
    `;

    try {
      const result = await llm.complete({ prompt });
      const cleanedText = result.text.replace(/```json|```/g, '').trim();
      const llmAnalysis = JSON.parse(cleanedText);
      
      if (data.type === 'auto') data.type = llmAnalysis.type;
      if (data.effort === 'auto') data.effort = llmAnalysis.effort;
      if (data.value === 'auto') data.value = llmAnalysis.value;
      if (!data.description || data.description.length < 10) {
        data.description = llmAnalysis.description;
      }
      return { ...data, fixSuggestions: llmAnalysis.fixSuggestions };
    } catch (error) {
      console.error('LLM analysis failed:', error);
      // Fallback
      if (data.type === 'auto') data.type = 'bug';
      if (data.effort === 'auto') data.effort = 'medium';
      if (data.value === 'auto') data.value = 'medium';
      return data;
    }
  }

  return data;
}
