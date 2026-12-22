// D-10: English only. Common words and the verbs every issue uses say nothing about its topic.
const STOPWORDS = new Set(
  `a about add added all also an and any are as at be been before after but by can change could did do does done fix
  for from get had has have how if in into is issue it its just make may more must need needs new no not of on only or
  our over please should so some than that the their them then there these they this to under until update use used
  uses using very wait was we were what when where which who why will with would you your
  actually instead let lets`.split(/\s+/),
);

// "caching" and "cache", "retries" and "retry", "payments" and "payment" must meet.
const stem = (word) =>
  word
    .replace(/(?<=\w{2})ies$/, 'y')
    .replace(/(?<=\w{3})(ing|ed)$/, '')
    .replace(/(?<=\w{3})s$/, '')
    .replace(/(?<=\w{3})e$/, '');

export const keywords = (text) =>
  new Set(
    text
      .toLowerCase()
      // Parts of a link and of "doesn't" are not words of the text.
      .replace(/https?:\/\/\S+|\w+n['’]t\b/g, ' ')
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length > 2 && !STOPWORDS.has(word))
      .map(stem),
  );

// The label every demo issue carries is bookkeeping: it must not make all demo issues and decisions match one another.
export const DEMO_LABEL = 'dh-demo';

const shared = (a, b) => [...a].filter((item) => item !== DEMO_LABEL && [...b].includes(item)).length;

// D-49: how many ranked candidates the rules pass on to the model.
export const MAX_CANDIDATES = 20;

// ADR 0001: a shared component, a shared label or at least two shared keywords. The best ones first.
// D-49: a decision taken on the parent epic or a directly linked issue (`issue.related`, a set of issue ids) is always a candidate,
// and comes before the ranked ones. The cap still holds.
export const findCandidates = (issue, decisions) => {
  const words = keywords(issue.text);
  const related = issue.related ?? new Set();
  return decisions
    .filter((d) => d.status === 'active' && d.issueId !== issue.id)
    .map((decision) => ({
      decision,
      near: related.has(decision.issueId),
      tags: shared(decision.labels, issue.labels) + shared(decision.components, issue.components),
      words: shared(keywords(`${decision.text}\n${decision.reason ?? ''}`), words),
    }))
    .filter((c) => c.near || c.tags > 0 || c.words >= 2)
    .sort((a, b) => b.near - a.near || b.tags - a.tags || b.words - a.words || b.decision.createdAt.localeCompare(a.decision.createdAt))
    .slice(0, MAX_CANDIDATES)
    .map((c) => c.decision);
};
