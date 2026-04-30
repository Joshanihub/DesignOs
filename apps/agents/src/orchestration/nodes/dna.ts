import { AgentStateValues } from "../state";
import { StyleDNA } from "../../memory/types";

/**
 * DNA Specialist Node
 * 
 * This node is responsible for interpreting the project's Style DNA 
 * and providing a "Thematic Brief" that guides all other agents.
 * 
 * It ensures the 'Midnight & Gold' aesthetic is the primary influence 
 * for planning and execution.
 */
export async function dnaNode(state: AgentStateValues) {
  const dna: StyleDNA = state.style_dna || state.user_context?.preferences?.style_dna;
  
  if (!dna) {
    return {
      thematic_brief: "Proceed with modern, professional design standards."
    };
  }

  const tokens = dna.tokens.map(t => `${t.name}: ${t.value}`).join(', ');
  
  const thematicBrief = `
    DESIGN SYSTEM GUIDELINES (STYLE DNA):
    - Project: ${dna.projectName}
    - Aesthetic: High-end, cinematic, premium.
    - Colors: ${tokens}
    - Primary Rules: 
      * Use ${dna.rules.primaryColor} for high-priority actions and focal points.
      * Backgrounds should favor ${dna.rules.secondaryColor}.
      * Core UI Font: ${dna.rules.fontUI}.
      * Display/Header Font: ${dna.rules.fontDisplay}.
      * Corner Radius: ${dna.rules.borderRadius}.

    MOTION GUIDELINES:
    - Primary intensity: ${dna.rules.motionIntensity || 'moderate'}.
    - Reveal: Use 'cinema_reveal' for new sections or key features.
    - Focus: Use 'gold_pulse' for high-value call-to-actions.
    - Logic: Motion should be meaningful, not distracting.
    
    CRITICAL INSTRUCTION: All generated or modified elements MUST strictly adhere to these tokens. 
    Do not introduce arbitrary colors or font families.
    ${dna.rules.enforceStrictly ? 'ENFORCEMENT: STRICT. Reject any design that deviates from this DNA.' : 'ENFORCEMENT: GUIDELINE. Favor these tokens but prioritize user specific requests.'}
  `.trim();

  return {
    style_dna: dna,
    thematic_brief: thematicBrief
  };
}
