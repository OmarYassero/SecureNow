// ===== DOM ELEMENTS =====
const loadingScreen = document.getElementById('loadingScreen');
const statusIndicator = document.getElementById('statusIndicator');
const keyboardHelp = document.getElementById('keyboardHelp');
const searchOverlay = document.getElementById('searchOverlay');
const searchInput = document.getElementById('searchInput');
const videoModal = document.getElementById('videoModal');
const mobileMenu = document.getElementById('mobileMenu');
const themeToggle = document.querySelector('.theme-toggle i');
const backToTop = document.getElementById('backToTop');
const breadcrumb = document.getElementById('breadcrumb');
const breadcrumbCurrent = document.getElementById('breadcrumbCurrent');
const demoInput = document.getElementById('demoInput');
const demoOutput = document.getElementById('demoOutput');
const installCode = document.getElementById('installCode');
const installOutput = document.querySelector('.terminal-output');
const contactForm = document.getElementById('contactForm');

// ===== GLOBAL STATE =====
let currentTheme = 'dark';
let currentInstallTab = 'pip';
let demoHistory = [];
let demoHistoryIndex = -1;
let faqStates = Array(5).fill(false);
let statsAnimated = false;

// ===== DEMO COMMANDS DATABASE =====
const demoCommands = {
    'help': {
        response: `
Available Commands:
• scan <target>        - Run security scan
• analyze --vuln       - Analyze vulnerabilities
• report --generate    - Generate compliance report
• status               - Check system status
• clear                - Clear terminal
• help                 - Show this help
        `.trim()
    },
    'scan demo.target.com': {
        response: `
[AI] Scanning demo.target.com...
[AI] Port scan completed: 3 open ports detected
[AI] Web application detected: WordPress 6.0
[AI] Vulnerability scan in progress...
[AI] Found 2 critical vulnerabilities:
  → CVE-2023-1234: SQL Injection
  → CVE-2023-5678: XSS Vulnerability
[AI] Scan completed in 12.4 seconds
        `.trim()
    },
    'analyze --vulnerabilities': {
        response: `
[AI] Analyzing detected vulnerabilities...
[AI] Risk Assessment:
  → CVE-2023-1234: CRITICAL (CVSS 9.8)
    • Exploit available: Yes
    • Patch available: No
    • Impact: Remote Code Execution
    
  → CVE-2023-5678: HIGH (CVSS 7.5)
    • Exploit available: Yes
    • Patch available: Yes
    • Impact: Data Theft
    
[AI] Recommended Actions:
  1. Immediate patch for CVE-2023-5678
  2. Web Application Firewall rules update
  3. Manual validation required
        `.trim()
    },
    'report --generate': {
        response: `
[AI] Generating compliance report...
[AI] Collecting security data...
[AI] Analyzing compliance frameworks:
  • GDPR: 98% compliant
  • HIPAA: 95% compliant
  • SOC2: 92% compliant
  • PCI DSS: 89% compliant

[AI] Report generated: security_report_2025.pdf
[AI] Summary:
  • Total findings: 15
  • Critical issues: 2
  • High priority: 3
  • Medium priority: 5
  • Compliance score: 93%

[AI] Report saved to ./reports/
        `.trim()
    },
    'status': {
        response: `
System Status:
• AI Engine: ✅ Online
• Database: ✅ Connected
• API Services: ✅ Operational
• Threat Intel Feed: ✅ Updating
• Scanner Nodes: 3/3 Online

Last 24 Hours:
• Scans completed: 1,247
• Threats detected: 42
• False positives: 3 (0.24%)
• Uptime: 99.99%
        `.trim()
    },
    'clear': {
        action: 'clear'
    }
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    initializeWebsite();
    setupEventListeners();
    setupKeyboardShortcuts();
    setupIntersectionObserver();
    updateBreadcrumb();
});

function initializeWebsite() {
    // Set initial theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    
    // Animate stats on load
    setTimeout(() => {
        animateStats();
    }, 1000);
    
    // Hide loading screen
    setTimeout(() => {
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
            showWelcomeNotification();
        }, 1000);
    }, 2000);
    
    // Initialize demo with welcome message
    initializeDemo();
    
    // Show keyboard shortcut reminder
    setTimeout(() => {
        if (!localStorage.getItem('keyboardHelpShown')) {
            showKeyboardHelp();
            localStorage.setItem('keyboardHelpShown', 'true');
        }
    }, 5000);
}

