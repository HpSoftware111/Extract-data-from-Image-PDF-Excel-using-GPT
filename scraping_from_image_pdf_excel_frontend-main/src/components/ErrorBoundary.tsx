import React, { type ReactNode, Component, Suspense } from 'react';

const LazyError = React.lazy(() => import('../pages/Error'));

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
    };
  }

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public render() {
    const { hasError } = this.state;
    const { children } = this.props;

    if (hasError) {
      return (
        <Suspense fallback={<div>Loading...</div>}>
          <LazyError code={500} />
        </Suspense>
      );
    }

    return children;
  }
}

export default ErrorBoundary;
