// The backend will need the 'axios' library. `npm install axios` 
const axios = require('axios');

// This is the Vercel-specific handler function.
// It receives a request (req) and a response (res) object.
module.exports = async (req, res) => {
  // A. Access your secret API key from Vercel's environment variables.
  // This is the key that must NOT be in your frontend code.
  const CARDKNOX_API_KEY = process.env.CARDKNOX_API_KEY;

  if (!CARDKNOX_API_KEY) {
    return res.status(500).json({ message: 'Server configuration error: Missing API key.' });
  }

  // B. Retrieve the tokenized data from the frontend's request body.
  const { xCardNum, xCVV, xAmount } = req.body;
  
  if (!xCardNum || !xCVV || !xAmount) {
    return res.status(400).json({ message: 'Missing required token data.' });
  }

  const CARDKNOX_API_URL = "https://x1.cardknox.com/gatewayjson";

  try {
    // C. Construct the secure payload to send to Cardknox.
    // Note how we use the tokens (xCardNum, xCVV) here.
    const payload = {
      xKey: CARDKNOX_API_KEY,
      xCommand: 'cc:sale',
      xCardNum: xCardNum,
      xCVV: xCVV,
      xAmount: xAmount,
      xSoftwareName: 'Cardknox-Vercel-App',
      xSoftwareVersion: '1.0'
    };

    // D. Make the secure server-to-server POST request to Cardknox.
    const cardknoxResponse = await axios.post(CARDKNOX_API_URL, payload);
    const result = cardknoxResponse.data;

    // E. Send the result back to the frontend.
    if (result.xResult === 'A') {
      res.status(200).json({
        message: `Payment Approved! Transaction ID: ${result.xRefNum}`,
      });
    } else {
      res.status(400).json({
        message: `Payment Failed: ${result.xError || 'Unknown error.'}`,
      });
    }
  } catch (error) {
    console.error('Backend API call to Cardknox failed:', error.message);
    res.status(500).json({
      message: 'Internal server error. Please try again.',
    });
  }
};