function setupEventListeners() {
    // Window events
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', debounce(handleResize, 250));
    window.addEventListener('keydown', handleGlobalKeydown);
    
    // Search overlay
    searchInput.addEventListener('input', handleSearchInput);
    
    // Theme toggle
    document.querySelector('.theme-toggle').addEventListener('click', toggleTheme);
    
    // Demo input
    demoInput.addEventListener('keydown', handleDemoKeydown);
    
    // Contact form
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmit);
    }
    
    // Copy button for installation code
    document.querySelector('.copy-btn').addEventListener('click', copyInstallCode);
    
    // Video modal close on outside click
    videoModal.addEventListener('click', (e) => {
        if (e.target === videoModal) {
            closeVideoDemo();
        }
    });
    
    // Close search on outside click
    searchOverlay.addEventListener('click', (e) => {
        if (e.target === searchOverlay) {
            closeSearch();
        }
    });
}

// ===== KEYBOARD SHORTCUTS =====
function setupKeyboardShortcuts() {
    // Already handled by handleGlobalKeydown
}

function handleGlobalKeydown(e) {
    // Don't trigger shortcuts when typing in inputs
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        if (e.key === 'Escape') {
            e.target.blur();
        }
        return;
    }
    
    switch(e.key.toLowerCase()) {
        case 'd':
            if (e.ctrlKey || e.metaKey) return;
            toggleTheme();
            break;
        case 'g':
            if (e.ctrlKey || e.metaKey) return;
            window.open('https://github.com/enterprise-security/securenow', '_blank');
            break;
        case 't':
            if (e.ctrlKey || e.metaKey) return;
            document.querySelector('a[href="#demo"]').click();
            demoInput.focus();
            break;
        case 's':
            if (e.ctrlKey || e.metaKey) return;
            openSearch();
            break;
        case 'escape':
            closeSearch();
            closeVideoDemo();
            hideKeyboardHelp();
            break;
        case '?':
            if (e.shiftKey) {
                showKeyboardHelp();
            }
            break;
        case 'arrowup':
            if (document.activeElement === demoInput) {
                e.preventDefault();
                navigateDemoHistory('up');
            }
            break;
        case 'arrowdown':
            if (document.activeElement === demoInput) {
                e.preventDefault();
                navigateDemoHistory('down');
            }
            break;
    }
}

// ===== THEME MANAGEMENT =====
function setTheme(theme) {
    currentTheme = theme;
    document.body.className = theme;
    localStorage.setItem('theme', theme);
    
    // Update theme toggle icon
    if (themeToggle) {
        themeToggle.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    }
    
    // Update theme color meta tag
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
        themeColor.content = theme === 'dark' ? '#000000' : '#ffffff';
    }
}

function toggleTheme() {
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    
    // Show notification
    showNotification(`Switched to ${newTheme} mode`);
}

// ===== LOADING & STATUS =====
function showWelcomeNotification() {
    showNotification('Welcome to SecureNow Platform! Press ? for keyboard shortcuts');
}

function showNotification(message, duration = 3000) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--color-primary);
        color: white;
        padding: 12px 24px;
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-lg);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after duration
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, duration);
}

// ===== SEARCH FUNCTIONALITY =====
function openSearch() {
    searchOverlay.classList.add('show');
    searchInput.focus();
    document.body.style.overflow = 'hidden';
}

function closeSearch() {
    searchOverlay.classList.remove('show');
    searchInput.value = '';
    document.body.style.overflow = '';
}

function handleSearchInput(e) {
    const query = e.target.value.toLowerCase();
    const results = document.querySelector('.search-results');
    
    if (query.length > 2) {
        // Simulate search results
        const searchItems = [
            'Installation Guide',
            'API Documentation',
            'CLI Reference',
            'Troubleshooting',
            'Best Practices',
            'Security Policies',
            'Compliance Guide'
        ].filter(item => item.toLowerCase().includes(query));
        
        results.innerHTML = `
            <div class="search-results-list">
                <h4>Search Results (${searchItems.length})</h4>
                <ul>
                    ${searchItems.map(item => `
                        <li><a href="#">${item}</a></li>
                    `).join('')}
                </ul>
            </div>
        `;
    } else {
        results.innerHTML = `
            <div class="search-suggestions">
                <h4>Popular Searches</h4>
                <ul>
                    <li><a href="#installation">Installation Guide</a></li>
                    <li><a href="#api">API Documentation</a></li>
                    <li><a href="#demo">Live Demo</a></li>
                    <li><a href="#pricing">Pricing Plans</a></li>
                    <li><a href="#faq">Frequently Asked Questions</a></li>
                </ul>
            </div>
        `;
    }
}

