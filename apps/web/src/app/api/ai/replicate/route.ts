import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import Replicate from 'replicate';
import { RateLimiter } from '@/lib/rate-limiter';

// Validation schema for Replicate requests
const replicateRequestSchema = z.object({
  model: z.string().min(1, 'Model is required'),
  prompt: z.string().min(1, 'Prompt is required'),
  options: z.object({
    numOutputs: z.number().min(1).max(4).optional().default(1),
    aspectRatio: z.string().optional().default("1:1"),
    outputFormat: z.enum(["webp", "jpg", "png"]).optional().default("webp"),
    outputQuality: z.number().min(1).max(100).optional().default(80),
    negativePrompt: z.string().optional(),
    seed: z.number().optional(),
    numInferenceSteps: z.number().min(1).max(100).optional().default(25),
    guidanceScale: z.number().min(1).max(20).optional().default(7.5),
    customInputs: z.record(z.any()).optional()
  }).optional().default({})
});

// Rate limiting configuration
const rateLimitConfig = {
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute
  message: 'Too many image generation requests. Please try again later.'
};

// Available Replicate models with their configurations
const REPLICATE_MODELS = {
  'stability-ai/sdxl': {
    category: 'image-generation',
    description: 'High-quality image generation',
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 80,
      negative_prompt: "",
      num_inference_steps: 25,
      guidance_scale: 7.5
    }
  },
  'stability-ai/stable-diffusion-3': {
    category: 'image-generation',
    description: 'Latest Stable Diffusion 3 model',
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 80,
      negative_prompt: "",
      num_inference_steps: 28,
      guidance_scale: 7.5
    }
  },
  'black-forest-labs/flux-1.1-pro': {
    category: 'image-generation',
    description: 'Professional image generation',
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 80,
      guidance_scale: 3.5,
      num_inference_steps: 28
    }
  },
  'black-forest-labs/flux-schnell': {
    category: 'image-generation',
    description: 'Fast image generation',
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      guidance_scale: 3.5,
      num_inference_steps: 4
    }
  },
  'recraft-ai/recraft-v3': {
    category: 'image-generation',
    description: 'Design-focused image generation',
    defaultInputs: {
      num_outputs: 1,
      aspect_ratio: "1:1",
      output_format: "webp",
      output_quality: 80,
      guidance_scale: 7.5,
      num_inference_steps: 25
    }
  }
};

export async function POST(request: NextRequest) {
  try {
    // Apply rate limiting
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'anonymous';
    const rateLimitResult = await RateLimiter.getInstance().check(ip, rateLimitConfig);
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: rateLimitResult.message },
        { status: 429 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = replicateRequestSchema.parse(body);

    // Initialize Replicate client
    const replicate = new Replicate({
      auth: process.env.REPLICATE_API_TOKEN,
    });

    if (!process.env.REPLICATE_API_TOKEN) {
      return NextResponse.json(
        { error: 'Replicate API token not configured' },
        { status: 500 }
      );
    }

    // Get model configuration
    const modelConfig = REPLICATE_MODELS[validatedData.model as keyof typeof REPLICATE_MODELS];
    if (!modelConfig) {
      return NextResponse.json(
        { error: 'Model not supported' },
        { status: 400 }
      );
    }

    // Merge default inputs with user options
    const inputs = {
      ...modelConfig.defaultInputs,
      prompt: validatedData.prompt,
      ...validatedData.options
    };

    // Remove undefined values
    Object.keys(inputs).forEach(key => {
      if (inputs[key as keyof typeof inputs] === undefined) {
        delete inputs[key as keyof typeof inputs];
      }
    });

    console.log(`Generating image with ${validatedData.model}:`, {
      prompt: validatedData.prompt.substring(0, 100) + '...',
      model: validatedData.model,
      inputs: Object.keys(inputs)
    });

    // Run the model
    const startTime = Date.now();
    const output = await replicate.run(validatedData.model as any, {
      input: inputs
    });
    const duration = Date.now() - startTime;

    // Handle different output formats
    let result;
    if (Array.isArray(output)) {
      result = {
        type: 'array',
        data: output,
        count: output.length
      };
    } else if (typeof output === 'object' && output !== null) {
      result = {
        type: 'object',
        data: output
      };
    } else {
      result = {
        type: 'string',
        data: output
      };
    }

    // Log usage for analytics
    console.log(`Replicate generation completed:`, {
      model: validatedData.model,
      duration: `${duration}ms`,
      outputType: result.type,
      success: true
    });

    return NextResponse.json({
      success: true,
      model: validatedData.model,
      output: result,
      duration,
      metadata: {
        modelConfig,
        inputs: Object.keys(inputs)
      }
    });

  } catch (error) {
    console.error('Replicate API error:', error);

    // Handle specific Replicate errors
    if (error instanceof Error) {
      if (error.message.includes('401') || error.message.includes('unauthorized')) {
        return NextResponse.json(
          { error: 'Invalid Replicate API token' },
          { status: 401 }
        );
      }
      if (error.message.includes('429') || error.message.includes('rate limit')) {
        return NextResponse.json(
          { error: 'Rate limit exceeded. Please try again later.' },
          { status: 429 }
        );
      }
      if (error.message.includes('quota') || error.message.includes('credits')) {
        return NextResponse.json(
          { error: 'Insufficient credits. Please check your Replicate account.' },
          { status: 402 }
        );
      }
    }

    return NextResponse.json(
      { 
        error: 'Failed to generate image',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// GET endpoint to list available models
export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      models: Object.entries(REPLICATE_MODELS).map(([model, config]) => ({
        model,
        category: config.category,
        description: config.description,
        defaultInputs: config.defaultInputs
      })),
      categories: ['image-generation'],
      features: [
        'High-quality image generation',
        'Multiple aspect ratios',
        'Various output formats',
        'Custom parameters support',
        'Fast generation speeds'
      ]
    });
  } catch (error) {
    console.error('Error listing Replicate models:', error);
    return NextResponse.json(
      { error: 'Failed to list models' },
      { status: 500 }
    );
  }
}
