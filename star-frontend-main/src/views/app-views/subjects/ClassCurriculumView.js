import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input } from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  DeleteOutlined,
  EyeOutlined,
  EditOutlined,
  PlayCircleOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  CustomerServiceOutlined,
  CalculatorOutlined,
  ExperimentOutlined,
} from '@ant-design/icons';
import { ArrowDown01Icon, ArrowUp01Icon } from '@hugeicons/core-free-icons';
import HugeIcon from 'components/util-components/HugeIcon';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { useCurriculumState } from './useCurriculumState';
import {
  AddSubjectModal,
  CreateChapterModal,
  EditChapterModal,
  DeleteChapterModal,
  AddTopicModal,
  EditTopicModal,
  DeleteContentModal,
  EditContentModal,
} from './CurriculumModals';

const UPLOAD_CONTENT_PATH = `${APP_PREFIX_PATH}/subjects/upload`;

const SUBJECT_ICONS = {
  math: CalculatorOutlined,
  science: ExperimentOutlined,
};

const ITEM_ICONS = {
  video: PlayCircleOutlined,
  pdf: FilePdfOutlined,
  doc: FileTextOutlined,
  audio: CustomerServiceOutlined,
};

function CountPill({ value }) {
  return <span className="cm-pill-badge">{value}</span>;
}

function ExpandChevron({ expanded, size = 18 }) {
  return (
    <HugeIcon
      icon={expanded ? ArrowUp01Icon : ArrowDown01Icon}
      size={size}
      strokeWidth={2}
    />
  );
}

function ContentItemRow({ item, onView, onEdit }) {
  const Icon = ITEM_ICONS[item.type] || FileTextOutlined;
  return (
    <div className="cm-content-item">
      <div className="cm-content-item__icon" aria-hidden>
        <Icon />
      </div>
      <div className="cm-content-item__body">
        <div className="cm-content-item__title">{item.title}</div>
        <div className="cm-content-item__meta">{item.meta}</div>
      </div>
      <div className="cm-content-item__actions">
        <button
          type="button"
          className="cm-icon-btn"
          aria-label="View / delete"
          onClick={() => onView(item)}
        >
          <EyeOutlined />
        </button>
        <button type="button" className="cm-icon-btn" aria-label="Edit" onClick={() => onEdit(item)}>
          <EditOutlined />
        </button>
        <button
          type="button"
          className="cm-icon-btn cm-icon-btn--danger"
          aria-label="Delete"
          onClick={() => onView(item)}
        >
          <DeleteOutlined />
        </button>
      </div>
    </div>
  );
}

