const row = (...values) => `<div>${values.map((value) => `<div>${value}</div>`).join('')}</div>`;
const card = (values, classes = '') => `<div class="prompt-card ${classes}">${Object.entries(values).map(([key, value]) => row(key, value)).join('')}</div>`;
const prompts = [
  { prefix: 'Study', title: 'Summarize', prompt: 'Summarize this lesson.' },
  { prefix: 'Study', title: 'Practice', prompt: 'Create practice questions.' },
  { prefix: 'Study', title: 'Explain', prompt: 'Explain the key concepts.' },
  { prefix: 'Study', title: 'Review', prompt: 'Review my notes.' },
  { prefix: 'Study', title: 'Plan', prompt: 'Plan a study session.' },
];
const group = (classes = 'group', config = '') => `<div class="section" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;height:100vh;align-content:start">
  <div class="prompt-card ${classes}">${config}${row('prefix', 'title', 'prompt')}${prompts.map((item) => row(item.prefix, item.title, item.prompt)).join('')}</div>
</div>`;

module.exports = {
  features: [{
    path: '/drafts/nala/blocks/prompt-card',
    heading: 'EDU prompt-card QA',
    count: 4,
    titles: ['Summarize', 'Practice', 'Explain', 'Review'],
    prompts: ['Summarize this lesson.', 'Create practice questions.', 'Explain the key concepts.', 'Review my notes.'],
  }],
  card,
  group,
  prompts,
  standalone: card({ ...prompts[0], button: 'Copy lesson', toast: 'Lesson copied' }),
  template: card({ button: 'Use prompt', toast: 'Prompt copied', rows: '1' }, 'template'),
  templateGroup: group('template group', `${row('rows', '1')}${row('button', 'Use prompt')}${row('Group')}`),
};
