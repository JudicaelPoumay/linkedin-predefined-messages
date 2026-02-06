// LinkedIn Predefined Messages - Options Page Script

const DEFAULT_MESSAGES = [
  { name: "Interested", text: "Hi {{name}}, thank you for reaching out! I'm interested in learning more about this opportunity." },
  { name: "Not Interested", text: "Hi {{name}}, thank you for your message, but I'm not looking for new opportunities at this time." },
  { name: "Schedule Call", text: "Hi {{name}}, I'd be happy to discuss this further. Could we schedule a call?" }
];

let messages = [];

// Load messages from storage
function loadMessages() {
  chrome.storage.sync.get(['predefinedMessages'], (result) => {
    messages = result.predefinedMessages || DEFAULT_MESSAGES;
    renderMessages();
  });
}

// Save messages to storage
function saveMessages() {
  // Filter out empty messages
  const validMessages = messages.filter(m => m.name.trim() && m.text.trim());
  
  chrome.storage.sync.set({ predefinedMessages: validMessages }, () => {
    messages = validMessages;
    renderMessages();
    showStatus('Messages saved successfully!', 'success');
  });
}

// Render messages list
function renderMessages() {
  const container = document.getElementById('messagesList');
  
  if (messages.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No messages yet.</p>
        <button onclick="addMessage()" class="btn btn-secondary">+ Add your first message</button>
      </div>
    `;
    return;
  }
  
  container.innerHTML = messages.map((msg, index) => `
    <div class="message-item" data-index="${index}">
      <div class="message-header">
        <span class="message-number">Message #${index + 1}</span>
        <button class="delete-btn" data-index="${index}">Delete</button>
      </div>
      <div class="field-group">
        <label>Button Name</label>
        <input type="text" class="msg-name" value="${escapeHtml(msg.name)}" placeholder="e.g., Interested">
      </div>
      <div class="field-group">
        <label>Message Text</label>
        <textarea class="msg-text" placeholder="Enter your predefined message...">${escapeHtml(msg.text)}</textarea>
      </div>
    </div>
  `).join('');
  
  // Attach event listeners
  container.querySelectorAll('.msg-name').forEach((input, index) => {
    input.addEventListener('input', (e) => {
      messages[index].name = e.target.value;
    });
  });
  
  container.querySelectorAll('.msg-text').forEach((textarea, index) => {
    textarea.addEventListener('input', (e) => {
      messages[index].text = e.target.value;
    });
  });
  
  container.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = parseInt(e.target.dataset.index);
      deleteMessage(index);
    });
  });
}

// Add new message
function addMessage() {
  messages.push({ name: '', text: '' });
  renderMessages();
  
  // Scroll to bottom and focus the new input
  setTimeout(() => {
    const container = document.getElementById('messagesList');
    const lastItem = container.querySelector('.message-item:last-child');
    if (lastItem) {
      lastItem.scrollIntoView({ behavior: 'smooth' });
      lastItem.querySelector('.msg-name').focus();
    }
  }, 100);
}

// Delete message
function deleteMessage(index) {
  messages.splice(index, 1);
  renderMessages();
}

// Show status message
function showStatus(message, type) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = `status ${type}`;
  
  setTimeout(() => {
    status.className = 'status';
  }, 3000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Make addMessage global for the empty state button
window.addMessage = addMessage;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadMessages();
  
  document.getElementById('addBtn').addEventListener('click', addMessage);
  document.getElementById('saveBtn').addEventListener('click', saveMessages);
});

