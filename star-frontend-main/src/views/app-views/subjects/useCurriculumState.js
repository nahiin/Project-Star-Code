import { useState, useCallback, useEffect, useMemo } from 'react';
import { getCurriculumForClass } from './classCurriculumData';

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function countChapterStats(topics) {
  const list = topics || [];
  const topicCount = list.length;
  const itemCount = list.reduce(
    (sum, t) => sum + (t.items?.length > 0 ? t.items.length : t.itemCount || 0),
    0,
  );
  return { topicCount, itemCount };
}

function syncChapterCounts(subjects, topicsByChapter) {
  return subjects.map((sub) => ({
    ...sub,
    chapters: sub.chapters.map((ch) => {
      const stats = countChapterStats(topicsByChapter[ch.id]);
      return {
        ...ch,
        topicCount: stats.topicCount || ch.topicCount,
        itemCount: stats.itemCount || ch.itemCount,
      };
    }),
  }));
}

export function useCurriculumState(classNum) {
  const [subjects, setSubjects] = useState(() => getCurriculumForClass(classNum).subjects);
  const [topicsByChapter, setTopicsByChapter] = useState(
    () => getCurriculumForClass(classNum).topicsByChapter,
  );
  const [subjectSearch, setSubjectSearch] = useState('');
  const [openSubjects, setOpenSubjects] = useState(() =>
    Object.fromEntries(getCurriculumForClass(classNum).subjects.map((s) => [s.id, s.defaultOpen])),
  );
  const [selectedChapterId, setSelectedChapterId] = useState('ch1');
  const [expandedTopicId, setExpandedTopicId] = useState('t1');
  const [activeSubjectId, setActiveSubjectId] = useState('math');

  useEffect(() => {
    const next = getCurriculumForClass(classNum);
    setSubjects(next.subjects);
    setTopicsByChapter(next.topicsByChapter);
    setOpenSubjects(Object.fromEntries(next.subjects.map((s) => [s.id, s.defaultOpen])));
    setSelectedChapterId('ch1');
    setExpandedTopicId('t1');
    setActiveSubjectId(next.subjects[0]?.id || null);
    setSubjectSearch('');
  }, [classNum]);

  const subjectsWithCounts = useMemo(
    () => syncChapterCounts(subjects, topicsByChapter),
    [subjects, topicsByChapter],
  );

  const filteredSubjects = useMemo(() => {
    const q = subjectSearch.trim().toLowerCase();
    if (!q) return subjectsWithCounts;
    return subjectsWithCounts.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q),
    );
  }, [subjectsWithCounts, subjectSearch]);

  const selectedChapter = useMemo(() => {
    for (const sub of subjectsWithCounts) {
      const ch = sub.chapters.find((c) => c.id === selectedChapterId);
      if (ch) return { ...ch, subject: sub };
    }
    return null;
  }, [subjectsWithCounts, selectedChapterId]);

  const topics = useMemo(
    () => topicsByChapter[selectedChapterId] || [],
    [topicsByChapter, selectedChapterId],
  );

  const topicsCount = selectedChapter?.topicCount ?? topics.length;

  const toggleSubject = useCallback((id) => {
    setOpenSubjects((prev) => ({ ...prev, [id]: !prev[id] }));
    setActiveSubjectId(id);
  }, []);

  const addSubject = useCallback((payload) => {
    const id = uid('sub');
    setSubjects((prev) => [
      ...prev,
      {
        id,
        name: payload.name,
        code: payload.code || `${payload.name.slice(0, 4).toUpperCase()}-001`,
        grade: payload.grade,
        chapterCount: 0,
        items: 0,
        icon: payload.icon || 'math',
        defaultOpen: true,
        chapters: [],
      },
    ]);
    setOpenSubjects((prev) => ({ ...prev, [id]: true }));
    setActiveSubjectId(id);
  }, []);

  const addChapter = useCallback((subjectId, payload) => {
    const chapterId = uid('ch');
    setSubjects((prev) =>
      prev.map((sub) => {
        if (sub.id !== subjectId) return sub;
        const number = Number(payload.serial) || sub.chapters.length + 1;
        const chapter = {
          id: chapterId,
          number,
          title: payload.title,
          topicCount: 0,
          itemCount: 0,
        };
        return {
          ...sub,
          chapters: [...sub.chapters, chapter],
          chapterCount: sub.chapters.length + 1,
        };
      }),
    );
    setTopicsByChapter((prev) => ({ ...prev, [chapterId]: [] }));
    setSelectedChapterId(chapterId);
    setExpandedTopicId(null);
    return chapterId;
  }, []);

  const updateChapter = useCallback((chapterId, payload) => {
    setSubjects((prev) =>
      prev.map((sub) => ({
        ...sub,
        chapters: sub.chapters.map((ch) =>
          ch.id === chapterId
            ? {
                ...ch,
                number: Number(payload.serial) || ch.number,
                title: payload.title ?? ch.title,
              }
            : ch,
        ),
      })),
    );
  }, []);

  const deleteChapter = useCallback((chapterId) => {
    setSubjects((prev) => {
      let fallbackChapterId = null;
      const next = prev.map((sub) => {
        if (!sub.chapters.some((ch) => ch.id === chapterId)) return sub;
        const remaining = sub.chapters.filter((ch) => ch.id !== chapterId);
        fallbackChapterId = remaining[0]?.id ?? null;
        return { ...sub, chapters: remaining, chapterCount: remaining.length };
      });
      setSelectedChapterId((current) =>
        current === chapterId ? fallbackChapterId : current,
      );
      return next;
    });
    setTopicsByChapter((prev) => {
      const next = { ...prev };
      delete next[chapterId];
      return next;
    });
    setExpandedTopicId(null);
  }, []);

  const addTopic = useCallback((chapterId, title) => {
    setTopicsByChapter((prev) => {
      const list = prev[chapterId] || [];
      const topic = {
        id: uid('t'),
        number: list.length + 1,
        title,
        itemCount: 0,
        items: [],
      };
      return { ...prev, [chapterId]: [...list, topic] };
    });
  }, []);

  const updateTopic = useCallback((chapterId, topicId, title) => {
    setTopicsByChapter((prev) => ({
      ...prev,
      [chapterId]: (prev[chapterId] || []).map((t) =>
        t.id === topicId ? { ...t, title } : t,
      ),
    }));
  }, []);

  const deleteContent = useCallback((chapterId, topicId, contentId) => {
    setTopicsByChapter((prev) => ({
      ...prev,
      [chapterId]: (prev[chapterId] || []).map((t) => {
        if (t.id !== topicId) return t;
        const items = (t.items || []).filter((i) => i.id !== contentId);
        return {
          ...t,
          items,
          itemCount: items.length || Math.max(0, (t.itemCount || 1) - 1),
        };
      }),
    }));
  }, []);

  const updateContent = useCallback((chapterId, topicId, contentId, payload) => {
    setTopicsByChapter((prev) => ({
      ...prev,
      [chapterId]: (prev[chapterId] || []).map((t) => {
        if (t.id !== topicId) return t;
        return {
          ...t,
          items: (t.items || []).map((item) =>
            item.id === contentId
              ? {
                  ...item,
                  title: payload.title ?? item.title,
                  meta: payload.meta ?? item.meta,
                }
              : item,
          ),
        };
      }),
    }));
  }, []);

  return {
    subjectSearch,
    setSubjectSearch,
    openSubjects,
    selectedChapterId,
    setSelectedChapterId,
    expandedTopicId,
    setExpandedTopicId,
    activeSubjectId,
    setActiveSubjectId,
    filteredSubjects,
    selectedChapter,
    topics,
    topicsCount,
    topicsByChapter,
    toggleSubject,
    addSubject,
    addChapter,
    updateChapter,
    deleteChapter,
    addTopic,
    updateTopic,
    deleteContent,
    updateContent,
  };
}
