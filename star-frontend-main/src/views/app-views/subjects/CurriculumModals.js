import React, { useEffect } from 'react';
import { Form, Input, Select } from 'antd';
import CurriculumFormModal from './CurriculumFormModal';

const GRADE_OPTIONS = [6, 7, 8, 9, 10, 11, 12].map((g) => ({ value: g, label: `Grade ${g}` }));

const ICON_OPTIONS = [
  { value: 'math', label: '📐 Mathematics' },
  { value: 'science', label: '🔬 Science' },
];

const STATUS_OPTIONS = [
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
];

function RequiredLabel({ children }) {
  return (
    <span>
      {children} <span className="cm-form-modal__required">*</span>
    </span>
  );
}

export function AddSubjectModal({ open, classNum, onCancel, onSubmit }) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        grade: classNum || 6,
        icon: 'math',
      });
    }
  }, [open, classNum, form]);

  return (
    <CurriculumFormModal
      open={open}
      title="Add New Subject"
      onCancel={onCancel}
      confirmLabel="Create Subject"
      onConfirm={() => form.submit()}
    >
      <Form form={form} layout="vertical" className="cm-form-modal__form" onFinish={onSubmit}>
        <Form.Item
          name="name"
          label={<RequiredLabel>Subject Name</RequiredLabel>}
          rules={[{ required: true, message: 'Subject name is required' }]}
        >
          <Input placeholder="Write subject name" />
        </Form.Item>
        <Form.Item name="code" label="Subject Code">
          <Input placeholder="e.g. MATH-101" />
        </Form.Item>
        <Form.Item name="grade" label="Grade Level">
          <Select options={GRADE_OPTIONS} placeholder="Select grade" />
        </Form.Item>
        <Form.Item name="icon" label="Icon / Emoji">
          <Select options={ICON_OPTIONS} placeholder="Select icon" />
        </Form.Item>
      </Form>
    </CurriculumFormModal>
  );
}

export function CreateChapterModal({ open, subjectName, onCancel, onSubmit }) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) form.resetFields();
  }, [open, form]);

  return (
    <CurriculumFormModal
      open={open}
      title="Create New Chapter"
      subtitle={`Add a new chapter to ${subjectName || 'this subject'}.`}
      confirmLabel="Create Chapter"
      onCancel={onCancel}
      onConfirm={() => form.submit()}
    >
      <Form form={form} layout="vertical" className="cm-form-modal__form" onFinish={onSubmit}>
        <Form.Item
          name="serial"
          label={<RequiredLabel>Chapter Serial</RequiredLabel>}
          rules={[{ required: true, message: 'Chapter serial is required' }]}
        >
          <Input placeholder="Write your chapter serial" />
        </Form.Item>
        <Form.Item
          name="title"
          label={<RequiredLabel>Chapter Name</RequiredLabel>}
          rules={[{ required: true, message: 'Chapter name is required' }]}
        >
          <Input placeholder="Write your chapter Name" />
        </Form.Item>
      </Form>
    </CurriculumFormModal>
  );
}

export function EditChapterModal({ open, chapter, onCancel, onSubmit }) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open && chapter) {
      form.setFieldsValue({
        serial: String(chapter.number),
        title: chapter.title,
      });
    }
  }, [open, chapter, form]);

  return (
    <CurriculumFormModal
      open={open}
      title="Edit Chapter"
      subtitle="Edit Chapter Info"
      confirmLabel="Save"
      onCancel={onCancel}
      onConfirm={() => form.submit()}
    >
      <Form form={form} layout="vertical" className="cm-form-modal__form" onFinish={onSubmit}>
        <Form.Item
          name="serial"
          label={<RequiredLabel>Chapter Serial</RequiredLabel>}
          rules={[{ required: true, message: 'Chapter serial is required' }]}
        >
          <Input placeholder="Chapter serial" />
        </Form.Item>
        <Form.Item
          name="title"
          label={<RequiredLabel>Chapter Name</RequiredLabel>}
          rules={[{ required: true, message: 'Chapter name is required' }]}
        >
          <Input placeholder="Chapter name" />
        </Form.Item>
      </Form>
    </CurriculumFormModal>
  );
}

