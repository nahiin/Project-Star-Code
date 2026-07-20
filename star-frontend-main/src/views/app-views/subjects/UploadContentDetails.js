import React from 'react';
import { Col, Form, Input, Row, Select } from 'antd';

const GRADE_OPTIONS = [
  { value: 'class-6', label: 'Class 6' },
  { value: 'class-7', label: 'Class 7' },
  { value: 'class-8', label: 'Class 8' },
  { value: 'class-9', label: 'Class 9' },
  { value: 'class-10', label: 'Class 10' },
];

const SUBJECT_OPTIONS = [
  { value: 'math', label: 'Math' },
  { value: 'science', label: 'Science' },
  { value: 'english', label: 'English' },
  { value: 'history', label: 'History' },
];

const CHAPTER_OPTIONS = [
  { value: 'chapter-1', label: 'Chapter 1: Algebra' },
  { value: 'chapter-2', label: 'Chapter 2: Geometry' },
  { value: 'chapter-3', label: 'Chapter 3: Trigonometry' },
];

const TOPIC_OPTIONS = [
  { value: 'introduction', label: 'Introduction' },
  { value: 'algebra', label: 'Algebra' },
  { value: 'basics', label: 'Basics' },
  { value: 'advanced', label: 'Advanced' },
];

const ACCESS_OPTIONS = [
  { value: 'free', label: 'Free' },
  { value: 'premium', label: 'Premium' },
  { value: 'restricted', label: 'Restricted' },
];

const DIFFICULTY_OPTIONS = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

export const DETAILS_FORM_INITIAL = {
  gradeLevel: 'class-6',
  subject: 'math',
  chapter: 'chapter-1',
  topic: 'algebra',
  accessLevel: 'premium',
  difficulty: 'medium',
  description: 'This is a description',
  tags: ['geekblue'],
};

function DifficultySegmented({ value, onChange }) {
  return (
    <div className="uc-difficulty" role="group" aria-label="Difficulty level">
      <div className="uc-difficulty__group">
        {DIFFICULTY_OPTIONS.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              className={`uc-difficulty__btn${active ? ' uc-difficulty__btn--active' : ''}`}
              aria-pressed={active}
              onClick={() => onChange?.(opt.value)}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function UploadContentDetails({ form }) {
  return (
    <>
      <h2 className="uc-section-title">Content Details</h2>
      <Form
        form={form}
        layout="vertical"
        className="uc-details-form"
        initialValues={DETAILS_FORM_INITIAL}
        requiredMark
      >
        <Row gutter={[20, 0]}>
          <Col xs={24} md={12}>
            <Form.Item
              name="gradeLevel"
              label="Grade Level"
              rules={[{ required: true, message: 'Please select grade level' }]}
            >
              <Select options={GRADE_OPTIONS} placeholder="Select grade" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="subject"
              label="Select Subject"
              rules={[{ required: true, message: 'Please select subject' }]}
            >
              <Select options={SUBJECT_OPTIONS} placeholder="Select subject" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="chapter"
              label="Select Chapter"
              rules={[{ required: true, message: 'Please select chapter' }]}
            >
              <Select options={CHAPTER_OPTIONS} placeholder="Select chapter" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="topic"
              label="Select Topic"
              rules={[{ required: true, message: 'Please select topic' }]}
            >
              <Select options={TOPIC_OPTIONS} placeholder="Select topic" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="accessLevel"
              label="Access Level"
              rules={[{ required: true, message: 'Please select access level' }]}
            >
              <Select options={ACCESS_OPTIONS} placeholder="Select access level" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="difficulty"
              label="Difficulty Level"
              rules={[{ required: true, message: 'Please select difficulty' }]}
            >
              <DifficultySegmented />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="description" label="Description">
          <Input.TextArea
            rows={5}
            placeholder="Enter a description for this content"
            className="uc-details-textarea"
          />
        </Form.Item>

        <Form.Item name="tags" label="Add Tags">
          <Select
            mode="tags"
            placeholder="Type and press enter to add tags"
            className="uc-tags-select"
            tokenSeparators={[',']}
            open={false}
            suffixIcon={null}
          />
        </Form.Item>
      </Form>
    </>
  );
}
