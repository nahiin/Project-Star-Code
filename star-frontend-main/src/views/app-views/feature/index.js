import React from 'react';
import { Card, Typography } from 'antd';

const { Title, Paragraph } = Typography;

/** Placeholder for routes that do not have a dedicated screen yet. */
function FeaturePlaceholder() {
  return (
    <Card>
      <Title level={4}>Coming soon</Title>
      <Paragraph>This section does not have a screen wired up yet.</Paragraph>
    </Card>
  );
}

export default FeaturePlaceholder;
