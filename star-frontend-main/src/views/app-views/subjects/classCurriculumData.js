/** Demo curriculum tree for class-specific Content Management UI */

export function getCurriculumForClass(classNum) {
  const grade = classNum || 6;
  return {
    subjects: [
      {
        id: 'math',
        name: 'Mathematics',
        code: 'MATH-101',
        grade: grade === 6 ? 10 : grade,
        chapterCount: 15,
        items: 230,
        icon: 'math',
        defaultOpen: true,
        chapters: [
          { id: 'ch1', number: 1, title: 'Introduction to Algebra', topicCount: 8, itemCount: 24 },
          { id: 'ch2', number: 2, title: 'Linear Equations', topicCount: 6, itemCount: 18 },
          { id: 'ch3', number: 3, title: 'Quadratic Equations', topicCount: 7, itemCount: 21 },
          { id: 'ch4', number: 4, title: 'Polynomials', topicCount: 5, itemCount: 15 },
          { id: 'ch5', number: 5, title: 'Coordinate Geometry', topicCount: 9, itemCount: 27 },
        ],
      },
      {
        id: 'science',
        name: 'Science',
        code: 'SCI-201',
        grade: grade === 6 ? 10 : grade,
        chapterCount: 12,
        items: 185,
        icon: 'science',
        defaultOpen: false,
        chapters: [
          { id: 'sch1', number: 1, title: 'Introduction to Biology', topicCount: 4, itemCount: 12 },
          { id: 'sch2', number: 2, title: 'Cell Structure', topicCount: 6, itemCount: 16 },
        ],
      },
    ],
    topicsByChapter: {
      ch1: [
        {
          id: 't1',
          number: 1,
          title: 'Introduction & Terminology',
          itemCount: 5,
          items: [
            { id: 'c1', title: 'Linear Equations', type: 'video', meta: 'Video • 15:30' },
            { id: 'c2', title: 'Algebra Basics PDF', type: 'pdf', meta: 'Pdf • 2.4 MB' },
            { id: 'c3', title: 'Practice Worksheet', type: 'doc', meta: 'Document • 1.1 MB' },
            { id: 'c4', title: 'Audio Lecture', type: 'audio', meta: 'Audio • 12:05' },
            { id: 'c5', title: 'Summary Notes', type: 'pdf', meta: 'Pdf • 890 KB' },
          ],
        },
        {
          id: 't2',
          number: 2,
          title: 'Variables & Expressions',
          itemCount: 8,
          items: [],
        },
        {
          id: 't3',
          number: 3,
          title: 'Order of Operations',
          itemCount: 6,
          items: [],
        },
        {
          id: 't5',
          number: 4,
          title: 'Simplifying Expressions',
          itemCount: 4,
          items: [],
        },
        {
          id: 't6',
          number: 5,
          title: 'Word Problems',
          itemCount: 7,
          items: [],
        },
        {
          id: 't7',
          number: 6,
          title: 'Factoring Basics',
          itemCount: 3,
          items: [],
        },
        {
          id: 't8',
          number: 7,
          title: 'Graphing Lines',
          itemCount: 5,
          items: [],
        },
        {
          id: 't9',
          number: 8,
          title: 'Inequalities',
          itemCount: 4,
          items: [],
        },
        {
          id: 't10',
          number: 9,
          title: 'Systems of Equations',
          itemCount: 6,
          items: [],
        },
        {
          id: 't11',
          number: 10,
          title: 'Review & Practice',
          itemCount: 8,
          items: [],
        },
      ],
      ch2: [
        {
          id: 't4',
          number: 1,
          title: 'Solving Linear Equations',
          itemCount: 4,
          items: [],
        },
      ],
    },
  };
}