// ===== INSTALLATION TABS =====
function switchInstallTab(tab) {
    currentInstallTab = tab;
    
    // Update active tab
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.textContent === tab);
    });
    
    // Update installation code
    const installCommands = {
        'pip': 'pip install securenow',
        'docker': 'docker pull securenow/securenow',
        'npm': 'npm install @securenow/cli'
    };
    
    const installOutputs = {
        'pip': `
<span class="prompt">$</span> pip install securenow
<br>
<span class="success">✓ Successfully installed securenow</span>
<br>
<span class="prompt">$</span> securenow configure
<br>
<span class="info">→ Configuration completed</span>
        `.trim(),
        'docker': `
<span class="prompt">$</span> docker pull securenow/securenow
<br>
<span class="success">✓ Pulled latest securenow image</span>
<br>
<span class="prompt">$</span> docker run -it securenow/securenow
<br>
<span class="info">→ Container started successfully</span>
        `.trim(),
        'npm': `
<span class="prompt">$</span> npm install @securenow/cli
<br>
<span class="success">✓ Installed @securenow/cli</span>
<br>
<span class="prompt">$</span> securenow init
<br>
<span class="info">→ Project initialized</span>
        `.trim()
    };
    
    installCode.textContent = installCommands[tab];
    installOutput.innerHTML = installOutputs[tab];
}

function copyInstallCode() {
    navigator.clipboard.writeText(installCode.textContent)
        .then(() => {
            const btn = document.querySelector('.copy-btn i');
            btn.className = 'fas fa-check';
            showNotification('Copied to clipboard!');
            
            setTimeout(() => {
                btn.className = 'fas fa-copy';
            }, 2000);
        })
        .catch(err => {
            console.error('Failed to copy: ', err);
            showNotification('Failed to copy', 2000);
        });
}

// ===== DEMO TERMINAL =====
function initializeDemo() {
    // Welcome message already in HTML
}

function handleDemoInput(e) {
    if (e.key === 'Enter') {
        executeCommand();
    }
}

function handleDemoKeydown(e) {
    if (e.key === 'Tab') {
        e.preventDefault();
        autoCompleteCommand();
    }
}

function insertCommand(command) {
    demoInput.value = command;
    demoInput.focus();
}

function executeCommand() {
    const command = demoInput.value.trim();
    if (!command) return;
    
    // Add to history
    demoHistory.push(command);
    demoHistoryIndex = demoHistory.length;
    
    // Clear input
    demoInput.value = '';
    
    // Add user input to output
    addToDemoOutput(`<span class="prompt">$</span> ${command}`, 'user');
    
    // Process command
    setTimeout(() => {
        processCommand(command);
    }, 100);
}

function processCommand(command) {
    const cmd = Object.keys(demoCommands).find(key => 
        command.toLowerCase().startsWith(key.toLowerCase())
    );
    
    if (cmd) {
        const action = demoCommands[cmd];
        
        if (action.action === 'clear') {
            clearDemo();
        } else {
            addToDemoOutput(action.response, 'system');
        }
    } else {
        addToDemoOutput(`[ERROR] Unknown command: ${command}\nType 'help' for available commands`, 'error');
    }
    
    // Scroll to bottom
    demoOutput.scrollTop = demoOutput.scrollHeight;
}

function addToDemoOutput(text, type = 'system') {
    const line = document.createElement('div');
    line.className = `demo-line ${type}`;
    
    if (type === 'user') {
        line.innerHTML = `<span class="user-command">${text}</span>`;
    } else if (type === 'error') {
        line.innerHTML = `<span class="error">${text}</span>`;
    } else {
        line.innerHTML = text.split('\n').map(line => {
            if (line.startsWith('[AI]')) {
                return `<span class="ai-response">${line}</span>`;
            } else if (line.startsWith('•') || line.startsWith('→')) {
                return `<span class="list-item">${line}</span>`;
            }
            return line;
        }).join('<br>');
    }
    
    demoOutput.appendChild(line);
}

function clearDemo() {
    demoOutput.innerHTML = `
        <div class="welcome-message">
            <p>Welcome to SecureNow AI Interactive Demo</p>
            <p>Type <code>help</code> for available commands</p>
            <p>Try: <code>scan demo.target.com</code> or <code>analyze --vulnerabilities</code></p>
        </div>
    `;
}

