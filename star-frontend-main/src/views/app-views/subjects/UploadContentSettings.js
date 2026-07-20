import React from 'react';
import { Col, DatePicker, Form, Row, Switch } from 'antd';

const SETTING_ROWS = [
  {
    name: 'allowDownloads',
    title: 'Allow Downloads',
    description: 'Let students download for offline viewing',
  },
  {
    name: 'enableComments',
    title: 'Enable Comments',
    description: 'Allow student comments and discussions',
  },
  {
    name: 'showInRecommendations',
    title: 'Show in Recommendations',
    description: 'Include in suggested content',
  },
  {
    name: 'notifySubscribers',
    title: 'Notify Subscribers',
    description: 'Send notification to relevant students',
  },
];

export const SETTINGS_FORM_INITIAL = {
  allowDownloads: true,
  enableComments: true,
  showInRecommendations: true,
  notifySubscribers: true,
  publishAt: null,
  expiresAt: null,
};

export default function UploadContentSettings({ form }) {
  return (
    <>
      <h2 className="uc-section-title">Settings &amp; Options</h2>
      <Form
        form={form}
        layout="vertical"
        className="uc-settings-form"
        initialValues={SETTINGS_FORM_INITIAL}
      >
        <div className="uc-settings-list">
          {SETTING_ROWS.map((row) => (
            <div key={row.name} className="uc-setting-row">
              <div className="uc-setting-row__text">
                <div className="uc-setting-row__title">{row.title}</div>
                <div className="uc-setting-row__desc">{row.description}</div>
              </div>
              <Form.Item name={row.name} valuePropName="checked" noStyle>
                <Switch className="uc-setting-switch" />
              </Form.Item>
            </div>
          ))}
        </div>

        <Row gutter={[20, 0]} className="uc-settings-dates">
          <Col xs={24} md={12}>
            <Form.Item
              name="publishAt"
              label="Publish Date &amp; Time"
              rules={[{ required: true, message: 'Please select publish date' }]}
            >
              <DatePicker
                showTime
                className="uc-settings-date"
                placeholder="Select date"
                style={{ width: '100%' }}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="expiresAt" label="Expiry Date (Optional)">
              <DatePicker
                className="uc-settings-date"
                placeholder="Select date"
                style={{ width: '100%' }}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </>
  );
}
