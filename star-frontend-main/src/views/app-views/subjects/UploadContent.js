import React, { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Button, Form } from 'antd';
import UploadContentDetails from './UploadContentDetails';
import UploadContentSettings from './UploadContentSettings';
import UploadContentSuccessModal from './UploadContentSuccessModal';
import { buildUploadSuccessMessage } from './uploadContentLabels';
import {
  UploadOutlined,
  FileTextOutlined,
  SettingOutlined,
  CheckOutlined,
  PlaySquareOutlined,
  FileOutlined,
  ReadOutlined,
  FormOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import './UploadContent.css';

const SUBJECTS_LIST_PATH = `${APP_PREFIX_PATH}/subjects`;

const WIZARD_STEPS = [
  { key: 'upload', title: 'Upload', Icon: UploadOutlined },
  { key: 'details', title: 'Details', Icon: FileTextOutlined },
  { key: 'settings', title: 'Settings', Icon: SettingOutlined },
];

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '—';
  const mb = bytes / (1024 * 1024);
  if (mb < 0.01) return '< 0.01 MB';
  return `${mb.toFixed(2)} MB`;
}

const CONTENT_TYPES = [
  {
    key: 'video',
    title: 'Video',
    description: 'MP4, WebM (max 2GB)',
    icon: PlaySquareOutlined,
    accept: '.mp4,.webm,video/mp4,video/webm',
    draggerHint: 'Supports MP4, WebM (max 2GB)',
  },
  {
    key: 'document',
    title: 'Document',
    description: 'PDF, DOCX (max 50MB)',
    icon: FileOutlined,
    accept: '.pdf,.doc,.docx',
    draggerHint: 'Supports PDF, DOCX (max 50MB)',
  },
  {
    key: 'review',
    title: 'Review Material',
    description: 'PDF, PPT (max 50MB)',
    icon: ReadOutlined,
    accept: '.pdf,.ppt,.pptx',
    draggerHint: 'Supports PDF, PPT (max 50MB)',
  },
  {
    key: 'revision',
    title: 'Revision Notes',
    description: 'PDF, DOCX (max 50MB)',
    icon: FormOutlined,
    accept: '.pdf,.doc,.docx',
    draggerHint: 'Supports PDF, DOCX (max 50MB)',
  },
];

