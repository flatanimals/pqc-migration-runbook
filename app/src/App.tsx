import {SanityApp} from '@sanity/sdk-react'
import {Component, type ErrorInfo, type ReactNode, Suspense} from 'react'

import {sanityConfig} from './sanity'
import {Workbench} from './Workbench'

function Loading({label = 'Loading…'}: {label?: string}) {
  return (
    <div className="loading" role="status" aria-live="polite">
      {label}
    </div>
  )
}

class ErrorPanel extends Component<{children: ReactNode}, {error: Error | null}> {
  state = {error: null as Error | null}

  static getDerivedStateFromError(error: Error) {
    return {error}
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Workbench error', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="error" role="alert">
          <strong>Something went wrong.</strong>
          <pre>{this.state.error.message}</pre>
        </div>
      )
    }
    return this.props.children
  }
}

export function App() {
  return (
    <ErrorPanel>
      <SanityApp config={sanityConfig} fallback={<Loading label="Connecting to Sanity…" />}>
        <Suspense fallback={<Loading />}>
          <Workbench />
        </Suspense>
      </SanityApp>
    </ErrorPanel>
  )
}
