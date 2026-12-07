const TOPIC_SLUGS = {
  arrays: 'array',
  strings: 'string',
  'linked lists': 'linked-list',
  'stacks & queues': 'stack',
  trees: 'tree',
  graphs: 'graph',
  'dynamic programming': 'dynamic-programming',
  recursion: 'backtracking',
  'sliding window': 'sliding-window',
  greedy: 'greedy',
  tries: 'trie',
  heaps: 'heap-priority-queue'
};

export function getLeetCodeTopicUrl(topicName = '') {
  const lower = topicName.toLowerCase();
  for (const [key, slug] of Object.entries(TOPIC_SLUGS)) {
    if (lower.includes(key)) {
      return `https://leetcode.com/tag/${slug}/`;
    }
  }
  return `https://leetcode.com/problemset/?search=${encodeURIComponent(topicName)}`;
}
