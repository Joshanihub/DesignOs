"use client"

import { useState, useCallback, useRef, useEffect } from 'react'

// Types for accessibility scanner
export interface AccessibilityIssue {
  id: string
  type: IssueType
  severity: 'critical' | 'serious' | 'moderate' | 'minor'
  title: string
  description: string
  wcagLevel: 'A' | 'AA' | 'AAA'
  wcagGuideline: string
  element: ElementInfo
  impact: string
  recommendation: string
  autoFixable: boolean
  codeFix?: CodeFix
  manualFix?: string
  resources: Resource[]
}

export type IssueType = 
  | 'contrast'
  | 'keyboard'
  | 'aria'
  | 'semantic'
  | 'focus'
  | 'image-alt'
  | 'heading'
  | 'link'
  | 'form'
  | 'table'
  | 'color'
  | 'motion'
  | 'language'
  | 'title'
  | 'skip-link'
  | 'landmark'
  | 'error-handling'

export interface ElementInfo {
  selector: string
  tag: string
  id?: string
  classes?: string[]
  text?: string
  attributes?: Record<string, string>
  position: { x: number; y: number }
  screenshot?: string
}

export interface CodeFix {
  before: string
  after: string
  language: 'html' | 'css' | 'javascript'
  explanation: string
}

export interface Resource {
  title: string
  url: string
  type: 'documentation' | 'tool' | 'example' | 'guideline'
}

export interface AccessibilityReport {
  id: string
  url: string
  timestamp: string
  score: AccessibilityScore
  issues: AccessibilityIssue[]
  statistics: AccessibilityStatistics
  recommendations: string[]
  testInfo: TestInfo
}

export interface AccessibilityScore {
  overall: number
  wcagA: number
  wcagAA: number
  wcagAAA: number
  colorContrast: number
  keyboardNavigation: number
  screenReader: number
  semanticStructure: number
}

export interface AccessibilityStatistics {
  totalElements: number
  testedElements: number
  passedChecks: number
  failedChecks: number
  criticalIssues: number
  seriousIssues: number
  moderateIssues: number
  minorIssues: number
  autoFixableIssues: number
  issuesByCategory: Record<string, number>
  issuesBySeverity: Record<string, number>
}

export interface TestInfo {
  browser: string
  viewport: { width: number; height: number }
  user_agent: string
  testDuration: number
  scannerVersion: string
}

// Accessibility Scanner
export class AccessibilityScanner {
  private version = '2.2.0'
  private wcagGuidelines = {
    '1.1.1': 'Non-text Content',
    '1.2.1': 'Audio-only and Video-only',
    '1.2.2': 'Captions',
    '1.2.3': 'Audio Description or Media Alternative',
    '1.2.4': 'Captions (Live)',
    '1.2.5': 'Audio Description (Pre-recorded)',
    '1.3.1': 'Info and Relationships',
    '1.3.2': 'Meaningful Sequence',
    '1.3.3': 'Sensory Characteristics',
    '1.4.1': 'Use of Color',
    '1.4.2': 'Audio Control',
    '1.4.3': 'Contrast (Minimum)',
    '1.4.4': 'Resize text',
    '1.4.5': 'Text Spacing',
    '1.4.6': 'Contrast (Enhanced)',
    '1.4.7': 'Low or No Background Audio',
    '1.4.8': 'Visual Presentation',
    '1.4.9': 'Images of Text',
    '1.4.10': 'Reflow',
    '1.4.11': 'Non-text Contrast',
    '1.4.12': 'Text Spacing',
    '2.1.1': 'Keyboard',
    '2.1.2': 'No Keyboard Trap',
    '2.1.3': 'Character Key Shortcuts',
    '2.1.4': 'Character Key Shortcuts',
    '2.2.1': 'Timing Adjustable',
    '2.2.2': 'Pause, Stop, Hide',
    '2.2.3': 'No Blinking',
    '2.2.4': 'Interruptions',
    '2.3.1': 'Three Flashes or Below Threshold',
    '2.4.1': 'Bypass Blocks',
    '2.4.2': 'Page Titled',
    '2.4.3': 'Focus Order',
    '2.4.4': 'Link Purpose',
    '2.4.5': 'Multiple Ways',
    '2.4.6': 'Headings and Labels',
    '2.4.7': 'Focus Visible',
    '2.4.8': 'Location',
    '2.4.9': 'Link Purpose (in Context)',
    '2.5.1': 'Pointer Gestures',
    '2.5.2': 'Pointer Cancellation',
    '2.5.3': 'Label in Name',
    '2.5.4': 'Motion Actuation',
    '2.5.5': 'Target Size',
    '2.5.6': 'Concurrent Input Mechanisms',
    '3.1.1': 'Language of Page',
    '3.1.2': 'Language of Parts',
    '3.2.1': 'On Focus',
    '3.2.2': 'On Input',
    '3.2.3': 'Consistent Navigation',
    '3.2.4': 'Consistent Identification',
    '3.3.1': 'Error Identification',
    '3.3.2': 'Labels or Instructions',
    '3.3.3': 'Error Suggestion',
    '3.3.4': 'Error Prevention (Legal, Financial, Data)',
    '4.1.1': 'Parsing',
    '4.1.2': 'Name, Role, Value',
    '4.1.3': 'Status Messages'
  }

