// Spike for #9: one list() and one chat() that must answer through a tool.
import { chat, list } from '@forge/llm';

const tool = {
  type: 'function',
  function: {
    name: 'report_conflict',
    description: 'Report whether the issue goes against the decision.',
    parameters: {
      type: 'object',
      properties: { conflict: { type: 'boolean' }, reason: { type: 'string' } },
      required: ['conflict', 'reason'],
    },
  },
};

export const llmCheck = async () => {
  const started = Date.now();
  try {
    const { models } = await list();
    const names = models.map((m) => `${m.model} (${m.status})`);
    const model = models.find((m) => m.class === 'haiku' && m.status === 'active').model;
    const chatStarted = Date.now();
    const response = await chat({
      model,
      max_completion_tokens: 200,
      messages: [
        {
          role: 'user',
          content:
            'Decision: all services store data in PostgreSQL.\nIssue: add MongoDB for the new billing service.\nDoes the issue go against the decision?',
        },
      ],
      tools: [tool],
      tool_choice: { type: 'function', function: { name: 'report_conflict' } },
    });
    const result = {
      models: names,
      model,
      chatMs: Date.now() - chatStarted,
      totalMs: Date.now() - started,
      finish: response.choices[0].finish_reason,
      toolCalls: response.choices[0].message.tool_calls?.map((c) => c.function),
      usage: response.usage,
    };
    console.log(JSON.stringify(result));
    return result;
  } catch (error) {
    const result = { error: error.message, detail: error.context?.responseText, ms: Date.now() - started };
    console.log(JSON.stringify(result));
    return result;
  }
};
