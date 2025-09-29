// eslint-disable-next-line no-restricted-syntax -- We need React types for SVG component
import * as React from 'react';

import 'vite/client';

type GitCommitHash = string;

declare global {
  const __GIT_COMMIT__: GitCommitHash;
  const __CORALOGIX_PUBLIC_KEY__: string;
  const __CORALOGIX_APPLICATION_NAME__: string;

  interface Window {
    /**
     * This is a global variable that is set when the app is hydrated. It is
     * used to verify that the app is hydrated in e2e tests.
     */
    __APP_HYDRATED?: boolean;
  }
}

declare module '*.svg' {
  export const ReactComponent: React.FunctionComponent<
    React.SVGProps<SVGSVGElement> & { title?: string }
  >;

  export const defaultProps: Partial<React.SVGProps<SVGSVGElement>>;

  export default ReactComponent;
}
