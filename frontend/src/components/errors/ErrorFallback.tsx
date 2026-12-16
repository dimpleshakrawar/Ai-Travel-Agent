import type { FallbackProps } from 'react-error-boundary';
import { isRouteErrorResponse, useRouteError } from 'react-router';
import { ErrorPage } from './ErrorPage';
// import { ErrorPage } from '@laerdal-medical/skills-react-ui/pages';

type ErrorDetails = {
  message: string;
  error?: unknown;
  status?: number;
  statusText?: string;
  data?: unknown;
  name?: string;
  stack?: string;
  code?: string;
  [key: string]: unknown;
};

const buildErrorDetails = (details: ErrorDetails) => details;

const getErrorDetails = (error: unknown): ErrorDetails => {
  // React Router error response
  if (isRouteErrorResponse(error)) {
    return buildErrorDetails({
      message: error.data?.message || 'Route error response',
      status: error.status,
      statusText: error.statusText,
      data: error.data,
    });
  }

  // Standard JavaScript Error
  if (error instanceof Error) {
    return buildErrorDetails({
      message: error.message,
      name: error.name,
      stack: error.stack,
    });
  }

  // API error object from api-client
  if (error && typeof error === 'object') {
    const apiError = error as { message?: string; status?: number; code?: string; traceId?: string };
    return buildErrorDetails({
      message: apiError.message || 'Non-error object thrown',
      status: apiError.status,
      code: apiError.code,
      traceId: apiError.traceId,
    });
  }

  // Unknown error type (primitive, null, etc.)
  return buildErrorDetails({
    message: 'Non-error thrown',
    error,
  });
};

interface ErrorCategory {
  titleKey: string;
  messageKey: string;
}

const getErrorCategory = (status?: number): ErrorCategory => {
  // Network error
  if (status === 0) {
    return {
      titleKey: 'errors.networkError.title',
      messageKey: 'errors.networkError.message',
    };
  }

  // Bad request
  if (status === 400) {
    return {
      titleKey: 'errors.badRequest.title',
      messageKey: 'errors.badRequest.message',
    };
  }

  // Unauthorized
  if (status === 401) {
    return {
      titleKey: 'errors.unauthorized.title',
      messageKey: 'errors.unauthorized.message',
    };
  }

  // Forbidden
  if (status === 403) {
    return {
      titleKey: 'errors.forbidden.title',
      messageKey: 'errors.forbidden.message',
    };
  }

  // Not found
  if (status === 404) {
    return {
      titleKey: 'errors.notFound.title',
      messageKey: 'errors.notFound.message',
    };
  }

  // Server errors
  if (status && status >= 500) {
    return {
      titleKey: 'errors.serverError.title',
      messageKey: 'errors.serverError.message',
    };
  }

  // Default
  return {
    titleKey: 'errors.default.title',
    messageKey: 'errors.default.message',
  };
};

export const ErrorFallback = (props?: Partial<FallbackProps>) => {
  const routeError = useRouteError();
  const error = routeError ?? props?.error;

  const errorDetails = getErrorDetails(error);
  const category = getErrorCategory(errorDetails.status);

  console.error('Error caught:', errorDetails);
  // TODO: Send to error tracking service (Datadog, Sentry, etc.)

  const title = (category.titleKey);
  const baseMessage = (category.messageKey);

  // Always show support message (never expose API error details)
  const secondaryMessage = "errors.contactSupport"

  const traceId = errorDetails.traceId as string | undefined;
  const rumContext = (window as unknown as { DD_RUM?: { getInternalContext?: () => { session_id?: string; view?: { id?: string } } } })
    .DD_RUM?.getInternalContext?.();

  const viewId = rumContext?.view?.id;
  const referenceLabel = traceId
    ? `Trace ID: ${traceId}${viewId ? ` | View ID: ${viewId}` : ''}`
    : viewId
      ? `View ID: ${viewId}`
      : undefined;

  const secondaryContent = referenceLabel
    ? (<>{secondaryMessage}<br />{referenceLabel}</>) as unknown as string
    : secondaryMessage;

  return (
    <div className="error-fallback-wrapper">
    <ErrorPage
      title={title}
      textPart1={baseMessage}
      textPart2={secondaryContent}
    />
    </div>
  );
};