export function DeleteChapterModal({ open, chapterTitle, onCancel, onConfirm }) {
  return (
    <CurriculumFormModal
      open={open}
      title="Delete Chapter"
      confirmLabel="Delete"
      confirmDanger
      onCancel={onCancel}
      onConfirm={onConfirm}
      footer={undefined}
    >
      <p className="cm-form-modal__message">
        Are you sure you want to delete <strong>{chapterTitle}</strong>?
      </p>
    </CurriculumFormModal>
  );
}

export function AddTopicModal({ open, onCancel, onSubmit }) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) form.resetFields();
  }, [open, form]);

  return (
    <CurriculumFormModal
      open={open}
      title="Add Topic"
      subtitle="Add new topic"
      confirmLabel="Add Topic"
      onCancel={onCancel}
      onConfirm={() => form.submit()}
    >
      <Form form={form} layout="vertical" className="cm-form-modal__form" onFinish={onSubmit}>
        <Form.Item
          name="title"
          label={<RequiredLabel>Topic Name</RequiredLabel>}
          rules={[{ required: true, message: 'Topic name is required' }]}
        >
          <Input placeholder="Write your topic name" />
        </Form.Item>
      </Form>
    </CurriculumFormModal>
  );
}

export function EditTopicModal({ open, topic, onCancel, onSubmit }) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open && topic) {
      form.setFieldsValue({ title: topic.title });
    }
  }, [open, topic, form]);

  return (
    <CurriculumFormModal
      open={open}
      title="Edit Topic"
      subtitle="Update chapter information and details"
      confirmLabel="Save"
      onCancel={onCancel}
      onConfirm={() => form.submit()}
    >
      <Form form={form} layout="vertical" className="cm-form-modal__form" onFinish={onSubmit}>
        <Form.Item
          name="title"
          label={<RequiredLabel>Topic Name</RequiredLabel>}
          rules={[{ required: true, message: 'Topic name is required' }]}
        >
          <Input placeholder="Topic name" />
        </Form.Item>
      </Form>
    </CurriculumFormModal>
  );
}

export function DeleteContentModal({ open, contentTitle, onCancel, onConfirm }) {
  return (
    <CurriculumFormModal
      open={open}
      title={`Delete ${contentTitle || 'Content'}`}
      confirmLabel="Delete"
      confirmDanger
      onCancel={onCancel}
      onConfirm={onConfirm}
    >
      <p className="cm-form-modal__message">Are you sure you want to delete this?</p>
    </CurriculumFormModal>
  );
}

export function EditContentModal({ open, content, topics, onCancel, onSubmit }) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open && content) {
      form.setFieldsValue({
        title: content.title,
        topicId: content.topicId,
        status: content.status || 'published',
        description: content.description || '',
      });
    }
  }, [open, content, form]);

  const topicOptions = (topics || []).map((t) => ({
    value: t.id,
    label: t.title,
  }));

  return (
    <CurriculumFormModal
      open={open}
      title="Edit Content"
      subtitle="Update content details and information"
      confirmLabel="Save Changes"
      onCancel={onCancel}
      onConfirm={() => form.submit()}
      width={560}
    >
      <Form form={form} layout="vertical" className="cm-form-modal__form" onFinish={onSubmit}>
        <Form.Item
          name="title"
          label={<RequiredLabel>Content Name</RequiredLabel>}
          rules={[{ required: true, message: 'Content name is required' }]}
        >
          <Input placeholder="Content name" />
        </Form.Item>
        <Form.Item name="topicId" label="Assign to Topic">
          <Select options={topicOptions} placeholder="Select topic" />
        </Form.Item>
        <Form.Item name="status" label={<RequiredLabel>Status</RequiredLabel>}>
          <Select options={STATUS_OPTIONS} />
        </Form.Item>
        <Form.Item name="description" label="Description">
          <Input.TextArea rows={4} placeholder="Provide a detailed description of the content..." />
        </Form.Item>
      </Form>
    </CurriculumFormModal>
  );
}
