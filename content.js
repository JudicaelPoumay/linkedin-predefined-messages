// LinkedIn Predefined Messages - Content Script

const DEFAULT_MESSAGES = [
  { name: "Interested", text: "Hi {{name}}, thank you for reaching out! I'm interested in learning more about this opportunity." },
  { name: "Not Interested", text: "Hi {{name}}, thank you for your message, but I'm not looking for new opportunities at this time." },
  { name: "Schedule Call", text: "Hi {{name}}, I'd be happy to discuss this further. Could we schedule a call?" }
];

// Load messages from storage or use defaults
function loadMessages() {
  return new Promise((resolve) => {
    try {
      chrome.storage.sync.get(['predefinedMessages'], (result) => {
        if (chrome.runtime.lastError) {
          resolve(DEFAULT_MESSAGES);
          return;
        }
        resolve(result.predefinedMessages || DEFAULT_MESSAGES);
      });
    } catch (e) {
      // Extension context invalidated (e.g., after extension reload)
      resolve(DEFAULT_MESSAGES);
    }
  });
}

// Get the recipient's first name from the conversation header
function getRecipientFirstName() {
  // Try multiple selectors to find the name
  const selectors = [
    '.msg-entity-lockup__entity-title',
    '.msg-thread h2',
    '.msg-title-bar h2',
    '[class*="entity-lockup"] h2'
  ];
  
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element && element.textContent.trim()) {
      const fullName = element.textContent.trim();
      const firstName = fullName.split(' ')[0];
      console.log('[LinkedIn Predefined Messages] Found name:', fullName, '-> First name:', firstName);
      return firstName;
    }
  }
  
  // Fallback: try the profile link title
  const profileLink = document.querySelector('.msg-thread__link-to-profile');
  if (profileLink && profileLink.title) {
    // Title format: "Ouvrir le profil de Julie Jamar" or "Open Julie Jamar's profile"
    const match = profileLink.title.match(/(?:profil de |profile of |Open )([^']+)/i);
    if (match) {
      const fullName = match[1].trim().replace(/'s$/, '');
      const firstName = fullName.split(' ')[0];
      console.log('[LinkedIn Predefined Messages] Found name from link:', fullName, '-> First name:', firstName);
      return firstName;
    }
  }
  
  console.log('[LinkedIn Predefined Messages] Could not find recipient name');
  return '';
}

// Replace {{name}} macro with the recipient's first name
function processMacros(text) {
  const firstName = getRecipientFirstName();
  
  if (firstName) {
    return text.replace(/\{\{name\}\}/gi, firstName);
  }
  
  // If no name found, remove the macro placeholder
  return text.replace(/\{\{name\}\}/gi, '');
}

// Fill the LinkedIn message textbox
function fillMessageBox(text) {
  // Process macros before filling
  const processedText = processMacros(text);
  
  const messageBox = document.querySelector('.msg-form__contenteditable');
  if (messageBox) {
    // Focus the message box
    messageBox.focus();
    
    // Clear existing content and set new text
    messageBox.innerHTML = `<p>${processedText}</p>`;
    
    // Trigger input event so LinkedIn recognizes the change
    const inputEvent = new Event('input', { bubbles: true, cancelable: true });
    messageBox.dispatchEvent(inputEvent);
    
    // Also trigger a keyup event
    const keyupEvent = new KeyboardEvent('keyup', { bubbles: true });
    messageBox.dispatchEvent(keyupEvent);
    
    // Hide placeholder if visible
    const placeholder = document.querySelector('.msg-form__placeholder');
    if (placeholder) {
      placeholder.style.display = 'none';
    }
  }
}

// Create custom button element
function createCustomButton(message) {
  const button = document.createElement('button');
  button.className = 'conversations-quick-replies__reply-button artdeco-button artdeco-button--2 artdeco-button--secondary p0 linkedin-predefined-btn';
  button.type = 'button';
  button.innerHTML = `
    <svg role="none" aria-hidden="true" class="conversations-quick-replies__rich-props-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
      <path d="M14 1H2a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V2a1 1 0 00-1-1zM3 13V3h10v10H3z" fill="currentColor"/>
      <path d="M5 5h6v1H5zM5 7h6v1H5zM5 9h4v1H5z" fill="currentColor"/>
    </svg>
    <hr class="conversations-quick-replies__rich-props-vertical-divider">
    <span class="a11y-text">Insert predefined message: "${message.name}"</span>
    <span aria-hidden="true" class="ml2 mr3">${message.name}</span>
  `;
  
  button.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    fillMessageBox(message.text);
  });
  
  return button;
}

// Replace LinkedIn quick replies with custom buttons
async function replaceQuickReplies() {
  const messages = await loadMessages();
  
  // Find the quick replies container
  const quickRepliesContainer = document.querySelector('.conversations-quick-replies__container');
  
  if (quickRepliesContainer && !quickRepliesContainer.dataset.customized) {
    // Mark as customized to prevent duplicate processing
    quickRepliesContainer.dataset.customized = 'true';
    
    // Clear existing buttons
    quickRepliesContainer.innerHTML = '';
    
    // Add custom buttons
    messages.forEach((message) => {
      const li = document.createElement('li');
      li.className = 'conversations-quick-replies__reply';
      li.appendChild(createCustomButton(message));
      quickRepliesContainer.appendChild(li);
    });
  }
}

// Observer to watch for dynamic content changes
const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    if (mutation.addedNodes.length) {
      // Check if quick replies appeared
      const quickReplies = document.querySelector('.conversations-quick-replies__container:not([data-customized])');
      if (quickReplies) {
        replaceQuickReplies();
      }
    }
  }
});

// Start observing
function init() {
  // Initial replacement attempt
  replaceQuickReplies();
  
  // Watch for dynamic changes (LinkedIn loads content dynamically)
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Listen for storage changes to update buttons in real-time
try {
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync' && changes.predefinedMessages) {
      // Reset all customized flags
      document.querySelectorAll('.conversations-quick-replies__container[data-customized]').forEach(el => {
        el.removeAttribute('data-customized');
      });
      // Re-apply customization
      replaceQuickReplies();
    }
  });
} catch (e) {
  // Extension context invalidated - ignore
}