  async scanPage(url: string, options?: ScanOptions): Promise<AccessibilityReport> {
    const startTime = Date.now()
    
    try {
      // Get page content (in real implementation, this would fetch the page)
      const document = await this.fetchDocument(url)
      const issues = await this.analyzeDocument(document)
      
      const score = this.calculateScore(issues)
      const statistics = this.calculateStatistics(issues, document)
      const recommendations = this.generateRecommendations(issues, score)
      
      const testInfo: TestInfo = {
        browser: navigator.userAgent,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        user_agent: navigator.userAgent,
        testDuration: Date.now() - startTime,
        scannerVersion: this.version
      }

      return {
        id: `scan-${Date.now()}`,
        url,
        timestamp: new Date().toISOString(),
        score,
        issues,
        statistics,
        recommendations,
        testInfo
      }
    } catch (error) {
      throw new Error(`Scan failed: ${error}`)
    }
  }

  private async fetchDocument(url: string): Promise<Document> {
    // In a real implementation, this would fetch and parse the HTML
    // For now, we'll simulate with the current document
    return document
  }

  private async analyzeDocument(doc: Document): Promise<AccessibilityIssue[]> {
    const issues: AccessibilityIssue[] = []
    
    // Check for missing alt text on images
    this.checkImageAltText(doc, issues)
    
    // Check for proper heading structure
    this.checkHeadingStructure(doc, issues)
    
    // Check for color contrast
    await this.checkColorContrast(doc, issues)
    
    // Check for keyboard navigation
    this.checkKeyboardNavigation(doc, issues)
    
    // Check for ARIA labels
    this.checkAriaLabels(doc, issues)
    
    // Check for focus management
    this.checkFocusManagement(doc, issues)
    
    // Check for semantic HTML
    this.checkSemanticHTML(doc, issues)
    
    // Check for form accessibility
    this.checkFormAccessibility(doc, issues)
    
    // Check for link accessibility
    this.checkLinkAccessibility(doc, issues)
    
    // Check for table accessibility
    this.checkTableAccessibility(doc, issues)
    
    // Check for skip links
    this.checkSkipLinks(doc, issues)
    
    // Check for landmarks
    this.checkLandmarks(doc, issues)
    
    return issues
  }

  private checkImageAltText(doc: Document, issues: AccessibilityIssue[]) {
    const images = doc.querySelectorAll('img')
    
    images.forEach((img, index) => {
      if (!img.alt && !img.getAttribute('aria-label')) {
        const element = this.getElementInfo(img)
        
        issues.push({
          id: `img-alt-${index}`,
          type: 'image-alt',
          severity: 'critical',
          title: 'Missing alt text for image',
          description: 'Image elements must have alt text that describes their content or function.',
          wcagLevel: 'A',
          wcagGuideline: '1.1.1',
          element,
          impact: 'Screen reader users cannot understand the content or purpose of this image.',
          recommendation: 'Add descriptive alt text to the image. For decorative images, use alt="".',
          autoFixable: true,
          codeFix: {
            before: this.getElementOuterHTML(img),
            after: this.getElementOuterHTML(img).replace('<img', '<img alt="Descriptive text"'),
            language: 'html',
            explanation: 'Adding alt text makes images accessible to screen reader users.'
          },
          resources: [
            {
              title: 'WCAG 1.1.1 - Non-text Content',
              url: 'https://www.w3.org/WAI/WCAG21/Understanding/non-text-content.html',
              type: 'guideline'
            }
          ]
        })
      }
    })
  }