export default function UploadContent() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [contentType, setContentType] = useState('video');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [detailsForm] = Form.useForm();
  const [settingsForm] = Form.useForm();
  const [successOpen, setSuccessOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const progressTimersRef = useRef({});

  const selectedType = useMemo(
    () => CONTENT_TYPES.find((t) => t.key === contentType) || CONTENT_TYPES[0],
    [contentType],
  );

  const clearProgressTimers = useCallback(() => {
    Object.values(progressTimersRef.current).forEach(clearInterval);
    progressTimersRef.current = {};
  }, []);

  useEffect(() => () => clearProgressTimers(), [clearProgressTimers]);

  const removeUploadedFile = useCallback((uid) => {
    if (progressTimersRef.current[uid]) {
      clearInterval(progressTimersRef.current[uid]);
      delete progressTimersRef.current[uid];
    }
    setUploadedFiles((prev) => prev.filter((f) => f.uid !== uid));
  }, []);

  const simulateUploadProgress = useCallback((uid) => {
    if (progressTimersRef.current[uid]) clearInterval(progressTimersRef.current[uid]);

    progressTimersRef.current[uid] = setInterval(() => {
      setUploadedFiles((prev) => {
        let done = false;
        const next = prev.map((f) => {
          if (f.uid !== uid) return f;
          const step = 6 + Math.floor(Math.random() * 14);
          const percent = Math.min(f.percent + step, 100);
          if (percent >= 100) done = true;
          return { ...f, percent };
        });
        if (done) {
          clearInterval(progressTimersRef.current[uid]);
          delete progressTimersRef.current[uid];
        }
        return next;
      });
    }, 220);
  }, []);

  const handleFilesSelected = useCallback(
    (file) => {
      const uid = `${file.uid || file.name}-${Date.now()}`;
      const entry = {
        uid,
        name: file.name,
        size: file.size,
        percent: 0,
      };
      setUploadedFiles((prev) => [...prev, entry]);
      simulateUploadProgress(uid);
      return false;
    },
    [simulateUploadProgress],
  );

  const goBackToList = useCallback(() => {
    clearProgressTimers();
    navigate(SUBJECTS_LIST_PATH);
  }, [navigate, clearProgressTimers]);

  const handleCancel = useCallback(() => {
    if (current > 0) {
      setCurrent((c) => c - 1);
    } else {
      goBackToList();
    }
  }, [current, goBackToList]);

  const handleContinue = useCallback(async () => {
    if (current === 1) {
      try {
        await detailsForm.validateFields();
      } catch {
        return;
      }
    }
    if (current === 2) {
      try {
        await settingsForm.validateFields();
      } catch {
        return;
      }
      const details = detailsForm.getFieldsValue();
      setSuccessMessage(buildUploadSuccessMessage(details));
      setSuccessOpen(true);
      return;
    }
    if (current < 2) {
      setCurrent((c) => c + 1);
    }
  }, [current, detailsForm, settingsForm]);

  const handleSuccessDone = useCallback(() => {
    setSuccessOpen(false);
    goBackToList();
  }, [goBackToList]);

  return (
    <div className="uc-page">
      <div className="uc-inner">
        <h1 className="uc-header-title">Upload Content</h1>
        <p className="uc-header-sub">Upload educational content in multiple steps</p>

        <div className="uc-steps-shell">
          <nav className="uc-stepper" aria-label="Upload steps">
            <div className="uc-stepper__track">
              {WIZARD_STEPS.map((step, index) => {
                const status =
                  index < current ? 'finish' : index === current ? 'process' : 'wait';
                const Icon = step.Icon;
                const showLeftLine = index > 0;
                const showRightLine = index < WIZARD_STEPS.length - 1;
                return (
                  <div
                    key={step.key}
                    className={`uc-stepper__col uc-stepper__col--${status}`}
                    aria-current={status === 'process' ? 'step' : undefined}
                  >
                    <div className="uc-stepper__icons-band">
                      {showLeftLine ? (
                        <span className="uc-stepper__track-line uc-stepper__track-line--left" aria-hidden />
                      ) : null}
                      {showRightLine ? (
                        <span className="uc-stepper__track-line uc-stepper__track-line--right" aria-hidden />
                      ) : null}
                      <div className="uc-stepper__dot">
                        {status === 'finish' ? (
                          <CheckOutlined className="uc-stepper__glyph" aria-hidden />
                        ) : (
                          <Icon className="uc-stepper__glyph" aria-hidden />
                        )}
                      </div>
                    </div>
                    <span className="uc-stepper__label">{step.title}</span>
                  </div>
                );
              })}
            </div>
          </nav>
        </div>

        <div className="uc-main-card">
          {current === 0 && (
            <>
              <h2 className="uc-section-title">Select Content Type</h2>
              <div className="uc-type-grid">
                {CONTENT_TYPES.map((item) => {
                  const Icon = item.icon;
                  const selected = contentType === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      className={`uc-type-card${selected ? ' uc-type-card--selected' : ''}`}
                      onClick={() => setContentType(item.key)}
                    >
                      <Icon className="uc-type-card__icon" aria-hidden />
                      <div className="uc-type-card__title">{item.title}</div>
                      <div className="uc-type-card__desc">{item.description}</div>
                    </button>
                  );
                })}
              </div>

              <h2 className="uc-section-title">Upload Files</h2>
              <Upload.Dragger
                name="file"
                multiple
                accept={selectedType.accept}
                className="uc-dragger"
                showUploadList={false}
                beforeUpload={handleFilesSelected}
              >
                <p className="uc-dragger-icon">
                  <UploadOutlined />
                </p>
                <p className="uc-dragger-title">Drop files here or click to browse</p>
                <p className="uc-dragger-hint">{selectedType.draggerHint}</p>
              </Upload.Dragger>

              {uploadedFiles.length > 0 ? (
                <section className="uc-uploaded" aria-label="Uploaded files">
                  <h3 className="uc-uploaded__title">
                    Uploaded Files ({uploadedFiles.length})
                  </h3>
                  <ul className="uc-uploaded__list">
                    {uploadedFiles.map((file) => {
                      const FileIcon =
                        contentType === 'video' ? PlaySquareOutlined : FileOutlined;
                      const isComplete = file.percent >= 100;
                      return (
                        <li key={file.uid} className="uc-uploaded__item">
                          <div className="uc-uploaded__meta">
                            <span className="uc-uploaded__icon" aria-hidden>
                              <FileIcon />
                            </span>
                            <div className="uc-uploaded__info">
                              <span className="uc-uploaded__name">{file.name}</span>
                              <span className="uc-uploaded__size">{formatFileSize(file.size)}</span>
                            </div>
                          </div>
                          <div className="uc-uploaded__actions">
                            <div className="uc-uploaded__progress">
                              <div
                                className="uc-uploaded__progress-track"
                                role="progressbar"
                                aria-valuenow={file.percent}
                                aria-valuemin={0}
                                aria-valuemax={100}
                              >
                                <div
                                  className="uc-uploaded__progress-fill"
                                  style={{ width: `${file.percent}%` }}
                                />
                              </div>
                              <span
                                className={`uc-uploaded__percent${
                                  isComplete ? ' uc-uploaded__percent--done' : ''
                                }`}
                              >
                                {file.percent}%
                              </span>
                            </div>
                            <button
                              type="button"
                              className="uc-uploaded__remove"
                              aria-label={`Remove ${file.name}`}
                              onClick={() => removeUploadedFile(file.uid)}
                            >
                              <CloseOutlined />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ) : null}
            </>
          )}

          {current === 1 ? <UploadContentDetails form={detailsForm} /> : null}

          {current === 2 ? <UploadContentSettings form={settingsForm} /> : null}
        </div>

        <div className="uc-footer">
          <Button type="default" className="uc-btn-cancel" onClick={handleCancel}>
            {current === 0 ? 'Cancel' : 'Back'}
          </Button>
          <Button type="primary" className="uc-btn-continue" onClick={handleContinue}>
            Continue
          </Button>
        </div>
      </div>

      <UploadContentSuccessModal
        open={successOpen}
        message={successMessage}
        onDone={handleSuccessDone}
      />
    </div>
  );
}
