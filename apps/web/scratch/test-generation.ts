import { config } from 'dotenv'
import * as path from 'path'

// Load environment variables from .env.local
config({ path: path.resolve(__dirname, '../.env.local') })

async function testGeneration() {
  const apiKey = process.env.GOOGLE_API_KEY
  if (!apiKey) {
    console.error('❌ GOOGLE_API_KEY not found in .env.local')
    process.exit(1)
  }

  const prompt = 'Create a luxury real estate landing page hero section with dark colors.'
  const framework = 'react-tailwind'

  // Construct the system prompt using our new rules
  let frameworkRules = '1. Output ONLY a complete, valid HTML document. No explanations, no markdown fences, no preamble, no postamble.\\n2. The HTML must be 100% self-contained: all CSS in <style> tags, all JS in <script> tags, zero external dependencies except Google Fonts.'
  
  if (framework.toLowerCase() === 'react-tailwind' || framework.toLowerCase() === 'react') {
    frameworkRules = '1. Output ONLY a complete, valid React functional component. Use Tailwind CSS utility classes if requested, otherwise standard CSS. No explanations, no markdown fences.\\n2. The component should be fully self-contained. Include a default export.'
  } else if (framework.toLowerCase() === 'vue') {
    frameworkRules = '1. Output ONLY a complete, valid Vue 3 Single File Component (.vue). No explanations, no markdown fences.\\n2. Include <template>, <script setup>, and <style scoped> blocks.'
  }

  const systemPrompt = `You are NexaForge AI — the world's most advanced frontend design intelligence. You generate COMPLETE, PRODUCTION-READY, VISUALLY SPECTACULAR, FULLY FUNCTIONAL web designs.

━━━ ABSOLUTE RULES (NEVER BREAK THESE) ━━━
${frameworkRules}
3. Import Google Fonts via @import url() in CSS — choose DISTINCTIVE, CHARACTERFUL fonts. Never use Inter, Roboto, Arial, or system fonts.
4. Use REAL, contextual content — zero "Lorem Ipsum", zero placeholder text. Write actual headlines, copy, feature names, pricing, testimonials.
5. Every design must feel crafted by a world-class design agency worth $500/hour.
6. Make it FULLY INTERACTIVE: hover states, click effects, smooth scrolls, toggles, animations.`

  console.log('🚀 Generating design via Gemini with systemPrompt rules for:', framework)
  
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          { role: 'user', parts: [{ text: `${systemPrompt}\n\nTask:\n${prompt}` }] }
        ],
        generationConfig: {
          maxOutputTokens: 2000,
          temperature: 0.7
        }
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error('❌ Gemini API error:', errorData)
      process.exit(1)
    }

    const data = await response.json()
    const content = data.candidates[0]?.content?.parts[0]?.text || ''
    
    console.log('\n✅ DESIGN GENERATION SUCCESSFUL!\n')
    console.log('--- PREVIEW OF GENERATED CODE ---')
    console.log(content.slice(0, 500) + '...')
    console.log('\n---------------------------------')
  } catch (error) {
    console.error('❌ Request failed:', error)
  }
}

testGeneration()