function runDemo() {
    const commands = [
        'scan demo.target.com',
        'analyze --vulnerabilities',
        'report --generate',
        'status'
    ];
    
    let delay = 0;
    commands.forEach((cmd, index) => {
        setTimeout(() => {
            addToDemoOutput(`<span class="prompt">$</span> ${cmd}`, 'user');
            
            setTimeout(() => {
                processCommand(cmd);
            }, 500);
        }, delay);
        
        delay += 2000;
    });
}

function resetDemo() {
    clearDemo();
    demoHistory = [];
    demoHistoryIndex = -1;
}

function navigateDemoHistory(direction) {
    if (demoHistory.length === 0) return;
    
    if (direction === 'up') {
        if (demoHistoryIndex > 0) {
            demoHistoryIndex--;
        }
    } else {
        if (demoHistoryIndex < demoHistory.length - 1) {
            demoHistoryIndex++;
        } else {
            demoHistoryIndex = demoHistory.length;
            demoInput.value = '';
            return;
        }
    }
    
    if (demoHistoryIndex >= 0 && demoHistoryIndex < demoHistory.length) {
        demoInput.value = demoHistory[demoHistoryIndex];
    }
}

function autoCompleteCommand() {
    const input = demoInput.value.toLowerCase();
    const matchingCommand = Object.keys(demoCommands).find(cmd => 
        cmd.toLowerCase().startsWith(input)
    );
    
    if (matchingCommand) {
        demoInput.value = matchingCommand;
        // Move cursor to end
        demoInput.setSelectionRange(matchingCommand.length, matchingCommand.length);
    }
}

// ===== VIDEO DEMO =====
function showVideoDemo() {
    videoModal.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeVideoDemo() {
    videoModal.classList.remove('show');
    document.body.style.overflow = '';
}

// ===== MOBILE MENU =====
function toggleMobileMenu() {
    mobileMenu.classList.toggle('show');
    document.body.style.overflow = mobileMenu.classList.contains('show') ? 'hidden' : '';
}

// ===== SCROLL HANDLING =====
function handleScroll() {
    // Back to top button
    if (window.scrollY > 500) {
        backToTop.classList.add('show');
    } else {
        backToTop.classList.remove('show');
    }
    
    // Update breadcrumb
    updateBreadcrumb();
    
    // Animate stats when in view
    if (!statsAnimated && isElementInViewport(document.querySelector('.hero-stats'))) {
        animateStats();
        statsAnimated = true;
    }
}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// ===== STATS ANIMATION =====
function animateStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    statNumbers.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-count'));
        const suffix = stat.textContent.replace(/[0-9]/g, '');
        let current = 0;
        const increment = target / 50; // 50 frames
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            stat.textContent = Math.floor(current) + suffix;
        }, 30);
    });
}

// ===== FAQ FUNCTIONALITY =====
function toggleFaq(index) {
    const question = document.querySelectorAll('.faq-question')[index];
    const answer = document.querySelectorAll('.faq-answer')[index];
    const icon = question.querySelector('i');
    
    faqStates[index] = !faqStates[index];
    
    question.classList.toggle('active');
    answer.classList.toggle('show');
    
    // Close other FAQs
    document.querySelectorAll('.faq-question').forEach((q, i) => {
        if (i !== index && q.classList.contains('active')) {
            q.classList.remove('active');
            document.querySelectorAll('.faq-answer')[i].classList.remove('show');
            faqStates[i] = false;
        }
    });
}

// ===== CONTACT FORM =====
function handleContactSubmit(e) {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    // Validate
    if (!data.email || !data.name) {
        showNotification('Please fill in all required fields', 3000);
        return;
    }
    
    // Simulate form submission
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        // Simulate successful submission
        showNotification('Message sent successfully! We\'ll contact you soon.', 5000);
        e.target.reset();
        
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 2000);
}

// ===== KEYBOARD HELP =====
function showKeyboardHelp() {
    keyboardHelp.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function hideKeyboardHelp() {
    keyboardHelp.classList.remove('show');
    document.body.style.overflow = '';
}

// ===== BREADCRUMB =====
function updateBreadcrumb() {
    const sections = document.querySelectorAll('section');
    let currentSection = 'Home';
    
    sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= 100 && rect.bottom >= 100) {
            const id = section.id || section.querySelector('h2')?.textContent || 'Section';
            currentSection = id;
        }
    });
    
    breadcrumbCurrent.textContent = currentSection;
    
    // Show breadcrumb when not at top
    if (window.scrollY > 200) {
        breadcrumb.classList.add('show');
    } else {
        breadcrumb.classList.remove('show');
    }
}

