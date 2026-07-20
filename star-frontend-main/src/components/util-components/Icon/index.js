import React, { Component } from 'react';

export class Icon extends Component {
  render() {
    const { type, className, ...rest } = this.props;
    return <>{React.createElement(type, { className, ...rest })}</>;
  }
}

export default Icon;