  private checkHeadingStructure(doc: Document, issues: AccessibilityIssue[]) {
    const headings = doc.querySelectorAll('h1, h2, h3, h4, h5, h6')
    const headingLevels = Array.from(headings).map(h => parseInt(h.tagName.substring(1)))
    
    // Check for missing h1
    if (!doc.querySelector('h1')) {
      issues.push({
        id: 'missing-h1',
        type: 'heading',
        severity: 'serious',
        title: 'Missing h1 heading',
        description: 'Each page should have exactly one h1 heading that describes the main content.',
        wcagLevel: 'AA',
        wcagGuideline: '2.4.6',
        element: { selector: 'h1', tag: 'h1', position: { x: 0, y: 0 } },
        impact: 'Users cannot quickly understand the main purpose of the page.',
        recommendation: 'Add a single h1 heading that describes the main content of the page.',
        autoFixable: false,
        manualFix: 'Add an h1 element at the beginning of the main content area.',
        resources: [
          {
            title: 'WCAG 2.4.6 - Headings and Labels',
            url: 'https://www.w3.org/WAI/WCAG21/Understanding/headings-and-labels.html',
            type: 'guideline'
          }
        ]
      })
    }
    
    // Check for proper heading hierarchy
    for (let i = 1; i < headingLevels.length; i++) {
      if (headingLevels[i] - headingLevels[i - 1] > 1) {
        const element = this.getElementInfo(headings[i])
        
        issues.push({
          id: `heading-hierarchy-${i}`,
          type: 'heading',
          severity: 'moderate',
          title: 'Improper heading hierarchy',
          description: 'Heading levels should not be skipped (e.g., going from h2 to h4).',
          wcagLevel: 'AA',
          wcagGuideline: '1.3.1',
          element,
          impact: 'Screen reader users may get confused about the document structure.',
          recommendation: 'Use proper heading hierarchy without skipping levels.',
          autoFixable: false,
          manualFix: 'Change the heading level to follow proper hierarchy.',
          resources: [
            {
              title: 'WCAG 1.3.1 - Info and Relationships',
              url: 'https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html',
              type: 'guideline'
            }
          ]
        })
      }
    }
  }

  private async checkColorContrast(doc: Document, issues: AccessibilityIssue[]) {
    const elements = doc.querySelectorAll('*')
    
    for (let i = 0; i < elements.length; i++) {
      const element = elements[i] as HTMLElement
      const styles = window.getComputedStyle(element)
      
      if (styles.display !== 'none' && styles.visibility !== 'hidden') {
        const color = styles.color
        const backgroundColor = styles.backgroundColor
        
        if (color && backgroundColor && backgroundColor !== 'rgba(0, 0, 0, 0)') {
          const contrast = this.calculateContrastRatio(color, backgroundColor)
          
          // Check for minimum contrast (4.5:1 for normal text)
          if (contrast < 4.5) {
            const elementInfo = this.getElementInfo(element)
            
            issues.push({
              id: `contrast-${i}`,
              type: 'contrast',
              severity: 'serious',
              title: 'Insufficient color contrast',
              description: `Text contrast ratio is ${contrast.toFixed(2)}:1, which is below the minimum 4.5:1 requirement.`,
              wcagLevel: 'AA',
              wcagGuideline: '1.4.3',
              element: elementInfo,
              impact: 'Users with low vision or color blindness cannot read the text clearly.',
              recommendation: 'Increase the contrast between text and background to at least 4.5:1.',
              autoFixable: true,
              codeFix: {
                before: `color: ${color}; background-color: ${backgroundColor};`,
                after: `color: ${this.suggestContrastingColor(backgroundColor)}; background-color: ${backgroundColor};`,
                language: 'css',
                explanation: 'Adjusting the text color improves readability for users with visual impairments.'
              },
              resources: [
                {
                  title: 'WebAIM Contrast Checker',
                  url: 'https://webaim.org/resources/contrastchecker/',
                  type: 'tool'
                }
              ]
            })
          }
        }
      }
    }
  }

