import React, { useState, useEffect } from 'react';

// Use a CSS-in-JS solution or ensure your Tailwind setup is correct.
// We'll keep the styles object for now to ensure it works without Tailwind.
const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #e0f2fe 0%, #e8eaf6 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1rem',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  },
  card: {
    width: '100%',
    maxWidth: '28rem',
    background: 'white',
    borderRadius: '1rem',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    padding: '2rem',
    border: '1px solid #e5e7eb'
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem'
  },
  title: {
    fontSize: '1.875rem',
    fontWeight: '700',
    color: '#111827',
    marginBottom: '0.5rem'
  },
  subtitle: {
    color: '#6b7280'
  },
  fieldGroup: {
    marginBottom: '1.5rem'
  },
  label: {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '0.5rem'
  },
  input: {
    width: '100%',
    padding: '0.75rem 1rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.5rem',
    fontSize: '1rem',
    transition: 'all 0.2s',
    outline: 'none'
  },
  ifield: {
    width: '100%',
    padding: '0.75rem 1rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.5rem',
    minHeight: '3rem',
    backgroundColor: 'white'
  },
  button: {
    width: '100%',
    padding: '0.75rem 1rem',
    borderRadius: '0.5rem',
    fontSize: '1.125rem',
    fontWeight: '600',
    transition: 'all 0.2s',
    border: 'none',
    cursor: 'pointer'
  },
  buttonPrimary: {
    backgroundColor: '#2563eb',
    color: 'white',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    transform: 'translateY(0)'
  },
  buttonDisabled: {
    backgroundColor: '#d1d5db',
    color: '#9ca3af',
    cursor: 'not-allowed',
    transform: 'none',
    boxShadow: 'none'
  },
  status: {
    marginTop: '1.5rem',
    padding: '1rem',
    borderRadius: '0.5rem',
    textAlign: 'center',
    fontWeight: '500'
  },
  statusSuccess: {
    backgroundColor: '#ecfdf5',
    color: '#065f46',
    border: '1px solid #d1fae5'
  },
  statusError: {
    backgroundColor: '#fef2f2',
    color: '#991b1b',
    border: '1px solid #fecaca'
  },
  statusProcessing: {
    backgroundColor: '#eff6ff',
    color: '#1e40af',
    border: '1px solid #dbeafe'
  },
  testInfo: {
    marginTop: '1.5rem',
    padding: '1rem',
    backgroundColor: 'white',
    borderRadius: '0.5rem',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb'
  },
  testInfoTitle: {
    fontWeight: '600',
    color: '#111827',
    marginBottom: '0.5rem'
  },
  testInfoList: {
    fontSize: '0.875rem',
    color: '#4b5563',
    lineHeight: '1.5'
  }
};

