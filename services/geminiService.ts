import { GoogleGenAI } from "@google/genai";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Solves complex math expressions or word problems using Gemini.
 */
export const solveMathWithGemini = async (expression: string): Promise<string> => {
  if (!process.env.API_KEY) {
    return "Erro: API Key não configurada.";
  }

  try {
    const model = "gemini-2.5-flash";
    const prompt = `Você é uma calculadora matemática avançada.
    Resolva a seguinte expressão ou problema matemático: "${expression}".
    
    Regras:
    1. Se for uma conta simples, retorne apenas o número do resultado.
    2. Se for uma pergunta (ex: "raiz quadrada de 144" ou "100 dolares em reais"), retorne o resultado numérico seguido de uma explicação muito breve (máximo 1 frase).
    3. Use notação padrão (ponto para decimais).
    4. Não use Markdown na resposta final que será exibida na tela da calculadora, apenas texto puro.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        temperature: 0.1, // Low temperature for precision
      }
    });

    const text = response.text;
    return text ? text.trim() : "Erro na resposta.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Erro ao conectar.";
  }
};