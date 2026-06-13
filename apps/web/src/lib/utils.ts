import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function repairJson(jsonStr: string): string {
  let cleaned = jsonStr.trim()

  // 1. Strip markdown fences if present
  if (cleaned.startsWith('```json')) cleaned = cleaned.slice(7)
  else if (cleaned.startsWith('```')) cleaned = cleaned.slice(3)
  if (cleaned.endsWith('```')) cleaned = cleaned.slice(0, -3)
  cleaned = cleaned.trim()

  // 2. Find the outer boundary of the JSON object
  const firstBrace = cleaned.indexOf('{')
  const lastBrace = cleaned.lastIndexOf('}')
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1)
  }

  // 3. Remove non-printable control characters
  cleaned = cleaned.replace(/[\u0000-\u001F\u007F-\u009F]/g, "")

  // 4. Remove trailing commas before closing braces/brackets
  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1')

  // 5. Try parsing
  try {
    JSON.parse(cleaned)
    return cleaned
  } catch (e) {}

  // 6. Attempt to escape unescaped double quotes in property string values
  try {
    const propertyRegex = /"([^"]+)"\s*:\s*"([\s\S]*?)"\s*(?=,|\s*[}\]])/g
    let repaired = cleaned.replace(propertyRegex, (match, key, value) => {
      let escapedValue = ''
      let isEscaped = false
      for (let i = 0; i < value.length; i++) {
        const char = value[i]
        if (char === '\\') {
          isEscaped = !isEscaped
          escapedValue += char
        } else if (char === '"') {
          if (!isEscaped) {
            escapedValue += '\\"'
          } else {
            escapedValue += char
          }
          isEscaped = false
        } else {
          escapedValue += char
          isEscaped = false
        }
      }
      return `"${key}": "${escapedValue}"`
    })

    JSON.parse(repaired)
    return repaired
  } catch (e) {}

  // 7. Balance unclosed braces/brackets due to truncation
  try {
    let repaired = cleaned
    repaired = repaired.replace(/,\s*$/, '')

    let openBraces = 0
    let openBrackets = 0
    let inString = false
    let escape = false

    for (let i = 0; i < repaired.length; i++) {
      const char = repaired[i]
      if (escape) {
        escape = false
        continue
      }
      if (char === '\\') {
        escape = true
        continue
      }
      if (char === '"') {
        inString = !inString
        continue
      }
      if (!inString) {
        if (char === '{') openBraces++
        if (char === '}') openBraces--
        if (char === '[') openBrackets++
        if (char === ']') openBrackets--
      }
    }

    if (openBrackets > 0) {
      repaired += ']'.repeat(openBrackets)
    }
    if (openBraces > 0) {
      repaired += '}'.repeat(openBraces)
    }

    JSON.parse(repaired)
    return repaired
  } catch (e) {}

  return cleaned
}