function App() {
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [amount, setAmount] = useState('1.00');
  const [isScriptReady, setIsScriptReady] = useState(false);

  // The iFields key
  const IFIELDS_KEY = "montestorahacademefa9fea1c24845a899485877b517";
  const API_URL = "/api/process-payment";

  // This useEffect handles loading the external script only once
  useEffect(() => {
    const scriptUrl = 'https://cdn.cardknox.com/ifields/2.15.2405.1601/ifields.min.js';
    
    if (document.querySelector(`script[src="${scriptUrl}"]`)) {
      setIsScriptReady(true);
      return;
    }

    const script = document.createElement('script');
    script.src = scriptUrl;
    script.async = true;
    script.onload = () => {
      console.log('✅ Cardknox script loaded successfully.');
      setIsScriptReady(true);
    };
    script.onerror = () => {
      console.error('❌ Failed to load Cardknox script.');
      setStatus('❌ Error: Payment system script failed to load.');
    };
    document.head.appendChild(script);

    // No cleanup needed for this simple case
  }, []);

  // This useEffect handles initializing iFields AFTER the script is confirmed ready
  useEffect(() => {
    if (isScriptReady && window.iFields) {
      try {
        console.log('🔐 Setting Cardknox account...');
        
        window.iFields.setAccount(IFIELDS_KEY, "Cardknox-React-App", "1.0");
        console.log('✅ Account set successfully');
        
        // Use the new iFields.create method which is much cleaner
        window.iFields.create('card-number', {
          placeholder: '1234 1234 1234 1234',
          style: {
            base: { color: '#374151', fontSize: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }
          }
        });
        
        window.iFields.create('cvv', {
          placeholder: '123',
          style: {
            base: { color: '#374151', fontSize: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }
          }
        });
        
        setStatus('✅ Payment system ready - Enter card details.');
        
      } catch (error) {
        console.error('❌ Error initializing iFields:', error);
        setStatus('❌ Error: Invalid iFields key or network issue.');
      }
    } else if (isScriptReady && !window.iFields) {
      // This case should ideally not happen but is a good fallback
      console.error('❌ iFields object not available after script load.');
      setStatus('❌ Payment system not loaded. A script issue occurred.');
    }
  }, [isScriptReady, IFIELDS_KEY]);

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      setStatus('Please enter a valid amount.');
      return;
    }
    
    setIsLoading(true);
    setStatus('Processing payment...');

    try {
      if (window.iFields && window.iFields.getTokens) {
        window.iFields.getTokens(
          async (tokens) => {
            console.log('Received tokens:', tokens);
            
            try {
              const requestData = {
                xCardNum: tokens['card-number'],
                xCVV: tokens['cvv'],
                xAmount: amount
              };

              const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestData),
              });

              const result = await response.json();
              setIsLoading(false);
              
              if (response.ok) {
                setStatus(`✅ ${result.message}`);
              } else {
                setStatus(`❌ ${result.message}`);
              }
              
            } catch (error) {
              setIsLoading(false);
              setStatus('❌ Network error. Check your connection.');
              console.error('API call failed:', error);
            }
          },
          (error) => {
            setIsLoading(false);
            setStatus('❌ Payment validation failed. Check your card details.');
            console.error('Tokenization error:', error);
          }
        );
      } else {
        setIsLoading(false);
        setStatus('❌ Payment system not available. Please refresh the page.');
      }
    } catch (error) {
      setIsLoading(false);
      setStatus('❌ An unexpected error occurred.');
      console.error('Submit error:', error);
    }
  };

  const getStatusStyle = () => {
    if (status.includes('✅')) return styles.statusSuccess;
    if (status.includes('❌')) return styles.statusError;
    return styles.statusProcessing;
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>Payment Test</h1>
          <p style={styles.subtitle}>Secure payment processing with Cardknox</p>
        </div>

        <div>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Amount ($)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Card Number</label>
            <div id="card-number" style={styles.ifield}>
              {!isScriptReady && (
                <div style={{color: '#9ca3af', fontSize: '14px', textAlign: 'center', paddingTop: '0.5rem'}}>
                  Loading secure card field...
                </div>
              )}
            </div>
          </div>
          
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Security Code (CVV)</label>
            <div id="cvv" style={styles.ifield}>
              {!isScriptReady && (
                <div style={{color: '#9ca3af', fontSize: '14px', textAlign: 'center', paddingTop: '0.5rem'}}>
                  Loading secure CVV field...
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading || !isScriptReady}
            style={{
              ...styles.button,
              ...(isLoading || !isScriptReady ? styles.buttonDisabled : styles.buttonPrimary)
            }}
          >
            {isLoading ? '⏳ Processing...' : '💳 Process Payment'}
          </button>
        </div>

        {status && (
          <div style={{...styles.status, ...getStatusStyle()}}>
            {status}
          </div>
        )}
      </div>
      
      <div style={styles.testInfo}>
        <div style={styles.testInfoTitle}>Test Card Numbers:</div>
        <div style={styles.testInfoList}>
          • Visa: 4111 1111 1111 1111<br/>
          • Mastercard: 5555 5555 5555 4444<br/>
          • American Express: 3782 822463 10005<br/>
          • CVV: Any 3-4 digit number<br/>
          • Use any future expiration date
        </div>
      </div>
    </div>
  );
}

export default App;
