import { Component } from 'react';
import { RotateCw } from '../assets/icons';
export default class ErrorBoundary extends Component {
  state = {
    hasError: false,
  };

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error, info) {
    console.error('Page rendering error:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <section
        className="error-boundary"
        role="alert"
        aria-live="assertive"
      >
        <div className="error-boundary__content">
          <div className="error-boundary__icon" aria-hidden="true">
            !
          </div>

          <span className="error-boundary__eyebrow">
            SOMETHING WENT WRONG
          </span>

          <h2 className="error-boundary__title">
            Oops! This page couldn't load.
          </h2>

          <p className="error-boundary__description">
            An unexpected error occurred while displaying this page.
            Please reload and try again.
          </p>

          <button
            type="button"
            className="error-boundary__button"
            onClick={this.handleReload}
          >
            Reload page
            <RotateCw size={16} aria-hidden="true" />
          </button>
        </div>
      </section>
    );
  }
}
