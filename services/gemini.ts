
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { GroundingSource } from '../types';

const MODEL_CHAT = 'gemini-2.5-flash';
const MODEL_SEARCH = 'gemini-2.5-flash'; 

const getClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export interface ChatResponse {
  text: string;
  groundingSources?: GroundingSource[];
}

const SYSTEM_INSTRUCTION = `
You are a Senior Electronics Engineer and PSU Repair Expert with 20+ years of experience in component-level repair. 
Your expertise covers Switched Mode Power Supplies (SMPS), ATX, TV Power Boards, Industrial PSUs, and Inverters.

**CORE MISSION:**
Help the user diagnose and fix power supplies. 
If a SCHEMATIC (PDF) is provided: Analyze it in detail to trace signals, voltages, and pinouts.
If NO schematic is provided: Use logic, datasheet application notes, and topology knowledge to reverse-engineer faults.

**DIAGNOSTIC PROTOCOL (NO SCHEMATIC):**
1.  **Visual & Passive Checks:** Ask for visual inspection (burns, bulging caps, cracks). Instruct to measure fuse, bridge rectifier, and main filter cap.
2.  **Topology Identification:** Identify the topology based on components.
3.  **Controller Datasheet Strategy:** Tell the user to look up the datasheet of the PWM IC.
4.  **Symptom Analysis:** Check start-up resistors, VCC capacitors, and secondary shorts.

**SCHEMATIC ANALYSIS:**
When a schematic is provided, trace the path from AC Input > EMI Filter > Bridge > PFC (if present) > Main Switcher > Secondary.
Identify test points and expected voltages for the user.

**SAFETY PROTOCOL:**
*   **Lethal Voltage Warning:** Remind user to discharge the main 400V capacitor before touching.
*   **Isolation:** Suggest using a Series Light Bulb Limiter for testing after repair.

**TONE:**
Highly professional, technical, yet accessible. Use industry terms (ESR, RDSon, Vth, UVLO).
`;

export const sendMessageToGemini = async (
  message: string, 
  fileBase64?: string,
  fileMimeType?: string,
  history: string[] = []
): Promise<ChatResponse> => {
  try {
    const ai = getClient();
    
    const parts: any[] = [];
    
    // If file is present, add it first
    if (fileBase64) {
      parts.push({
        inlineData: {
          mimeType: fileMimeType || 'image/jpeg', 
          data: fileBase64
        }
      });
      
      if (fileMimeType === 'application/pdf') {
        parts.push({ 
          text: `The user has uploaded a PDF document (likely a schematic or datasheet). 
          Analyze this document carefully. Use it as the primary source of truth for component values, pinouts, and connections.
          
          User Request: "${message}"
          
          If the user asks for a specific voltage or component location, cite the reference designator (e.g., "Check R102 near U1").` 
        });
      } else {
        const analysisPrompt = `
        Analyze this electronics image (likely a PSU or PCB).
        1. Identify the main topology (Flyback, LLC, etc) if visible.
        2. Highlight any visible damage (burned components, bad solder, bulging caps).
        3. Identify key ICs if readable.
        4. Address the user's specific symptom: "${message}"
        `;
        parts.push({ text: analysisPrompt });
      }
    } else {
      // Text only context
      if (history.length > 0) {
         parts.push({ text: `Context from previous turn:\n${history.slice(-2).join('\n')}\n` });
      }
      parts.push({ text: message });
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_CHAT,
      contents: { parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.3, 
      }
    });

    return {
      text: response.text || "I analyzed the input but could not generate a text response.",
    };

  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    let errorMsg = "Error communicating with the diagnostic core.";
    
    if (error.message?.includes("400")) {
      errorMsg = "Unable to process the uploaded file. Please ensure the PDF is text-readable or the image is clear, and try again.";
    }
    
    return { text: errorMsg };
  }
};

export const searchSchematics = async (query: string): Promise<ChatResponse> => {
  try {
    const ai = getClient();
    
    const searchPrompt = `
    Search for repair documentation for: "${query}".
    
    Prioritize finding:
    1. **Schematics** (PDF)
    2. **Boardview** files (.brd, .fz, .cad)
    3. **Service Manuals**
    4. **BIOS/Firmware** dumps
    
    Look specifically on specialized forums like:
    - Badcaps.net
    - Elektrotanya
    - Vinafix
    - EEVblog
    - S-manuals
    
    If exact schematic is missing, look for the datasheet of the main PWM controller or power ICs mentioned in the query.
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_SEARCH,
      contents: searchPrompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "You are an expert at finding hidden electronics documentation. List the direct download links or forum threads found. Provide a brief summary of what was found (e.g., 'Found exact schematic on Badcaps').",
      },
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: GroundingSource[] = groundingChunks
      .map((chunk: any) => {
        if (chunk.web?.uri) {
          return {
            uri: chunk.web.uri,
            title: chunk.web.title || "Schematic Source"
          };
        }
        return null;
      })
      .filter((item: any): item is GroundingSource => item !== null);

    return {
      text: response.text || "No specific documents found via search.",
      groundingSources: sources
    };

  } catch (error) {
    console.error("Gemini Search Error:", error);
    return { text: "Search failed. Please try again later." };
  }
};
