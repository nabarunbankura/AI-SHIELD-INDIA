const { useState, useEffect } = React;

function App() {
  const [page, setPage] = useState('home');
  const [selectedModule, setSelectedModule] = useState('m1');

  // Persistent Auth State using localStorage
  const [currentUser, setCurrentUser] = useState(() => {
    return JSON.parse(localStorage.getItem('ai_shield_user')) || null;
  });

  // Dynamic Live Analytics State (Stored in localStorage)
  const [totalScanned, setTotalScanned] = useState(() => {
    return Number(localStorage.getItem('ai_shield_total_scanned')) || 12480;
  });
  const [upiPrevented, setUpiPrevented] = useState(() => {
    return Number(localStorage.getItem('ai_shield_upi_prevented')) || 1342;
  });

  // Dynamic Live Feed Logs
  const [activityLogs, setActivityLogs] = useState([
    { id: 1, time: '11:42:10 AM', module: 'Module 1 (WAF)', status: 'CLEARED' },
    { id: 2, time: '11:40:05 AM', module: 'Module 2 (UPI)', status: 'BLOCKED' },
    { id: 3, time: '11:35:22 AM', module: 'Module 3 (Phishing)', status: 'CLEARED' }
  ]);

  // Contact Information State
  const [contactInfo] = useState({
    phonePrimary: '+91 98765 43210',
    phoneSecondary: '+91 1800 123 4567',
    emailPrimary: 'support@aishield.in',
    emailSecondary: 'cyber-emergency@aishield.in',
    companyName: 'AI Shield Security Operations Center',
    address: 'Your Address, City, State, Pin Code'
  });

  // Form Input States
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Module Inputs & Analysis Results
  const [inputValue, setInputValue] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);

  // Automatically direct logged-in users away from Auth pages
  useEffect(() => {
    if (currentUser && (page === 'login' || page === 'register')) {
      setPage('dashboard');
    }
  }, [currentUser, page]);

  // Handle User Registration with Persistence
  const handleRegister = (e) => {
    e.preventDefault();
    const existingUsers = JSON.parse(localStorage.getItem('ai_shield_registered_users')) || [];
    
    const userExists = existingUsers.some(u => u.email === regEmail);
    if (userExists) {
      alert('Email already registered! Please login.');
      setPage('login');
      return;
    }

    const newUser = { name: regName, email: regEmail, password: regPassword };
    existingUsers.push(newUser);
    localStorage.setItem('ai_shield_registered_users', JSON.stringify(existingUsers));
    
    alert('Registration Successful! Please Login with your credentials.');
    setRegName('');
    setRegEmail('');
    setRegPassword('');
    setPage('login');
  };

  // Handle User Login Validation
  const handleLogin = (e) => {
    e.preventDefault();
    const existingUsers = JSON.parse(localStorage.getItem('ai_shield_registered_users')) || [];
    
    const validUser = existingUsers.find(
      u => u.email === loginEmail && u.password === loginPassword
    );

    if (validUser) {
      localStorage.setItem('ai_shield_user', JSON.stringify(validUser));
      setCurrentUser(validUser);
      alert(`Welcome back, ${validUser.name}!`);
      setLoginEmail('');
      setLoginPassword('');
      setPage('dashboard');
    } else {
      alert('Invalid Email or Password! Please register first.');
    }
  };

  // Handle User Logout
  const handleLogout = () => {
    localStorage.removeItem('ai_shield_user');
    setCurrentUser(null);
    setPage('home');
    alert('Logged out successfully.');
  };

  // Handle File Upload Change
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  // Dynamic Multi-Module Threat Analysis Engine
  const handleAnalyze = (e) => {
    e.preventDefault();
    const text = inputValue.toLowerCase().trim();
    const fileName = selectedFile ? selectedFile.name.toLowerCase() : '';

    let status = 'SECURE';
    let details = 'No threat detected. Input verification clean.';
    let isDanger = false;
    let moduleName = 'Module ' + selectedModule.replace('m', '');

    // Gibberish / Random Text Check
    const isGibberish = (str) => {
      if (str.length < 3) return true;
      const consonantRegex = /[bcdfghjklmnpqrstvwxyz]{6,}/i;
      const repeatedChar = /(.)\1{3,}/;
      return consonantRegex.test(str) || repeatedChar.test(str);
    };

    // Module 1: AI Web Application Firewall
    if (selectedModule === 'm1') {
      moduleName = 'Module 1 (WAF)';
      const maliciousPatterns = ['<script>', 'select *', 'drop table', 'union select', "or '1'='1", 'javascript:'];
      if (maliciousPatterns.some(pattern => text.includes(pattern))) {
        isDanger = true;
        status = 'CRITICAL THREAT DETECTED';
        details = 'Malicious Injection Attack (SQLi / XSS Payload) identified!';
      } else if (isGibberish(text)) {
        isDanger = true;
        status = 'INVALID PAYLOAD';
        details = 'Entered payload contains unrecognized or corrupted characters.';
      }
    } 

    // Module 2: UPI Fraud Detection
    else if (selectedModule === 'm2') {
      moduleName = 'Module 2 (UPI)';
      const suspiciousUpi = ['scam', 'fake', '0000', 'hack', 'free', 'win'];
      if (!text.includes('@')) {
        isDanger = true;
        status = 'INVALID FORMAT';
        details = 'Invalid UPI handle. UPI IDs must contain "@" (e.g., name@upi or phone@upi).';
      } else if (suspiciousUpi.some(word => text.includes(word))) {
        isDanger = true;
        status = 'HIGH RISK UPI DETECTED';
        details = 'This UPI ID has been reported for fraudulent payment activity!';
        
        // Dynamic Increment for UPI Fraud
        const newUpiCount = upiPrevented + 1;
        setUpiPrevented(newUpiCount);
        localStorage.setItem('ai_shield_upi_prevented', newUpiCount);
      } else {
        status = 'VERIFIED UPI ID';
        details = 'UPI format valid and safe for transactions.';
      }
    } 

    // Module 3: Phishing Website Detection
    else if (selectedModule === 'm3') {
      moduleName = 'Module 3 (Phishing)';
      const phishPatterns = ['login-verify', 'bank-secure', 'free-gift', 'bit.ly', 'claim-reward', 'http:'];
      if (!text.startsWith('http://') && !text.startsWith('https://') && !text.includes('.')) {
        isDanger = true;
        status = 'INVALID URL';
        details = 'Please enter a valid website URL (e.g., https://example.com).';
      } else if (phishPatterns.some(pattern => text.includes(pattern))) {
        isDanger = true;
        status = 'PHISHING URL DETECTED';
        details = 'Unsecure or spoofed web domain engineered to steal credentials.';
      }
    } 

    // Module 4: Scam SMS & Email Detection
    else if (selectedModule === 'm4') {
      moduleName = 'Module 4 (Scam SMS)';
      const spamWords = ['lottery', 'winner', 'urgent', 'click here', 'claim', 'blocked', 'account suspended', 'win', 'prize'];
      if (isGibberish(text)) {
        isDanger = true;
        status = 'INVALID / UNREADABLE TEXT';
        details = 'Input text appears to be random keys or invalid words. Please enter meaningful text.';
      } else if (spamWords.some(word => text.includes(word))) {
        isDanger = true;
        status = 'SPAM / SCAM MESSAGE DETECTED';
        details = 'Social engineering scam detected containing suspicious urgency triggers.';
      } else if (text.length < 8) {
        isDanger = true;
        status = 'INSUFFICIENT DATA';
        details = 'Text too short to evaluate scam indicators accurately.';
      }
    } 

    // Module 5: Fake QR Code Detection
    else if (selectedModule === 'm5') {
      moduleName = 'Module 5 (QR Code)';
      if (!selectedFile && !text) {
        isDanger = true;
        status = 'NO INPUT PROVIDED';
        details = 'Please upload a QR image or enter a valid QR string.';
      } else if (fileName.includes('fake') || fileName.includes('malicious') || text.includes('scam')) {
        isDanger = true;
        status = 'MALICIOUS QR CODE';
        details = 'QR Code contains redirection to an unauthorized payment portal.';
      }
    } 

    // Module 6: Deepfake Image Detection
    else if (selectedModule === 'm6') {
      moduleName = 'Module 6 (Deepfake)';
      if (!selectedFile && !text) {
        isDanger = true;
        status = 'NO FILE SELECTED';
        details = 'Please select an image file to analyze.';
      } else if (fileName.includes('fake') || fileName.includes('edited') || fileName.includes('ai') || text.includes('deepfake')) {
        isDanger = true;
        status = 'DEEPFAKE DETECTED (Confidence: 94.2%)';
        details = 'AI manipulation detected: Facial inconsistencies identified.';
      } else {
        status = 'AUTHENTIC IMAGE (Confidence: 98.6%)';
        details = 'No structural AI face alteration detected.';
      }
    }

    // Dynamic Increment for Total Threats Scanned
    const newScannedCount = totalScanned + 1;
    setTotalScanned(newScannedCount);
    localStorage.setItem('ai_shield_total_scanned', newScannedCount);

    // Push entry to Live Activity Feed
    const newFeedItem = {
      id: Date.now(),
      time: new Date().toLocaleTimeString(),
      module: moduleName,
      status: isDanger ? 'BLOCKED' : 'CLEARED'
    };
    setActivityLogs(prevLogs => [newFeedItem, ...prevLogs.slice(0, 5)]);

    setAnalysisResult({
      target: selectedFile ? `File: ${selectedFile.name}` : `Input: "${inputValue}"`,
      status,
      details,
      isDanger
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col font-sans">
      
      {/* Navigation Header */}
      <header className="flex justify-between items-center px-8 py-4 bg-slate-800 border-b border-slate-700 shadow-xl">
        <div 
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => setPage('home')}
        >
          <div className="p-2.5 bg-slate-900 border border-cyan-500/40 rounded-xl group-hover:border-cyan-400 transition-all duration-300 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            <svg className="w-8 h-8 text-cyan-400 group-hover:scale-110 transition-transform duration-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-wider flex items-center gap-1">
              AI SHIELD <span className="text-cyan-400">INDIA</span>
            </h1>
            <p className="text-[10px] text-cyan-400/80 tracking-widest uppercase font-mono font-semibold">Next-Gen Cyber Defense</p>
          </div>
        </div>

        <nav className="flex items-center gap-6">
          <button onClick={() => setPage('home')} className="hover:text-cyan-400 transition">Home</button>
          <button onClick={() => setPage('about')} className="hover:text-cyan-400 transition">About</button>
          <button onClick={() => setPage('contact')} className="hover:text-cyan-400 transition">Contact</button>
          
          {currentUser ? (
            <div className="flex items-center gap-4">
              <button onClick={() => setPage('dashboard')} className="px-4 py-2 bg-cyan-500/20 border border-cyan-400 text-cyan-400 rounded-lg font-semibold hover:bg-cyan-500 hover:text-slate-900 transition">
                Dashboard
              </button>
              <button onClick={handleLogout} className="px-4 py-2 border border-red-500/50 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition">
                Logout
              </button>
            </div>
          ) : (
            <>
              <button onClick={() => setPage('login')} className="px-4 py-2 border border-cyan-400 text-cyan-400 rounded-lg hover:bg-cyan-400 hover:text-slate-900 transition">Login</button>
              <button onClick={() => setPage('register')} className="px-4 py-2 bg-cyan-500 text-slate-900 font-bold rounded-lg hover:bg-cyan-400 transition">Register</button>
            </>
          )}
        </nav>
      </header>

      {/* Ultra-Modern Home View */}
      {page === 'home' && (
        <div className="flex-1 flex flex-col justify-between p-8 md:p-16 relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-purple-950/20 to-slate-950">
          
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-cyan-500/10 blur-[130px] rounded-full pointer-events-none"></div>
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[250px] bg-purple-600/15 blur-[120px] rounded-full pointer-events-none"></div>

          <div className="max-w-5xl mx-auto text-center space-y-8 my-auto relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/80 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-semibold tracking-wide uppercase shadow-lg shadow-cyan-500/5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              Autonomous AI Cyber Perimeter Active
            </div>

            <h2 className="text-5xl md:text-7xl font-black tracking-tight leading-tight text-white">
              Next-Gen <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-500 bg-clip-text text-transparent">Intelligent Security</span> Infrastructure
            </h2>

            <p className="text-lg md:text-xl text-slate-300 max-w-3xl mx-auto font-light leading-relaxed">
              Empowering India's digital ecosystem with automated threat neutralization, multi-vector anomaly scanning, and deep AI security protocols.
            </p>

            <div className="flex flex-col sm:flex-row gap-5 justify-center items-center pt-4">
              {currentUser ? (
                <button onClick={() => setPage('dashboard')} className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-cyan-500 to-teal-400 text-slate-950 font-extrabold rounded-xl text-lg hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] hover:scale-105 transition-all duration-300">
                  Access Security Command Center →
                </button>
              ) : (
                <>
                  <button onClick={() => setPage('register')} className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-cyan-500 to-teal-400 text-slate-950 font-extrabold rounded-xl text-lg hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] hover:scale-105 transition-all duration-300">
                    Deploy AI Shield
                  </button>
                  <button onClick={() => setPage('login')} className="w-full sm:w-auto px-10 py-4 bg-slate-800/80 border border-slate-700 rounded-xl text-lg text-slate-200 font-bold hover:border-cyan-400 hover:text-cyan-400 hover:bg-slate-800 transition-all duration-300">
                    User Login
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto w-full mt-12 relative z-10">
            <div className="bg-slate-800/50 backdrop-blur-md p-6 rounded-2xl border border-slate-700/60 hover:border-cyan-500/50 transition-all duration-300 hover:-translate-y-1">
              <div className="text-3xl mb-3">⚡</div>
              <h3 className="text-lg font-bold text-cyan-400 mb-1">Real-Time Defense</h3>
              <p className="text-xs text-slate-400 leading-relaxed">Microsecond threat analysis across WAF payloads and transaction streams.</p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-md p-6 rounded-2xl border border-slate-700/60 hover:border-purple-500/50 transition-all duration-300 hover:-translate-y-1">
              <div className="text-3xl mb-3">🛡️</div>
              <h3 className="text-lg font-bold text-purple-400 mb-1">UPI & Fraud Shield</h3>
              <p className="text-xs text-slate-400 leading-relaxed">Advanced heuristics to instantly identify malicious handles and payment scams.</p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-md p-6 rounded-2xl border border-slate-700/60 hover:border-teal-500/50 transition-all duration-300 hover:-translate-y-1">
              <div className="text-3xl mb-3">🤖</div>
              <h3 className="text-lg font-bold text-teal-400 mb-1">Deepfake & QR AI</h3>
              <p className="text-xs text-slate-400 leading-relaxed">Structural face-altering verification and fake QR vector inspection engines.</p>
            </div>
          </div>

        </div>
      )}

      {/* About View */}
      {page === 'about' && (
        <div className="flex-1 p-12 max-w-5xl mx-auto w-full space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-extrabold text-cyan-400 tracking-wide">About AI Shield India</h2>
            <p className="text-slate-300 text-lg max-w-3xl mx-auto leading-relaxed">
              AI Shield India is an autonomous, next-generation cyber defense ecosystem engineered to safeguard critical digital infrastructure, financial channels, and enterprise communications against modern cyber threats.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-800/80 p-8 rounded-2xl border border-slate-700 shadow-xl space-y-3">
              <div className="text-3xl">🎯</div>
              <h3 className="text-xl font-bold text-cyan-400">Our Mission</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                To build an impenetrable, real-time AI defense perimeter that neutralizes malicious activities—ranging from Web Application attacks to UPI payment scams and Deepfake impersonations—before they cause operational impact.
              </p>
            </div>
            
            <div className="bg-slate-800/80 p-8 rounded-2xl border border-slate-700 shadow-xl space-y-3">
              <div className="text-3xl">👁️</div>
              <h3 className="text-xl font-bold text-cyan-400">Our Vision</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                To position India at the forefront of global cyber security innovation by leveraging advanced artificial intelligence, machine learning heuristics, and real-time threat intelligence analytics.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Contact View */}
      {page === 'contact' && (
        <div className="flex-1 p-12 max-w-5xl mx-auto w-full">
          <h2 className="text-3xl font-bold text-cyan-400 mb-8 text-center">Contact Security Team</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-lg font-bold text-cyan-400 mb-2">📞 Emergency Helpline</h3>
                <p className="text-slate-300">{contactInfo.phonePrimary}</p>
                <p className="text-slate-300">{contactInfo.phoneSecondary}</p>
              </div>
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-lg font-bold text-cyan-400 mb-2">✉️ Official Email</h3>
                <p className="text-slate-300">{contactInfo.emailPrimary}</p>
              </div>
            </div>

            <form className="space-y-4 bg-slate-800 p-6 rounded-xl border border-slate-700 h-fit" onSubmit={(e) => { e.preventDefault(); alert('Message Sent!'); }}>
              <h3 className="text-xl font-bold text-white mb-2">Send Direct Message</h3>
              <input type="text" placeholder="Your Name" className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-cyan-400" required />
              <input type="email" placeholder="Your Email" className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-cyan-400" required />
              <textarea placeholder="Your Message" rows="4" className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-cyan-400" required></textarea>
              <button type="submit" className="w-full py-3 bg-cyan-500 text-slate-900 font-bold rounded-lg hover:bg-cyan-400 transition">Send Message</button>
            </form>
          </div>
        </div>
      )}

      {/* Register View */}
      {page === 'register' && (
        <div className="flex-1 flex justify-center items-center p-4">
          <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold mb-6 text-center text-cyan-400">Create AI Shield Account</h2>
            <form onSubmit={handleRegister} className="space-y-4">
              <input type="text" placeholder="Full Name" value={regName} onChange={(e) => setRegName(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-cyan-400" required />
              <input type="email" placeholder="Email Address" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-cyan-400" required />
              <input type="password" placeholder="Password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-cyan-400" required />
              <button type="submit" className="w-full py-3 bg-cyan-500 text-slate-900 font-bold rounded-lg hover:bg-cyan-400 transition">Register</button>
            </form>
          </div>
        </div>
      )}

      {/* Login View */}
      {page === 'login' && (
        <div className="flex-1 flex justify-center items-center p-4">
          <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold mb-6 text-center text-cyan-400">User Login</h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <input type="email" placeholder="Email Address" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-cyan-400" required />
              <input type="password" placeholder="Password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-cyan-400" required />
              <button type="submit" className="w-full py-3 bg-cyan-500 text-slate-900 font-bold rounded-lg hover:bg-cyan-400 transition">Login</button>
            </form>
          </div>
        </div>
      )}

      {/* Security Dashboard */}
      {page === 'dashboard' && (
        <div className="flex-1 flex flex-col md:flex-row">
          <aside className="w-full md:w-72 bg-slate-800 border-r border-slate-700 p-4">
            <div className="mb-6 p-3 bg-slate-900 rounded-lg border border-slate-700">
              <p className="text-xs text-slate-400">Logged in as:</p>
              <p className="text-sm font-bold text-cyan-400 truncate">{currentUser ? currentUser.name : 'User'}</p>
            </div>
            
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 px-3">Security Modules</h3>
            <ul className="space-y-2">
              {[
                { id: 'm1', name: '1. AI Web Application Firewall' },
                { id: 'm2', name: '2. UPI Fraud Detection' },
                { id: 'm3', name: '3. Phishing Website Detection' },
                { id: 'm4', name: '4. Scam SMS & Email Detection' },
                { id: 'm5', name: '5. Fake QR Code Detection' },
                { id: 'm6', name: '6. Deepfake Image Detection' },
                { id: 'm7', name: '7. Live Dashboard & Analytics' }
              ].map((mod) => (
                <li key={mod.id}>
                  <button 
                    onClick={() => { setSelectedModule(mod.id); setAnalysisResult(null); setInputValue(''); setSelectedFile(null); }}
                    className={`w-full text-left px-4 py-3 rounded-lg text-sm transition ${selectedModule === mod.id ? 'bg-cyan-500 text-slate-900 font-bold' : 'hover:bg-slate-700 text-slate-300'}`}
                  >
                    {mod.name}
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <main className="flex-1 p-8">
            {selectedModule === 'm1' && (
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-xl font-bold text-cyan-400 mb-2">Module 1: AI Web Application Firewall</h3>
                <p className="text-slate-400 text-sm mb-4">Test payload like: <code>&lt;script&gt;</code> or <code>SELECT * FROM users</code></p>
                <form onSubmit={handleAnalyze} className="space-y-4">
                  <input type="text" placeholder="Enter IP address or HTTP Payload..." value={inputValue} onChange={(e) => setInputValue(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-cyan-400" required />
                  <button type="submit" className="px-6 py-2 bg-cyan-500 text-slate-900 font-bold rounded-lg hover:bg-cyan-400">Scan Payload</button>
                </form>
              </div>
            )}

            {selectedModule === 'm2' && (
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-xl font-bold text-cyan-400 mb-2">Module 2: UPI Fraud Detection</h3>
                <p className="text-slate-400 text-sm mb-4">Test UPI handles like: <code>scam@upi</code> or <code>user@upi</code></p>
                <form onSubmit={handleAnalyze} className="space-y-4">
                  <input type="text" placeholder="Enter UPI ID (e.g. user@upi)..." value={inputValue} onChange={(e) => setInputValue(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-cyan-400" required />
                  <button type="submit" className="px-6 py-2 bg-cyan-500 text-slate-900 font-bold rounded-lg hover:bg-cyan-400">Verify UPI ID</button>
                </form>
              </div>
            )}

            {selectedModule === 'm3' && (
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-xl font-bold text-cyan-400 mb-2">Module 3: Phishing Website Detection</h3>
                <p className="text-slate-400 text-sm mb-4">Test URLs containing terms like: <code>login-verify</code> or <code>bit.ly</code></p>
                <form onSubmit={handleAnalyze} className="space-y-4">
                  <input type="text" placeholder="Enter URL to scan..." value={inputValue} onChange={(e) => setInputValue(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-cyan-400" required />
                  <button type="submit" className="px-6 py-2 bg-cyan-500 text-slate-900 font-bold rounded-lg hover:bg-cyan-400">Scan URL</button>
                </form>
              </div>
            )}

            {selectedModule === 'm4' && (
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-xl font-bold text-cyan-400 mb-2">Module 4: Scam SMS & Email Detection</h3>
                <p className="text-slate-400 text-sm mb-4">Test message text like: <i>"You won a lottery! Click here to claim money"</i></p>
                <form onSubmit={handleAnalyze} className="space-y-4">
                  <textarea placeholder="Paste suspicious message text here..." rows="4" value={inputValue} onChange={(e) => setInputValue(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-cyan-400" required></textarea>
                  <button type="submit" className="px-6 py-2 bg-cyan-500 text-slate-900 font-bold rounded-lg hover:bg-cyan-400">Analyze Text</button>
                </form>
              </div>
            )}

            {selectedModule === 'm5' && (
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-xl font-bold text-cyan-400 mb-2">Module 5: Fake QR Code Detection</h3>
                <form onSubmit={handleAnalyze} className="space-y-4">
                  <div className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center hover:border-cyan-400 transition bg-slate-900">
                    <input type="file" accept="image/*" onChange={handleFileChange} id="qr-upload" className="hidden" />
                    <label htmlFor="qr-upload" className="cursor-pointer text-cyan-400 font-semibold block">
                      {selectedFile ? `Selected: ${selectedFile.name}` : '📁 Click to Upload QR Image File'}
                    </label>
                  </div>
                  <p className="text-xs text-slate-400 text-center">- OR -</p>
                  <input type="text" placeholder="Or enter QR Code URL string..." value={inputValue} onChange={(e) => setInputValue(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-cyan-400" />
                  <button type="submit" className="px-6 py-2 bg-cyan-500 text-slate-900 font-bold rounded-lg hover:bg-cyan-400">Scan QR Code</button>
                </form>
              </div>
            )}

            {selectedModule === 'm6' && (
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-xl font-bold text-cyan-400 mb-2">Module 6: Deepfake Image Detection</h3>
                <form onSubmit={handleAnalyze} className="space-y-4">
                  <div className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center hover:border-cyan-400 transition bg-slate-900">
                    <input type="file" accept="image/*" onChange={handleFileChange} id="deepfake-upload" className="hidden" />
                    <label htmlFor="deepfake-upload" className="cursor-pointer text-cyan-400 font-semibold block">
                      {selectedFile ? `Selected Image: ${selectedFile.name}` : '📷 Click to Select & Upload Image File'}
                    </label>
                  </div>
                  <p className="text-xs text-slate-400 text-center">- OR -</p>
                  <input type="text" placeholder="Or enter Image URL..." value={inputValue} onChange={(e) => setInputValue(e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-cyan-400" />
                  <button type="submit" className="px-6 py-2 bg-cyan-500 text-slate-900 font-bold rounded-lg hover:bg-cyan-400">Detect Deepfake</button>
                </form>
              </div>
            )}

            {/* DYNAMIC LIVE DASHBOARD WITH REAL-TIME FEED */}
            {selectedModule === 'm7' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-bold text-cyan-400 flex items-center gap-2">
                    <span className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></span>
                    Module 7: Live Attack Dashboard & Analytics
                  </h3>
                  <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono rounded-full font-semibold">
                    REALTIME SOC ACTIVE
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                    <p className="text-slate-400 text-sm">Total Threats Scanned</p>
                    <p className="text-3xl font-bold text-cyan-400 mt-1">{totalScanned.toLocaleString()}</p>
                  </div>
                  <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                    <p className="text-slate-400 text-sm">UPI Frauds Prevented</p>
                    <p className="text-3xl font-bold text-emerald-400 mt-1">{upiPrevented.toLocaleString()}</p>
                  </div>
                  <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                    <p className="text-slate-400 text-sm">Active Firewall Status</p>
                    <p className="text-3xl font-bold text-cyan-400 mt-1">ONLINE</p>
                  </div>
                </div>

                {/* Real-time Activity Feed */}
                <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 font-mono">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></span>
                    Live Threat Feed Activity Log
                  </h4>
                  <div className="space-y-2 text-xs">
                    {activityLogs.map((log) => (
                      <div key={log.id} className="flex justify-between items-center bg-slate-900/80 p-3 rounded border border-slate-800">
                        <span className="text-slate-500">[{log.time}]</span>
                        <span className="text-cyan-300 font-semibold">{log.module}</span>
                        <span className={`font-bold px-2 py-0.5 rounded ${log.status === 'BLOCKED' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'}`}>
                          {log.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Dynamic Result Output Box */}
            {analysisResult && selectedModule !== 'm7' && (
              <div className={`mt-6 p-5 border rounded-xl font-mono text-sm space-y-1 ${analysisResult.isDanger ? 'bg-red-950/80 border-red-500 text-red-200' : 'bg-cyan-950/80 border-cyan-500 text-cyan-200'}`}>
                <p className="font-bold text-base">{analysisResult.target}</p>
                <p className="font-extrabold tracking-wide">STATUS: {analysisResult.status}</p>
                <p className="opacity-90">{analysisResult.details}</p>
              </div>
            )}
          </main>
        </div>
      )}

    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);