  private checkKeyboardNavigation(doc: Document, issues: AccessibilityIssue[]) {
    const interactiveElements = doc.querySelectorAll('a, button, input, select, textarea, [tabindex]')
    
    interactiveElements.forEach((element, index) => {
      const tabIndex = element.getAttribute('tabindex')
      
      // Check for elements that should be keyboard accessible but aren't
      if (element.tagName === 'A' && element.getAttribute('href') === null) {
        const elementInfo = this.getElementInfo(element)
        
        issues.push({
          id: `keyboard-${index}`,
          type: 'keyboard',
          severity: 'serious',
          title: 'Link without href attribute',
          description: 'Links without href attributes are not included in the tab order.',
          wcagLevel: 'A',
          wcagGuideline: '2.1.1',
          element: elementInfo,
          impact: 'Keyboard users cannot access this link.',
          recommendation: 'Add a valid href attribute or use a button element instead.',
          autoFixable: true,
          codeFix: {
            before: this.getElementOuterHTML(element),
            after: this.getElementOuterHTML(element).replace('<a', '<a href="#"'),
            language: 'html',
            explanation: 'Adding href makes the link keyboard accessible.'
          },
          resources: [
            {
              title: 'WCAG 2.1.1 - Keyboard',
              url: 'https://www.w3.org/WAI/WCAG21/Understanding/keyboard.html',
              type: 'guideline'
            }
          ]
        })
      }
    })
  }

  private checkAriaLabels(doc: Document, issues: AccessibilityIssue[]) {
    const formElements = doc.querySelectorAll('input, select, textarea')
    
    formElements.forEach((element, index) => {
      const hasLabel = doc.querySelector(`label[for="${element.id}"]`) ||
                       element.getAttribute('aria-label') ||
                       element.getAttribute('aria-labelledby')
      
      if (!hasLabel && (element as HTMLInputElement).type !== 'hidden') {
        const elementInfo = this.getElementInfo(element)
        
        issues.push({
          id: `aria-label-${index}`,
          type: 'aria',
          severity: 'serious',
          title: 'Form input without label',
          description: 'Form inputs must have associated labels for accessibility.',
          wcagLevel: 'A',
          wcagGuideline: '3.3.2',
          element: elementInfo,
          impact: 'Screen reader users cannot understand the purpose of this input field.',
          recommendation: 'Add a label element or aria-label attribute to describe the input.',
          autoFixable: true,
          codeFix: {
            before: this.getElementOuterHTML(element),
            after: `<label for="${element.id || 'input-' + index}">Label text</label>\n${this.getElementOuterHTML(element)}`,
            language: 'html',
            explanation: 'Adding labels makes form inputs accessible to screen reader users.'
          },
          resources: [
            {
              title: 'WCAG 3.3.2 - Labels or Instructions',
              url: 'https://www.w3.org/WAI/WCAG21/Understanding/labels-or-instructions.html',
              type: 'guideline'
            }
          ]
        })
      }
    })
  }

  private checkFocusManagement(doc: Document, issues: AccessibilityIssue[]) {
    const focusableElements = doc.querySelectorAll('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])')
    
    focusableElements.forEach((element, index) => {
      const styles = window.getComputedStyle(element)
      const hasFocusStyles = styles.outline !== 'none' || styles.outlineWidth !== '0px'
      
      if (!hasFocusStyles) {
        const elementInfo = this.getElementInfo(element)
        
        issues.push({
          id: `focus-${index}`,
          type: 'focus',
          severity: 'moderate',
          title: 'No visible focus indicator',
          description: 'Focusable elements must have visible focus indicators for keyboard users.',
          wcagLevel: 'AA',
          wcagGuideline: '2.4.7',
          element: elementInfo,
          impact: 'Keyboard users cannot see which element is currently focused.',
          recommendation: 'Add CSS styles to provide visible focus indicators.',
          autoFixable: true,
          codeFix: {
            before: `${element.tagName.toLowerCase()} { /* existing styles */ }`,
            after: `${element.tagName.toLowerCase()} { /* existing styles */ }\n${element.tagName.toLowerCase()}:focus { outline: 2px solid #0066cc; outline-offset: 2px; }`,
            language: 'css',
            explanation: 'Adding focus styles helps keyboard users navigate the interface.'
          },
          resources: [
            {
              title: 'WCAG 2.4.7 - Focus Visible',
              url: 'https://www.w3.org/WAI/WCAG21/Understanding/focus-visible.html',
              type: 'guideline'
            }
          ]
        })
      }
    })
  }

