import { ErrorType } from '@/types/ai-provider';

export class ProviderError extends Error {
  public readonly type: ErrorType;
  public readonly code?: string;
  public readonly retryable: boolean;
  public readonly fallbackRecommended: boolean;

  constructor(
    type: ErrorType,
    message: string,
    code?: string,
    retryable: boolean = true,
    fallbackRecommended: boolean = false
  ) {
    super(message);
    this.name = 'ProviderError';
    this.type = type;
    this.code = code;
    this.retryable = retryable;
    this.fallbackRecommended = fallbackRecommended;
  }
}
