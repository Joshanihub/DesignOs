import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ type: string }> }
) {
  try {
    const { type } = await params

    if (!prisma) {
       return NextResponse.json({ error: 'Database not initialized' }, { status: 500 })
    }

    switch (type) {
      case 'frameworks':
        const frameworks = await prisma.designFramework.findMany({ where: { isActive: true } })
        return NextResponse.json({ frameworks })
      
      case 'styles':
        const styles = await prisma.designStyle.findMany({ where: { isActive: true } })
        return NextResponse.json({ styles })
      
      case 'modes':
        const modes = await prisma.designMode.findMany({ where: { isActive: true } })
        return NextResponse.json({ modes })
      
      case 'industries':
        const industries = await prisma.industry.findMany({ where: { isActive: true } })
        return NextResponse.json({ industries })
      
      case 'color-themes':
        const colorThemes = await prisma.colorTheme.findMany({ where: { isActive: true } })
        return NextResponse.json({ colorThemes })
      
      case 'device-presets':
        const devicePresets = await prisma.devicePreset.findMany({ where: { isActive: true } })
        return NextResponse.json({ devicePresets })
      
      case 'quick-prompts':
        const quickPrompts = await prisma.quickPrompt.findMany({ where: { isActive: true } })
        return NextResponse.json({ quickPrompts })
      
      case 'export-options':
        const exportOptions = await prisma.exportOption.findMany({ where: { isActive: true } })
        return NextResponse.json({ exportOptions })

      default:
        return NextResponse.json({ error: 'Invalid config type' }, { status: 400 })
    }
  } catch (error) {
    console.error(`Error fetching config:`, error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
