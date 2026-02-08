
import { GoogleGenAI, Type } from "@google/genai";
import { CompletionItem, ExecutionResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCodeCompletions = async (
  code: string,
  cursorLine: number,
  cursorColumn: number
): Promise<CompletionItem[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a world-class C++ Language Server (LSP). 
      Provide a rich list of autocompletion suggestions for the C++ code at line ${cursorLine}, column ${cursorColumn}.
      
      Requirements:
      1. Analyze the surrounding context (headers included, namespace, local variables).
      2. If typing 'std::', suggest ONLY members of the std namespace (cout, cin, endl, vector, string, etc.).
      3. If typing a partial word like 's', suggest common keywords and local variables (std, size_t, struct, static, etc.).
      4. For each item, provide a professional 'detail' string containing the signature (e.g., "std::ostream& cout") and a short description.
      5. Map kind to: Method, Function, Variable, Class, Keyword, or Snippet.
      
      Current Full Code:
      ${code}
      
      Return ONLY a JSON array of completion items.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              kind: { type: Type.STRING },
              detail: { type: Type.STRING },
              insertText: { type: Type.STRING }
            },
            required: ["label", "kind", "detail", "insertText"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Autocomplete error:", error);
    return [];
  }
};

export const runCppCode = async (code: string): Promise<ExecutionResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `You are a professional C++ compiler and execution environment. 
      Analyze and simulate the execution of the following C++ code. 
      If there are compilation errors, put them in 'stderr' and set exitCode to 1.
      If it compiles, provide the output in 'stdout' and set exitCode to 0.
      Include a brief explanation of what the code did.

      Code:
      ${code}
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            stdout: { type: Type.STRING },
            stderr: { type: Type.STRING },
            exitCode: { type: Type.NUMBER },
            explanation: { type: Type.STRING }
          },
          required: ["stdout", "stderr", "exitCode"]
        }
      }
    });

    return JSON.parse(response.text || '{"stdout":"", "stderr":"Internal Error", "exitCode": 1}');
  } catch (error) {
    return {
      stdout: "",
      stderr: `Error during simulation: ${error instanceof Error ? error.message : "Unknown error"}`,
      exitCode: 1
    };
  }
};
