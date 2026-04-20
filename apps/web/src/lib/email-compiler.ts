import { EmailBlock } from '@/components/email/visual-builder'

/**
 * Compiles a list of DesignOS EmailBlocks into a cross-client safe HTML string.
 * It uses strict <table> based layouts with inline CSS to maximize compatibility.
 */
export function compileEmailBlocksToHTML(blocks: EmailBlock[]): string {
  const containerStyle = `
    width: 100%;
    max-width: 600px;
    margin: 0 auto;
    font-family: Arial, Helvetica, sans-serif;
    background-color: #ffffff;
    border-collapse: collapse;
  `

  const bodyStyle = `
    background-color: #f6f9fc;
    margin: 0;
    padding: 20px 0;
    -webkit-font-smoothing: antialiased;
  `

  const renderContent = () => {
    return blocks.map(block => {
      const { type, content, styles } = block
      
      const blockStyles = [
        styles.padding ? `padding: ${styles.padding};` : '',
        styles.backgroundColor ? `background-color: ${styles.backgroundColor};` : '',
        styles.textAlign ? `text-align: ${styles.textAlign};` : '',
        styles.color ? `color: ${styles.color};` : '',
      ].filter(Boolean).join(' ')

      let elementHtml = ''

      switch (type) {
        case 'header':
          if (content.src) {
            elementHtml = `<img src="${content.src}" alt="${content.alt}" style="max-height: 60px; max-width: 100%; border: 0; display: inline-block;" />`
          } else {
            elementHtml = `<h1 style="margin: 0; font-size: 24px; font-weight: bold; color: ${styles.color};">${content.text || ''}</h1>`
          }
          break

        case 'hero':
          elementHtml = `<img src="${content.src}" alt="${content.alt}" style="width: 100%; max-width: 600px; height: auto; display: block; border: 0;" />`
          break

        case 'text':
          const paragraphs = (content.text || '').split('\\n').map(p => 
            `<p style="margin: 0 0 12px 0; font-size: ${styles.fontSize || '16px'}; line-height: 1.6; color: ${styles.color};">${p}</p>`
          ).join('')
          elementHtml = paragraphs
          break

        case 'button':
          const btnBg = styles.backgroundColor
          const btnColor = styles.color === '#ffffff' && btnBg !== '#ffffff' ? '#ffffff' : styles.color
          elementHtml = `
            <table border="0" cellpadding="0" cellspacing="0" style="margin: 0 auto;">
              <tr>
                <td align="center" bgcolor="${btnBg}" style="border-radius: ${styles.borderRadius || '4px'};">
                  <a href="${content.url}" target="_blank" style="display: inline-block; padding: ${styles.padding || '12px 24px'}; color: ${btnColor}; font-size: ${styles.fontSize || '16px'}; font-family: Arial, sans-serif; font-weight: bold; text-decoration: none; border-radius: ${styles.borderRadius || '4px'};">
                    ${content.text}
                  </a>
                </td>
              </tr>
            </table>
          `
          break

        case 'divider':
          elementHtml = `<div style="height: 1px; line-height: 1px; font-size: 1px; background-color: ${styles.backgroundColor}; width: 100%;">&nbsp;</div>`
          break

        case 'footer':
          const footerLines = (content.text || '').split('\\n').map(p => 
            `<p style="margin: 0 0 8px 0; font-size: ${styles.fontSize || '12px'}; line-height: 1.4; color: ${styles.color};">${p}</p>`
          ).join('')
          elementHtml = footerLines
          break
      }

      return `
        <tr>
          <td align="${styles.textAlign || 'center'}" style="${blockStyles}">
            ${elementHtml}
          </td>
        </tr>
      `
    }).join('\\n')
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>DesignOS Email</title>
  <style type="text/css">
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; }
    img { border: 0; outline: none; text-decoration: none; }
    table { border-collapse: collapse !important; }
    body { margin: 0 !important; padding: 0 !important; width: 100% !important; }
  </style>
</head>
<body style="${bodyStyle}">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="#f6f9fc">
    <tr>
      <td align="center" style="padding: 20px 10px;">
        <!--[if (gte mso 9)|(IE)]>
        <table align="center" border="0" cellspacing="0" cellpadding="0" width="600">
        <tr>
        <td align="center" valign="top" width="600">
        <![endif]-->
        <table border="0" cellpadding="0" cellspacing="0" style="${containerStyle}">
          ${renderContent()}
        </table>
        <!--[if (gte mso 9)|(IE)]>
        </td>
        </tr>
        </table>
        <![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`
}
