import { Component, type ReactNode } from 'react';

/** Keeps one broken section from blanking the whole screen and shows what went wrong. */
export class ErrorBoundary extends Component<{ label: string; children: ReactNode }, { err?: Error }> {
  state: { err?: Error } = {};
  static getDerivedStateFromError(err: Error) { return { err }; }
  componentDidCatch(err: Error) { console.error(`[${this.props.label}]`, err); }
  render() {
    const { err } = this.state;
    if (!err) return this.props.children;
    return (
      <div className="notice">
        <b>{this.props.label} couldn't load.</b>
        <p className="small">The rest of the screen still works. Error: {err.message || String(err)}</p>
        <button className="btn small" onClick={() => this.setState({ err: undefined })}>Try again</button>
      </div>
    );
  }
}
