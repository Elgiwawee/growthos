'use client';

import { Component, type ReactNode } from 'react';

/** Isolates WebGL / Three.js failures to a clean static fallback without breaking the page. */
export class SceneBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