function TopicCard({
  topic,
  expanded,
  onToggle,
  onAddContent,
  onEditTopic,
  onViewContent,
  onEditContent,
}) {
  const contentItemCount = topic.items?.length > 0 ? topic.items.length : topic.itemCount;
  const hasItems = topic.items?.length > 0;

  return (
    <div className={`cm-topic-card${expanded ? ' cm-topic-card--open' : ''}`}>
      <div className="cm-topic-card__head">
        <div className="cm-topic-card__info">
          <span className="cm-topic-card__num">{topic.number}</span>
          <div>
            <div className="cm-topic-card__title">{topic.title}</div>
            <div className="cm-topic-card__sub">{topic.itemCount} content items</div>
          </div>
        </div>
        <div className="cm-topic-card__actions">
          <button type="button" className="cm-icon-btn" aria-label="Add content" onClick={onAddContent}>
            <PlusOutlined />
          </button>
          <button type="button" className="cm-icon-btn" aria-label="Edit topic" onClick={onEditTopic}>
            <EditOutlined />
          </button>
          <button
            type="button"
            className="cm-icon-btn"
            aria-label={expanded ? 'Collapse' : 'Expand'}
            onClick={onToggle}
          >
            <ExpandChevron expanded={expanded} />
          </button>
        </div>
      </div>
      {expanded ? (
        <div className="cm-topic-card__body">
          <div className="cm-topic-card__items-label">
            Content Items <CountPill value={contentItemCount} />
          </div>
          {hasItems ? (
            <div className="cm-content-items">
              {topic.items.map((item) => (
                <ContentItemRow
                  key={item.id}
                  item={item}
                  onView={onViewContent}
                  onEdit={onEditContent}
                />
              ))}
            </div>
          ) : (
            <p className="cm-topic-card__empty">No content items yet.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}

export default function ClassCurriculumView({ classNum }) {
  const navigate = useNavigate();
  const curriculum = useCurriculumState(classNum);

  const [modal, setModal] = useState(null);

  const closeModal = useCallback(() => setModal(null), []);

  const goToUpload = useCallback(
    (extra = {}) => {
      navigate(UPLOAD_CONTENT_PATH, {
        state: {
          classNum,
          chapterId: curriculum.selectedChapterId,
          ...extra,
        },
      });
    },
    [navigate, classNum, curriculum.selectedChapterId],
  );

  const openCreateChapter = (subjectId, subjectName) => {
    setModal({ type: 'createChapter', subjectId, subjectName });
  };

  const SubjectIcon = curriculum.selectedChapter?.subject
    ? SUBJECT_ICONS[curriculum.selectedChapter.subject.icon] || CalculatorOutlined
    : CalculatorOutlined;

  return (
    <>
      <div className="cm-curriculum">
        <aside className="cm-curriculum-sidebar">
          <div className="cm-curriculum-sidebar__head">
            <h2 className="cm-curriculum-sidebar__title">Subjects</h2>
            <Button
              type="default"
              className="cm-btn-outline"
              icon={<PlusOutlined />}
              onClick={() => setModal({ type: 'addSubject' })}
            >
              Add Subject
            </Button>
          </div>
          <Input
            className="cm-curriculum-search"
            placeholder="Search subject"
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            allowClear
            value={curriculum.subjectSearch}
            onChange={(e) => curriculum.setSubjectSearch(e.target.value)}
          />
          <div className="cm-subject-list">
            {curriculum.filteredSubjects.map((subject) => {
              const Icon = SUBJECT_ICONS[subject.icon] || CalculatorOutlined;
              const isOpen = curriculum.openSubjects[subject.id];
              return (
                <div key={subject.id} className={`cm-subject-card${isOpen ? ' cm-subject-card--open' : ''}`}>
                  <div className="cm-subject-card__head">
                    <div className="cm-subject-card__icon" aria-hidden>
                      <Icon />
                    </div>
                    <div className="cm-subject-card__meta">
                      <div className="cm-subject-card__name">{subject.name}</div>
                      <div className="cm-subject-card__desc">
                        {subject.code} • Grade {subject.grade} • {subject.chapterCount} chapters •{' '}
                        {subject.items} items
                      </div>
                    </div>
                    <div className="cm-subject-card__tools">
                      <button
                        type="button"
                        className="cm-icon-btn cm-icon-btn--danger"
                        aria-label="Delete chapter"
                        onClick={() => {
                          const ch = subject.chapters.find((c) => c.id === curriculum.selectedChapterId);
                          if (ch && subject.chapters.some((c) => c.id === curriculum.selectedChapterId)) {
                            setModal({ type: 'deleteChapter', chapterId: ch.id, chapterTitle: ch.title });
                          }
                        }}
                      >
                        <DeleteOutlined />
                      </button>
                      <button
                        type="button"
                        className="cm-icon-btn"
                        aria-label={isOpen ? 'Collapse' : 'Expand'}
                        onClick={() => curriculum.toggleSubject(subject.id)}
                      >
                        <ExpandChevron expanded={isOpen} />
                      </button>
                    </div>
                  </div>
                  {isOpen ? (
                    <div className="cm-subject-card__body">
                      <button
                        type="button"
                        className="cm-btn-dashed"
                        onClick={() => openCreateChapter(subject.id, subject.name)}
                      >
                        <PlusOutlined /> Create New Chapter
                      </button>
                      <ul className="cm-chapter-list">
                        {subject.chapters.map((ch) => {
                          const active = ch.id === curriculum.selectedChapterId;
                          return (
                            <li key={ch.id}>
                              <button
                                type="button"
                                className={`cm-chapter-item${active ? ' cm-chapter-item--active' : ''}`}
                                onClick={() => curriculum.setSelectedChapterId(ch.id)}
                              >
                                <div className="cm-chapter-item__text">
                                  <span className="cm-chapter-item__title">
                                    {ch.number}. {ch.title}
                                  </span>
                                  <span className="cm-chapter-item__meta">
                                    {ch.topicCount} topics • {ch.itemCount} items
                                  </span>
                                </div>
                                <EyeOutlined className="cm-chapter-item__eye" />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </aside>

        <main className="cm-curriculum-main">
          {curriculum.selectedChapter ? (
            <>
              <div className="cm-chapter-header">
                <div className="cm-chapter-header__left">
                  <span className="cm-chapter-header__icon" aria-hidden>
                    <SubjectIcon />
                  </span>
                  <h2 className="cm-chapter-header__title">
                    Chapter {curriculum.selectedChapter.number} : {curriculum.selectedChapter.title}
                  </h2>
                </div>
                <div className="cm-chapter-header__actions">
                  <Button
                    className="cm-btn-icon-square"
                    icon={<EditOutlined />}
                    aria-label="Edit chapter"
                    onClick={() => setModal({ type: 'editChapter' })}
                  />
                  <Button
                    className="cm-btn-icon-square cm-btn-icon-square--danger"
                    icon={<DeleteOutlined />}
                    aria-label="Delete chapter"
                    onClick={() =>
                      setModal({
                        type: 'deleteChapter',
                        chapterId: curriculum.selectedChapterId,
                        chapterTitle: curriculum.selectedChapter.title,
                      })
                    }
                  />
                  <Button
                    type="default"
                    className="cm-btn-outline"
                    icon={<PlusOutlined />}
                    onClick={() => setModal({ type: 'addTopic' })}
                  >
                    Add Topic
                  </Button>
                </div>
              </div>

              <div className="cm-topics-head">
                Topics <CountPill value={curriculum.topicsCount} />
              </div>

              <div className="cm-topic-list">
                {curriculum.topics.map((topic) => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    expanded={curriculum.expandedTopicId === topic.id}
                    onToggle={() =>
                      curriculum.setExpandedTopicId((id) => (id === topic.id ? null : topic.id))
                    }
                    onAddContent={() =>
                      goToUpload({ topicId: topic.id, topicTitle: topic.title })
                    }
                    onEditTopic={() => setModal({ type: 'editTopic', topic })}
                    onViewContent={(item) =>
                      setModal({
                        type: 'deleteContent',
                        topicId: topic.id,
                        content: item,
                      })
                    }
                    onEditContent={(item) =>
                      setModal({
                        type: 'editContent',
                        topicId: topic.id,
                        content: { ...item, topicId: topic.id },
                      })
                    }
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="cm-curriculum-empty">Select a chapter to view topics.</div>
          )}
        </main>
      </div>

      <AddSubjectModal
        open={modal?.type === 'addSubject'}
        classNum={classNum}
        onCancel={closeModal}
        onSubmit={(values) => {
          curriculum.addSubject(values);
          closeModal();
        }}
      />

      <CreateChapterModal
        open={modal?.type === 'createChapter'}
        subjectName={modal?.subjectName}
        onCancel={closeModal}
        onSubmit={(values) => {
          curriculum.addChapter(modal.subjectId, values);
          closeModal();
        }}
      />

      <EditChapterModal
        open={modal?.type === 'editChapter'}
        chapter={curriculum.selectedChapter}
        onCancel={closeModal}
        onSubmit={(values) => {
          curriculum.updateChapter(curriculum.selectedChapterId, values);
          closeModal();
        }}
      />

      <DeleteChapterModal
        open={modal?.type === 'deleteChapter'}
        chapterTitle={modal?.chapterTitle}
        onCancel={closeModal}
        onConfirm={() => {
          curriculum.deleteChapter(modal.chapterId);
          closeModal();
        }}
      />

      <AddTopicModal
        open={modal?.type === 'addTopic'}
        onCancel={closeModal}
        onSubmit={(values) => {
          curriculum.addTopic(curriculum.selectedChapterId, values.title);
          closeModal();
        }}
      />

      <EditTopicModal
        open={modal?.type === 'editTopic'}
        topic={modal?.topic}
        onCancel={closeModal}
        onSubmit={(values) => {
          curriculum.updateTopic(curriculum.selectedChapterId, modal.topic.id, values.title);
          closeModal();
        }}
      />

      <DeleteContentModal
        open={modal?.type === 'deleteContent'}
        contentTitle={modal?.content?.title}
        onCancel={closeModal}
        onConfirm={() => {
          curriculum.deleteContent(
            curriculum.selectedChapterId,
            modal.topicId,
            modal.content.id,
          );
          closeModal();
        }}
      />

      <EditContentModal
        open={modal?.type === 'editContent'}
        content={modal?.content}
        topics={curriculum.topics}
        onCancel={closeModal}
        onSubmit={(values) => {
          curriculum.updateContent(
            curriculum.selectedChapterId,
            values.topicId || modal.content.topicId,
            modal.content.id,
            {
              title: values.title,
              meta: modal.content.meta,
              description: values.description,
            },
          );
          closeModal();
        }}
      />
    </>
  );
}