  private checkSemanticHTML(doc: Document, issues: AccessibilityIssue[]) {
    // Check for proper use of semantic elements
    const divsUsedAsButtons = doc.querySelectorAll('div[onclick], div[role="button"]')
    
    divsUsedAsButtons.forEach((element, index) => {
      const elementInfo = this.getElementInfo(element)
      
      issues.push({
        id: `semantic-${index}`,
        type: 'semantic',
        severity: 'moderate',
        title: 'Use of div instead of button element',
        description: 'Interactive elements should use appropriate semantic HTML elements.',
        wcagLevel: 'AA',
        wcagGuideline: '4.1.2',
        element: elementInfo,
        impact: 'Screen reader users may not recognize this as an interactive element.',
        recommendation: 'Replace div with button element for better semantics.',
        autoFixable: true,
        codeFix: {
          before: this.getElementOuterHTML(element),
          after: this.getElementOuterHTML(element).replace('<div', '<button').replace('</div>', '</button>'),
          language: 'html',
          explanation: 'Using semantic button elements improves accessibility.'
        },
        resources: [
          {
            title: 'WCAG 4.1.2 - Name, Role, Value',
            url: 'https://www.w3.org/WAI/WCAG21/Understanding/name-role-value.html',
            type: 'guideline'
          }
        ]
      })
    })
  }

  private checkFormAccessibility(doc: Document, issues: AccessibilityIssue[]) {
    const forms = doc.querySelectorAll('form')
    
    forms.forEach((form, formIndex) => {
      const inputs = form.querySelectorAll('input, select, textarea')
      const submitButton = form.querySelector('button[type="submit"], input[type="submit"]')
      
      if (inputs.length > 0 && !submitButton) {
        const elementInfo = this.getElementInfo(form)
        
        issues.push({
          id: `form-submit-${formIndex}`,
          type: 'form',
          severity: 'moderate',
          title: 'Form missing submit button',
          description: 'Forms should have a submit button for completion.',
          wcagLevel: 'AA',
          wcagGuideline: '3.2.2',
          element: elementInfo,
          impact: 'Users cannot complete and submit the form.',
          recommendation: 'Add a submit button to the form.',
          autoFixable: false,
          manualFix: 'Add <button type="submit">Submit</button> to the form.',
          resources: [
            {
              title: 'WCAG 3.2.2 - On Input',
              url: 'https://www.w3.org/WAI/WCAG21/Understanding/on-input.html',
              type: 'guideline'
            }
          ]
        })
      }
    })
  }

  private checkLinkAccessibility(doc: Document, issues: AccessibilityIssue[]) {
    const links = doc.querySelectorAll('a[href]')
    
    links.forEach((link, index) => {
      const text = link.textContent?.trim()
      
      if (!text || text === 'click here' || text === 'learn more') {
        const elementInfo = this.getElementInfo(link)
        
        issues.push({
          id: `link-text-${index}`,
          type: 'link',
          severity: 'moderate',
          title: 'Non-descriptive link text',
          description: 'Link text should clearly describe the destination or purpose of the link.',
          wcagLevel: 'AA',
          wcagGuideline: '2.4.4',
          element: elementInfo,
          impact: 'Screen reader users cannot understand where the link goes.',
          recommendation: 'Use descriptive link text that makes sense out of context.',
          autoFixable: false,
          manualFix: 'Update the link text to be more descriptive.',
          resources: [
            {
              title: 'WCAG 2.4.4 - Link Purpose',
              url: 'https://www.w3.org/WAI/WCAG21/Understanding/link-purpose-in-context.html',
              type: 'guideline'
            }
          ]
        })
      }
    })
  }

