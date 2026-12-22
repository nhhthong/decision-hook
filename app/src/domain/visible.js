// D-6: a restricted comment or internal service-desk note is never visible.
export const commentVisible = (comment) => Boolean(comment && !comment.visibility && comment.jsdPublic !== false);

const NO_COMMENT = /^(form|mcp|rovo):/;

export const hasComment = (id) => Boolean(id) && !NO_COMMENT.test(id);

// D-3, D-6: the source issue or comment may have been secured, moved, restricted or hidden since the capture.
export const sourceVisible = async (decision, projectId, jira) => {
  const source = await jira.getIssue(decision.issueId);
  if (!source || source.fields.security || source.fields.project.id !== projectId) return false;
  // Form-, MCP-, and Rovo-recorded decisions have no comment; deleted comments stay visible (D-5).
  if (!hasComment(decision.commentId) || decision.commentDeleted) return true;
  return commentVisible(await jira.getComment(decision.issueId, decision.commentId));
};

// A check that fails counts as not visible.
export const visibleOrHidden = (decision, projectId, jira) => sourceVisible(decision, projectId, jira).catch(() => false);
