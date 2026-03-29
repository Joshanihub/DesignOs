import type { Meta, StoryObj } from '@storybook/react'
import { Button } from '@designos/ui'

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'The Button component is used for actions and navigation. It supports multiple variants, sizes, and states.',
      },
    },
    a11y: {
      config: {
        rules: [
          {
            // Enable color contrast checking
            id: 'color-contrast',
            enabled: true,
          },
          {
            // Enable keyboard navigation checking
            id: 'keyboard-navigation',
            enabled: true,
          },
        ],
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'],
      description: 'The visual style variant of the button',
    },
    size: {
      control: 'select',
      options: ['default', 'sm', 'lg', 'icon'],
      description: 'The size of the button',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the button is disabled',
    },
    loading: {
      control: 'boolean',
      description: 'Whether to show a loading state',
    },
    children: {
      control: 'text',
      description: 'The content inside the button',
    },
    onClick: {
      action: 'clicked',
      description: 'Click handler',
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

// Default button
export const Default: Story = {
  args: {
    children: 'Button',
  },
}

// Variants
export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Button variant="default">Default</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'All available button variants for different use cases.',
      },
    },
  },
}

// Sizes
export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Button size="sm">Small</Button>
      <Button size="default">Default</Button>
      <Button size="lg">Large</Button>
      <Button size="icon">
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </Button>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Different button sizes for various contexts.',
      },
    },
  },
}

// States
export const States: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Button>Normal</Button>
      <Button disabled>Disabled</Button>
      <Button loading>Loading</Button>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Different button states including disabled and loading.',
      },
    },
  },
}

// With Icons
export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Button>
        <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add Item
      </Button>
      <Button variant="outline">
        <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        Menu
      </Button>
      <Button variant="ghost">
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      </Button>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Buttons with icons for better visual communication.',
      },
    },
  },
}

// Interactive Example
export const Interactive: Story = {
  render: () => {
    const [count, setCount] = React.useState(0)
    
    return (
      <div className="flex flex-col items-center gap-4">
        <p className="text-lg font-semibold">Count: {count}</p>
        <div className="flex gap-2">
          <Button onClick={() => setCount(count - 1)} variant="outline">
            Decrease
          </Button>
          <Button onClick={() => setCount(count + 1)}>
            Increase
          </Button>
          <Button onClick={() => setCount(0)} variant="destructive">
            Reset
          </Button>
        </div>
      </div>
    )
  },
  parameters: {
    docs: {
      description: {
        story: 'Interactive example showing button click handlers.',
      },
    },
  },
}

// Accessibility Testing
export const Accessibility: Story = {
  args: {
    children: 'Accessible Button',
    'aria-label': 'Perform action',
    'aria-describedby': 'button-description',
  },
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Button {...args} />
      <p id="button-description" className="text-sm text-gray-600">
        This button demonstrates proper accessibility attributes.
      </p>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Button with proper accessibility attributes and ARIA support.',
      },
    },
    a11y: {
      // Run full accessibility checks
      disable: false,
    },
  },
}