  private checkTableAccessibility(doc: Document, issues: AccessibilityIssue[]) {
    const tables = doc.querySelectorAll('table')
    
    tables.forEach((table, index) => {
      const hasCaption = table.querySelector('caption')
      const hasHeaders = table.querySelector('th')
      
      if (!hasCaption) {
        const elementInfo = this.getElementInfo(table)
        
        issues.push({
          id: `table-caption-${index}`,
          type: 'table',
          severity: 'moderate',
          title: 'Table missing caption',
          description: 'Data tables should have captions that describe their content.',
          wcagLevel: 'AA',
          wcagGuideline: '1.3.1',
          element: elementInfo,
          impact: 'Screen reader users cannot understand the purpose of the table.',
          recommendation: 'Add a caption element to describe the table content.',
          autoFixable: true,
          codeFix: {
            before: this.getElementOuterHTML(table),
            after: `<table>\n  <caption>Table description</caption>\n${this.getElementOuterHTML(table).replace('<table>', '').replace('</table>', '')}\n</table>`,
            language: 'html',
            explanation: 'Adding captions makes tables accessible to screen reader users.'
          },
          resources: [
            {
              title: 'WCAG 1.3.1 - Info and Relationships',
              url: 'https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html',
              type: 'guideline'
            }
          ]
        })
      }
      
      if (!hasHeaders) {
        const elementInfo = this.getElementInfo(table)
        
        issues.push({
          id: `table-headers-${index}`,
          type: 'table',
          severity: 'serious',
          title: 'Table missing headers',
          description: 'Data tables should have proper header cells for screen reader users.',
          wcagLevel: 'AA',
          wcagGuideline: '1.3.1',
          element: elementInfo,
          impact: 'Screen reader users cannot understand the relationship between data cells.',
          recommendation: 'Add th elements for table headers.',
          autoFixable: false,
          manualFix: 'Convert appropriate cells to th elements and add scope attributes.',
          resources: [
            {
              title: 'Accessible Data Tables',
              url: 'https://www.w3.org/WAI/WAI/tutorials/tables/',
              type: 'documentation'
            }
          ]
        })
      }
    })
  }

  private checkSkipLinks(doc: Document, issues: AccessibilityIssue[]) {
    const skipLinks = doc.querySelectorAll('a[href^="#"], [role="navigation"] a')
    const hasSkipLink = Array.from(skipLinks).some(link => {
      const text = link.textContent?.toLowerCase()
      return text?.includes('skip') || text?.includes('main') || text?.includes('content')
    })
    
    if (!hasSkipLink) {
      issues.push({
        id: 'skip-link',
        type: 'skip-link',
        severity: 'moderate',
        title: 'Missing skip navigation link',
        description: 'Pages should provide a skip link to allow keyboard users to bypass navigation.',
        wcagLevel: 'AA',
        wcagGuideline: '2.4.1',
        element: { selector: 'body', tag: 'body', position: { x: 0, y: 0 } },
        impact: 'Keyboard users must tab through all navigation to reach main content.',
        recommendation: 'Add a skip link at the top of the page that jumps to main content.',
        autoFixable: true,
        codeFix: {
          before: '<body>',
          after: '<body>\n  <a href="#main" class="skip-link">Skip to main content</a>',
          language: 'html',
          explanation: 'Skip links help keyboard users navigate more efficiently.'
        },
        resources: [
          {
            title: 'WCAG 2.4.1 - Bypass Blocks',
            url: 'https://www.w3.org/WAI/WCAG21/Understanding/bypass-blocks.html',
            type: 'guideline'
          }
        ]
      })
    }
  }

