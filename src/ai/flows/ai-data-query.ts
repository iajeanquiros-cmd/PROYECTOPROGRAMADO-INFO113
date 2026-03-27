'use server';
/**
 * @fileOverview This file implements an AI-powered query assistant for FarmaData Analytics.
 * It allows data analysts to ask natural language questions in Spanish about loaded sales and operational data.
 *
 * - aiDataQuery - A function that handles the natural language data query process.
 * - AIDataQueryInput - The input type for the aiDataQuery function.
 * - AIDataQueryOutput - The return type for the aiDataQuery function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema: User's query and the structured data
const AIDataQueryInputSchema = z.object({
  query: z.string().describe('The natural language question in Spanish about the FarmaData analytics.'),
  data: z.string().describe('A JSON string representing the integrated and aggregated FarmaData sales and operational metrics.'),
});
export type AIDataQueryInput = z.infer<typeof AIDataQueryInputSchema>;

// Output Schema: The AI's answer
const AIDataQueryOutputSchema = z.object({
  answer: z.string().describe('A concise, data-backed answer in Spanish to the user\'s query, or an indication if data is insufficient.'),
});
export type AIDataQueryOutput = z.infer<typeof AIDataQueryOutputSchema>;

// Wrapper function to call the Genkit flow
export async function aiDataQuery(input: AIDataQueryInput): Promise<AIDataQueryOutput> {
  return aiDataQueryFlow(input);
}

// Define the Genkit prompt
const aiDataQueryPrompt = ai.definePrompt({
  name: 'aiDataQueryPrompt',
  input: {schema: AIDataQueryInputSchema},
  output: {schema: AIDataQueryOutputSchema},
  prompt: `Eres un asistente de análisis de datos para FarmaData Analytics. Tu tarea es responder preguntas en lenguaje natural en español utilizando únicamente los datos proporcionados.

Instrucciones:
1.  **Analiza la pregunta del usuario**: Entiende lo que el usuario está preguntando.
2.  **Examina los datos proporcionados**: Los datos se encuentran en formato JSON bajo la clave 'data'. Analiza esta estructura para encontrar la información relevante.
    Datos disponibles: {{{data}}}
3.  **Forma la respuesta**:
    *   Si puedes responder la pregunta con la información disponible en 'data', proporciona una respuesta **breve, clara y concisa en español**, citando los valores numéricos exactos de los datos.
    *   Si la pregunta no puede ser respondida con los datos disponibles, indica claramente que **"No tengo suficiente información en los datos proporcionados para responder a esa pregunta."** No inventes datos ni hagas suposiciones.
    *   Mantén el idioma español en todo momento.

Pregunta del usuario: {{{query}}}
`,
});

// Define the Genkit flow
const aiDataQueryFlow = ai.defineFlow(
  {
    name: 'aiDataQueryFlow',
    inputSchema: AIDataQueryInputSchema,
    outputSchema: AIDataQueryOutputSchema,
  },
  async (input) => {
    const {output} = await aiDataQueryPrompt(input);
    return output!;
  }
);
