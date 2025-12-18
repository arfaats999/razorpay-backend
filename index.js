const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// >>> PUT YOUR TEST KEYS HERE (from Razorpay Dashboard, TEST mode only)
const RZP_KEY_ID = 'rzp_test_RsxXoRYaWnPuSj';
const RZP_KEY_SECRET = 'z4Ei6Yu5M2x7DuOPt0MYf4Tk';

// Health check (optional)
app.get('/', (req, res) => {
  res.send('Razorpay backend up');
});

// Create order endpoint
app.post('/create-order', async (req, res) => {
  try {
    const amountRupees = Number(req.body.amount) || 0;
    const bookingRef  = req.body.booking_ref || 'NO_REF';

    const amountPaise = Math.round(amountRupees * 100);

    const auth = Buffer.from(RZP_KEY_ID + ':' + RZP_KEY_SECRET).toString('base64');

    const response = await axios.post(
      'https://api.razorpay.com/v1/orders',
      {
        amount: amountPaise,
        currency: 'INR',
        receipt: bookingRef,
        notes: { booking_ref: bookingRef }
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic ' + auth
        }
      }
    );

    const data = response.data; // Razorpay order JSON

    res.json({
      success: true,
      order_id: data.id,
      amount: data.amount,
      currency: data.currency,
      receipt: data.receipt,
      status: data.status
    });
  } catch (err) {
    console.error(err.response ? err.response.data : err.message);
    res.status(500).json({
      success: false,
      error: err.response ? err.response.data : err.message
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Server listening on port', PORT);
});