// ===== UTILITY FUNCTIONS =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function isElementInViewport(el) {
    const rect = el.getBoundingClientRect();
    return (
        rect.top <= (window.innerHeight || document.documentElement.clientHeight) * 0.75 &&
        rect.bottom >= 0
    );
}

function handleResize() {
    // Close mobile menu on resize to desktop
    if (window.innerWidth > 768 && mobileMenu.classList.contains('show')) {
        toggleMobileMenu();
    }
}

// ===== INTERSECTION OBSERVER =====
function setupIntersectionObserver() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                
                // Add specific animations based on element type
                if (entry.target.classList.contains('usecase-card')) {
                    entry.target.style.animationDelay = `${entries.indexOf(entry) * 100}ms`;
                }
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    // Observe elements for animations
    document.querySelectorAll('.usecase-card, .capability-card, .stat-card').forEach(el => {
        observer.observe(el);
    });
}

// ===== ADDITIONAL CSS FOR ANIMATIONS =====
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .animate-in {
        animation: fadeInUp 0.6s ease forwards;
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .demo-line.system {
        color: #94a3b8;
        margin: 8px 0;
        line-height: 1.6;
    }
    
    .demo-line.user {
        color: #3b82f6;
        margin: 8px 0;
    }
    
    .demo-line.error {
        color: #ef4444;
        margin: 8px 0;
    }
    
    .ai-response {
        color: #10b981;
        font-weight: 500;
    }
    
    .list-item {
        display: block;
        margin-left: 20px;
        color: #cbd5e1;
    }
    
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--color-primary);
        color: white;
        padding: 12px 24px;
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-lg);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
    }
    
    /* Status indicator animations */
    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
    }
    
    /* Terminal cursor blink */
    #demoInput::after {
        content: '|';
        animation: blink 1s step-end infinite;
    }
    
    @keyframes blink {
        0%, 100% { opacity: 1; }
        50% { opacity: 0; }
    }
    
    /* Smooth scroll */
    html {
        scroll-behavior: smooth;
    }
    
    /* Focus styles */
    :focus-visible {
        outline: 2px solid var(--color-primary);
        outline-offset: 2px;
    }
    
    /* Custom scrollbar */
    ::-webkit-scrollbar {
        width: 10px;
    }
    
    ::-webkit-scrollbar-track {
        background: var(--color-bg);
    }
    
    ::-webkit-scrollbar-thumb {
        background: var(--color-primary);
        border-radius: 5px;
    }
    
    ::-webkit-scrollbar-thumb:hover {
        background: var(--color-primary-dark);
    }
`;
document.head.appendChild(style);

// ===== ERROR HANDLING =====
window.addEventListener('error', function(e) {
    console.error('Error occurred:', e.error);
    showNotification('An error occurred. Please refresh the page.', 5000);
});

// ===== SERVICE WORKER REGISTRATION (Future Enhancement) =====
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable service worker in production
        // navigator.serviceWorker.register('/sw.js');
    });
}

// ===== PERFORMANCE MONITORING =====
window.addEventListener('load', () => {
    // Log performance metrics
    if ('performance' in window) {
        const perfData = window.performance.timing;
        const loadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log(`Page loaded in ${loadTime}ms`);
        
        if (loadTime > 3000) {
            console.warn('Page load time is high. Consider optimizing.');
        }
    }
});

// ===== EXPORT FUNCTIONS FOR GLOBAL ACCESS =====
window.showKeyboardHelp = showKeyboardHelp;
window.hideKeyboardHelp = hideKeyboardHelp;
window.openSearch = openSearch;
window.closeSearch = closeSearch;
window.toggleTheme = toggleTheme;
window.switchInstallTab = switchInstallTab;
window.copyInstallCode = copyInstallCode;
window.showVideoDemo = showVideoDemo;
window.closeVideoDemo = closeVideoDemo;
window.toggleMobileMenu = toggleMobileMenu;
window.scrollToTop = scrollToTop;
window.toggleFaq = toggleFaq;
window.insertCommand = insertCommand;
window.executeCommand = executeCommand;
window.clearDemo = clearDemo;
window.runDemo = runDemo;
window.resetDemo = resetDemo;
window.submitContactForm = (e) => {
    if (contactForm) {
        const submitEvent = new Event('submit', { cancelable: true });
        contactForm.dispatchEvent(submitEvent);
    }
};

// Initialize the website
console.log('SecureNow Platform initialized successfully!');