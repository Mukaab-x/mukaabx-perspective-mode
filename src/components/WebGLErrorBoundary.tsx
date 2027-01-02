import { Component, type ErrorInfo, type ReactNode } from 'react'

interface WebGLErrorBoundaryProps {
  readonly title: string
  readonly body: string
  readonly ctaLabel: string
  readonly onFallback: () => void
  readonly silent?: boolean
  readonly children: ReactNode
}

interface WebGLErrorBoundaryState {
  hasError: boolean
}

export class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  state: WebGLErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Handled cleanly via fallback UI without breaking the corporate site.
  }

  render() {
    if (this.state.hasError) {
      if (this.props.silent) {
        return null
      }
      return (
        <div className="webgl-fallback" role="alert">
          <div className="webgl-fallback-card">
            <div className="fallback-cube-mark" aria-hidden="true" />
            <h1 className="fallback-title">{this.props.title}</h1>
            <p className="fallback-body">{this.props.body}</p>
            <button
              type="button"
              className="btn btn-green"
              onClick={this.props.onFallback}
            >
              {this.props.ctaLabel}
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
