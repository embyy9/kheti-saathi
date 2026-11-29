const MAX_HISTORY_MESSAGES = 12;
const MAX_HISTORY_CHARACTERS = 12000;
const MAX_USER_CHARACTERS = 500;
const MAX_ASSISTANT_CHARACTERS = 2000;

// Accept only completed user/assistant turns, never client-supplied system roles.
function validateHistory(history = []) {
  if (!Array.isArray(history) || history.length > MAX_HISTORY_MESSAGES || history.length % 2 !== 0) {
    throw new Error('history must contain at most 6 completed user/assistant turns');
  }

  let characters = 0;
  const messages = history.map((message, index) => {
    const role = index % 2 === 0 ? 'user' : 'assistant';
    const limit = role === 'user' ? MAX_USER_CHARACTERS : MAX_ASSISTANT_CHARACTERS;
    if (!message || message.role !== role || typeof message.content !== 'string') {
      throw new Error('history must alternate user and assistant text messages');
    }
    const content = message.content.trim();
    if (!content || content.length > limit) {
      throw new Error(`history ${role} messages must contain 1 to ${limit} characters`);
    }
    characters += content.length;
    return { role, content };
  });

  if (characters > MAX_HISTORY_CHARACTERS) {
    throw new Error('history is too long');
  }
  return messages;
}

module.exports = { validateHistory };