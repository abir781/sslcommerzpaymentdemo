const express = require('express');
const cors = require('cors');
const app = express();

// CORS enable করুন
app.use(cors());
app.use(express.json());

// YOUR CREDENTIALS
const STORE_ID = "acd6963b6c9c4521";
const STORE_PASS = "acd6963b6c9c4521@ssl";

app.post('/pay', async (req, res) => {
    try {
        const { amount } = req.body;
        const tran_id = "TXN_" + Date.now();
        
        const postData = {
            store_id: STORE_ID,
            store_passwd: STORE_PASS,
            total_amount: amount,
            currency: "BDT",
            tran_id: tran_id,
            success_url: `http://localhost:3000/success?tran_id=${tran_id}`,
            fail_url: `http://localhost:3000/fail?tran_id=${tran_id}`,
            cancel_url: `http://localhost:3000/cancel?tran_id=${tran_id}`,
            product_name: "Product",
            cus_name: "Customer",
            cus_email: "customer@email.com",
            cus_phone: "01700000000"
        };

        // SSLCommerz API call
        const apiRes = await fetch('https://sandbox.sslcommerz.com/gwprocess/v3/api.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: new URLSearchParams(postData).toString()
        });
        
        const data = await apiRes.json();
        res.json({ url: data.GatewayPageURL });
    } catch (error) {
        res.json({ error: error.message });
    }
});

// Simple response pages
app.get('/success', (req, res) => res.send('✅ Payment Successful'));
app.get('/fail', (req, res) => res.send('❌ Payment Failed'));
app.get('/cancel', (req, res) => res.send('⚠️ Payment Cancelled'));

app.listen(3000, () => console.log('Server: http://localhost:3000'));