
interface ErrorPageProps {
  title: string;
  textPart1: string;
  textPart2?: string;
}

export const ErrorPage = ({
  title,
  textPart1,
  textPart2,
}: ErrorPageProps) => {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="flex max-w-lg flex-col items-center text-center">
        {/* Error Icon */}
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <span className="text-3xl text-red-600">!</span>
        </div>

        {/* Error Title */}
        <h1 className="mb-3 text-2xl font-semibold text-gray-900">
          {title}
        </h1>

        {/* Main Message */}
        <p className="mb-3 text-base text-gray-600">
          {textPart1}
        </p>

        {/* Secondary Message */}
        {textPart2 && (
          <p className="text-sm text-gray-500">
            {textPart2}
          </p>
        )}

        {/* Reload Button */}
        <button
          onClick={() => window.location.reload()}
          className="mt-6 rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    </div>
  );
};
