const BLOCKS = ['paragraph', 'heading', 'listItem', 'codeBlock', 'taskItem', 'decisionItem'];

// Plain text of an Atlassian Document Format node.
export const plainText = (node, skip = []) => {
  if (skip.includes(node.type)) return ' ';
  if (node.type === 'text') return node.text;
  if (node.type === 'hardBreak') return '\n';
  if (node.type === 'date') return new Date(Number(node.attrs.timestamp)).toISOString().slice(0, 10);
  if (!node.content) return node.attrs?.text ?? node.attrs?.url ?? '';
  const inner = node.content.map((child) => plainText(child, skip)).join('');
  return BLOCKS.includes(node.type) ? `${inner}\n` : inner;
};

// D-4: the first line after `Decision:` is the decision, the rest is the reason.
export const parseDecision = (body) => {
  // A comment that opens with a quote answers someone else's decision.
  if (body.content?.[0]?.type === 'blockquote') return null;
  const match = /^\s*decision:(.*)$/is.exec(plainText(body));
  if (!match) return null;
  const [first, ...rest] = match[1].trim().split('\n');
  const text = first.trim();
  return text ? { text, reason: rest.join('\n').trim() } : null;
};