  private checkLandmarks(doc: Document, issues: AccessibilityIssue[]) {
    const hasMain = doc.querySelector('main, [role="main"]')
    const hasNav = doc.querySelector('nav, [role="navigation"]')
    const hasHeader = doc.querySelector('header, [role="banner"]')
    const hasFooter = doc.querySelector('footer, [role="contentinfo"]')
    
    if (!hasMain) {
      issues.push({
        id: 'main-landmark',
        type: 'landmark',
        severity: 'moderate',
        title: 'Missing main landmark',
        description: 'Pages should have a main landmark to identify the primary content.',
        wcagLevel: 'AA',
        wcagGuideline: '1.3.6',
        element: { selector: 'body', tag: 'body', position: { x: 0, y: 0 } },
        impact: 'Screen reader users cannot quickly navigate to main content.',
        recommendation: 'Add a main element or role="main" to wrap primary content.',
        autoFixable: true,
        codeFix: {
          before: '<div class="content">',
          after: '<main role="main">',
          language: 'html',
          explanation: 'Landmarks help screen reader users navigate page structure.'
        },
        resources: [
          {
            title: 'WCAG 1.3.6 - Identify Purpose',
            url: 'https://www.w3.org/WAI/WCAG21/Understanding/identify-purpose.html',
            type: 'guideline'
          }
        ]
      })
    }
  }

  private calculateContrastRatio(color1: string, color2: string): number {
    // Simplified contrast ratio calculation
    // In a real implementation, this would properly parse RGB values
    return 4.5 // Placeholder
  }

  private suggestContrastingColor(backgroundColor: string): string {
    // Simplified color suggestion
    // In a real implementation, this would calculate proper contrasting colors
    return '#000000'
  }

  private getElementInfo(element: Element): ElementInfo {
    const rect = element.getBoundingClientRect()
    return {
      selector: this.generateSelector(element),
      tag: element.tagName.toLowerCase(),
      id: element.id || undefined,
      classes: element.className ? element.className.split(' ') : undefined,
      text: element.textContent?.substring(0, 100) || undefined,
      attributes: this.getElementAttributes(element),
      position: { x: rect.left, y: rect.top }
    }
  }

  private generateSelector(element: Element): string {
    if (element.id) return `#${element.id}`
    if (element.className) return `.${element.className.split(' ')[0]}`
    return element.tagName.toLowerCase()
  }

  private getElementAttributes(element: Element): Record<string, string> {
    const attrs: Record<string, string> = {}
    for (let i = 0; i < element.attributes.length; i++) {
      const attr = element.attributes[i]
      attrs[attr.name] = attr.value
    }
    return attrs
  }

  private getElementOuterHTML(element: Element): string {
    return element.outerHTML
  }

  private calculateScore(issues: AccessibilityIssue[]): AccessibilityScore {
    const totalChecks = 100 // Simplified
    const deductions = issues.reduce((sum, issue) => {
      switch (issue.severity) {
        case 'critical': return sum + 10
        case 'serious': return sum + 5
        case 'moderate': return sum + 2
        case 'minor': return sum + 1
        default: return sum
      }
    }, 0)

    const overall = Math.max(0, Math.min(100, totalChecks - deductions))
    
    return {
      overall,
      wcagA: Math.min(100, overall + 10),
      wcagAA: overall,
      wcagAAA: Math.max(0, overall - 10),
      colorContrast: this.calculateCategoryScore(issues, 'contrast'),
      keyboardNavigation: this.calculateCategoryScore(issues, 'keyboard'),
      screenReader: this.calculateCategoryScore(issues, 'aria'),
      semanticStructure: this.calculateCategoryScore(issues, 'semantic')
    }
  }

  private calculateCategoryScore(issues: AccessibilityIssue[], category: IssueType): number {
    const categoryIssues = issues.filter(issue => issue.type === category)
    const deductions = categoryIssues.reduce((sum, issue) => {
      switch (issue.severity) {
        case 'critical': return sum + 10
        case 'serious': return sum + 5
        case 'moderate': return sum + 2
        case 'minor': return sum + 1
        default: return sum
      }
    }, 0)
    return Math.max(0, 100 - deductions)
  }

  private calculateStatistics(issues: AccessibilityIssue[], doc: Document): AccessibilityStatistics {
    const issuesByCategory: Record<string, number> = {}
    const issuesBySeverity: Record<string, number> = {
      critical: 0,
      serious: 0,
      moderate: 0,
      minor: 0
    }

    issues.forEach(issue => {
      issuesByCategory[issue.type] = (issuesByCategory[issue.type] || 0) + 1
      issuesBySeverity[issue.severity]++
    })

    return {
      totalElements: doc.querySelectorAll('*').length,
      testedElements: doc.querySelectorAll('*').length,
      passedChecks: 100 - issues.length,
      failedChecks: issues.length,
      criticalIssues: issuesBySeverity.critical,
      seriousIssues: issuesBySeverity.serious,
      moderateIssues: issuesBySeverity.moderate,
      minorIssues: issuesBySeverity.minor,
      autoFixableIssues: issues.filter(i => i.autoFixable).length,
      issuesByCategory,
      issuesBySeverity
    }
  }

