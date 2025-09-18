(() => {
    const logEl = document.getElementById('log');
    const statusEl = document.getElementById('status');
    const copyBtn = document.getElementById('copyUrlBtn');
    const commandInput = document.getElementById('commandInput');
    
    let imagePath = null;
    let commandHistory = [];
    let historyIndex = -1;

    function log(line, cls) {
        const span = document.createElement('div');
        if (cls) span.className = cls;
        span.textContent = line;
        logEl.appendChild(span);
        logEl.scrollTop = logEl.scrollHeight;
    }

    function setStatus(text) {
        statusEl.textContent = text;
    }

    function addCommandToHistory(cmd) {
        commandHistory.unshift(cmd);
        if (commandHistory.length > 50) commandHistory.pop();
        historyIndex = -1;
    }

    function showCommand(cmd) {
        log(`root@ctf:~$ ${cmd}`, 'muted');
    }

    async function checkImageAccess() {
        const commonPaths = ['/suspect.png', '/assets/suspect.png', '/sus.png', '/image.png', '/flag.png', '/hidden.png', '/secret.png'];

        async function probe(path) {
            try {
                // Try HEAD first
                const head = await fetch(path, { method: 'HEAD', cache: 'no-store' });
                if (head.ok) return path;
            } catch (_) {}
            try {
                // Fallback to GET without caching
                const get = await fetch(path, { method: 'GET', cache: 'no-store' });
                if (get.ok) return path;
            } catch (_) {}
            return null;
        }

        const results = await Promise.all(commonPaths.map(probe));
        const found = results.find(Boolean);
        if (found) imagePath = found;
        return found;
    }

    function executeCommand(cmd) {
        const parts = cmd.trim().split(' ');
        const command = parts[0].toLowerCase();
        const args = parts.slice(1);

        switch (command) {
            case 'help':
                log('Available commands:', 'info');
                log('  help     - Show this help message', 'muted');
                log('  scan     - Probe network for anomalies', 'muted');
                log('  ls       - Directory contents', 'muted');
                log('  find     - Locate specific file patterns', 'muted');
                log('  status   - Current operation status', 'muted');
                log('  clear    - Clear terminal screen', 'muted');
                log('  whoami   - User identification', 'muted');
                log('  cat      - Display file contents', 'muted');
                log('  file     - Analyze file properties', 'muted');
                log('  hint     - Get investigation guidance', 'muted');
                log('  submit   - Submit discovered intelligence', 'muted');
                break;

            case 'scan':
                log('scan> probing network interfaces...', 'muted');
                setTimeout(() => {
                    if (imagePath) {
                        log('scan> anomaly detected in data stream', 'ok');
                        log('scan> payload type: binary/visual', 'info');
                        log('scan> surface scan complete: no obvious irregularities', 'warn');
                        log('scan> recommendation: advanced inspection required', 'warn');
                    } else {
                        log('scan> network appears clean', 'err');
                        log('scan> checking local storage...', 'muted');
                        setTimeout(() => {
                            log('scan> local filesystem scan recommended', 'warn');
                        }, 400);
                    }
                }, 800);
                break;

            case 'ls':
                log('Directory contents:', 'info');
                log('  index.html    - Web interface', 'muted');
                log('  styles.css    - UI styling', 'muted');
                log('  app.js        - Core system files', 'muted');
                log('  server.py     - Backend services', 'muted');
                if (imagePath) {
                    log(`  ${imagePath.substring(1)}     - [UNKNOWN FORMAT]`, 'warn');
                } else {
                    log('  [no binary assets found]', 'err');
                }
                break;

            case 'find':
                if (args.length === 0) {
                    log('Usage: find <pattern>', 'warn');
                    log('Example: find .png', 'muted');
                } else {
                    const ext = args[0];
                    log(`find> searching filesystem for ${ext}...`, 'muted');
                    setTimeout(() => {
                        if (imagePath && imagePath.endsWith(ext)) {
                            log(`find> match: ${imagePath}`, 'ok');
                            log('find> file appears to contain visual data', 'info');
                        } else {
                            log(`find> no ${ext} files in current directory`, 'err');
                            log('find> try different extensions or check subdirectories', 'warn');
                        }
                    }, 500);
                }
                break;

            case 'status':
                log('Operation Status:', 'info');
                log('  Mission: Data recovery operation', 'muted');
                log('  Phase: Reconnaissance', 'ok');
                if (imagePath) {
                    log(`  Target: ${imagePath} identified`, 'ok');
                    log('  Priority: High - contains potential payload', 'warn');
                    log('  Action: Extract and analyze contents', 'warn');
                } else {
                    log('  Target: Not acquired', 'err');
                    log('  Recommendation: Expand search parameters', 'warn');
                }
                break;

            case 'clear':
                logEl.innerHTML = '';
                break;

            case 'whoami':
                log('Current user: root', 'info');
                log('System: CTF Challenge Terminal', 'muted');
                log('Access level: Full', 'ok');
                break;

            case 'cat':
                if (args.length === 0) {
                    log('Usage: cat <filename>', 'warn');
                } else if (args[0] === imagePath?.substring(1)) {
                    log('cat> binary data stream detected', 'warn');
                    log('cat> file contains non-textual content', 'info');
                    log('cat> specialized analysis tools required', 'warn');
                } else {
                    log(`cat> ${args[0]}: no such file or directory`, 'err');
                }
                break;

            case 'file':
                if (args.length === 0) {
                    log('Usage: file <filename>', 'warn');
                } else if (args[0] === imagePath?.substring(1)) {
                    log(`file> ${args[0]}: PNG image data`, 'ok');
                    log('file> standard visual content detected', 'info');
                    log('file> deeper analysis may reveal more than meets the eye', 'warn');
                } else {
                    log(`file> ${args[0]}: cannot open (No such file or directory)`, 'err');
                }
                break;

            case 'hint':
                log('Investigation Guidance:', 'info');
                log('', 'muted');
                log('🔍 Analysis indicates unusual data patterns in visual assets', 'warn');
                log('💡 Sometimes the secret hides where the picture tells no words', 'info');
                log('📊 Traditional file viewers may not reveal all contents', 'muted');
                log('🧩 Consider specialized analysis tools for hidden data', 'muted');
                log('🌐 Online resources may assist in extracting concealed information', 'muted');
                log('', 'muted');
                log('📝 Once you extract the intelligence, use "submit <flag>" to verify', 'ok');
                break;

            case 'submit':
                if (args.length === 0) {
                    log('Usage: submit <flag>', 'warn');
                    log('Example: submit flag{your_discovered_flag}', 'muted');
                } else {
                    const flag = args.join(' ');
                    log(`submit> transmitting intelligence: ${flag.substring(0, 15)}...`, 'muted');
                    submitFlag(flag);
                }
                break;

            default:
                if (cmd.trim()) {
                    log(`Command not found: ${command}`, 'err');
                    log('Type "help" for available commands', 'muted');
                }
        }
    }

    async function submitFlag(flag) {
        log('submit> establishing secure connection...', 'muted');
        
        try {
            const response = await fetch('/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ flag: flag })
            });

            const result = await response.json();
            
            if (result.success) {
                log('', 'muted');
                log('🎉 ████████████████████████████████', 'ok');
                log('🎉 ████ MISSION ACCOMPLISHED ████', 'ok');
                log('🎉 ████████████████████████████████', 'ok');
                log('', 'muted');
                log(`✅ ${result.message}`, 'ok');
                log(`🏳️  Validated Flag: ${result.flag}`, 'info');
                log('', 'muted');
                log('🚨 Intelligence successfully extracted and verified!', 'ok');
                setStatus('Mission Complete: Intelligence extracted and validated.');
            } else {
                log('❌ submit> transmission failed', 'err');
                log(`❌ ${result.message}`, 'err');
                log('💡 Double-check your extracted intelligence and try again', 'warn');
                log('💡 Use "hint" command if you need guidance', 'muted');
            }
        } catch (error) {
            log('❌ submit> connection error', 'err');
            log('❌ Unable to establish secure transmission', 'err');
            log('🔧 Ensure the backend server is running', 'warn');
            console.error('Submission error:', error);
        }
    }

    async function init() {
        log('CTF Challenge Terminal v2.1', 'info');
        log('Type "help" for available commands', 'muted');
        log('', 'muted');
        
        // Check for image in background
        imagePath = await checkImageAccess();
        
        if (imagePath) {
            setStatus('Anomaly detected. Terminal access granted for investigation.');
        } else {
            setStatus('System operational. No anomalies detected.');
        }
    }

    commandInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const cmd = commandInput.value.trim();
            if (cmd) {
                showCommand(cmd);
                addCommandToHistory(cmd);
                executeCommand(cmd);
                commandInput.value = '';
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (historyIndex < commandHistory.length - 1) {
                historyIndex++;
                commandInput.value = commandHistory[historyIndex] || '';
            }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex > 0) {
                historyIndex--;
                commandInput.value = commandHistory[historyIndex] || '';
            } else if (historyIndex === 0) {
                historyIndex = -1;
                commandInput.value = '';
            }
        }
    });

    copyBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            copyBtn.textContent = 'Copied!';
            setTimeout(() => (copyBtn.textContent = 'Copy Challenge URL'), 1200);
        } catch (e) {
            alert('Copy failed. Manually copy from the address bar.');
        }
    });

    document.addEventListener('DOMContentLoaded', init);
})();