  private generateRecommendations(issues: AccessibilityIssue[], score: AccessibilityScore): string[] {
    const recommendations: string[] = []

    if (score.overall < 80) {
      recommendations.push('Focus on fixing critical and serious issues first to significantly improve accessibility.')
    }

    if (score.colorContrast < 70) {
      recommendations.push('Improve color contrast to ensure text is readable for users with visual impairments.')
    }

    if (score.keyboardNavigation < 70) {
      recommendations.push('Ensure all interactive elements are keyboard accessible.')
    }

    if (score.screenReader < 70) {
      recommendations.push('Add proper ARIA labels and semantic HTML for screen reader users.')
    }

    const autoFixableCount = issues.filter(i => i.autoFixable).length
    if (autoFixableCount > 0) {
      recommendations.push(`You can automatically fix ${autoFixableCount} issues using the AI-powered fix suggestions.`)
    }

    return recommendations
  }

  // AI-powered auto-fix methods
  async generateAIFix(issue: AccessibilityIssue): Promise<string> {
    // In a real implementation, this would call an AI service
    // For now, return the existing code fix if available
    return issue.codeFix?.after || 'AI fix not available for this issue'
  }

  async applyAIFix(issue: AccessibilityIssue, element: Element): Promise<boolean> {
    try {
      const fix = await this.generateAIFix(issue)
      
      if (issue.codeFix && issue.codeFix.language === 'html') {
        // Apply the fix to the element
        element.outerHTML = fix
        return true
      }
      
      return false
    } catch (error) {
      console.error('Failed to apply AI fix:', error)
      return false
    }
  }
}

// React hook for accessibility scanner
export function useAccessibilityScanner() {
  const scannerRef = useRef<AccessibilityScanner | undefined>(undefined)
  const [isScanning, setIsScanning] = useState(false)
  const [currentReport, setCurrentReport] = useState<AccessibilityReport | null>(null)
  const [scanHistory, setScanHistory] = useState<AccessibilityReport[]>([])

  useEffect(() => {
    scannerRef.current = new AccessibilityScanner()
  }, [])

  const scanPage = useCallback(async (url?: string) => {
    if (!scannerRef.current) return null

    setIsScanning(true)
    try {
      const report = await scannerRef.current.scanPage(url || window.location.href)
      setCurrentReport(report)
      setScanHistory(prev => [report, ...prev.slice(0, 9)]) // Keep last 10 scans
      return report
    } catch (error) {
      console.error('Scan failed:', error)
      return null
    } finally {
      setIsScanning(false)
    }
  }, [])

  const applyFix = useCallback(async (issueId: string, element: Element) => {
    if (!scannerRef.current || !currentReport) return false

    const issue = currentReport.issues.find(i => i.id === issueId)
    if (!issue) return false

    try {
      const success = await scannerRef.current.applyAIFix(issue, element)
      if (success) {
        // Re-scan to update the report
        await scanPage()
      }
      return success
    } catch (error) {
      console.error('Failed to apply fix:', error)
      return false
    }
  }, [currentReport, scanPage])

  const getIssuesBySeverity = useCallback((severity: AccessibilityIssue['severity']) => {
    if (!currentReport) return []
    return currentReport.issues.filter(issue => issue.severity === severity)
  }, [currentReport])

  const getAutoFixableIssues = useCallback(() => {
    if (!currentReport) return []
    return currentReport.issues.filter(issue => issue.autoFixable)
  }, [currentReport])

  return {
    isScanning,
    currentReport,
    scanHistory,
    scanPage,
    applyFix,
    getIssuesBySeverity,
    getAutoFixableIssues
  }
}

// Scan options interface
export interface ScanOptions {
  includeExperimental?: boolean
  testLevel?: 'A' | 'AA' | 'AAA'
  customRules?: string[]
  excludeSelectors?: string[]
}
