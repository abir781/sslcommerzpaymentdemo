const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

const PORT = 3000;
const STORE_ID = "acd6963b6c9c4521";
const STORE_PASS = "acd6963b6c9c4521@ssl";

// Root
app.get("/", (req, res) => {
  res.send(`
    <h1>SSLCommerz Debug</h1>
    <a href="/test">Test Payment</a>
  `);
});

// Test page
app.get("/test", (req, res) => {
  res.send(`
    <h2>Test Payment</h2>
    <input type="number" id="amount" value="100">
    <button onclick="pay()">Test Pay</button>
    <pre id="result"></pre>
    <script>
      async function pay() {
        const amount = document.getElementById('amount').value;
        const result = document.getElementById('result');
        result.innerHTML = 'Loading...';
        
        const res = await fetch('/pay', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({ amount: amount })
        });
        
        const data = await res.json();
        result.innerHTML = JSON.stringify(data, null, 2);
      }
    </script>
  `);
});

// Payment endpoint
app.post("/pay", async (req, res) => {
  console.log("🔔 Payment request:", req.body);
  
  const { amount } = req.body;
  
  if (!amount || amount < 10) {
    return res.json({ error: "Minimum 10 BDT" });
  }

  const tran_id = "TXN_" + Date.now();
  
  // ✅ SSLCommerz Sandbox TEST Credentials
  const postData = {
    store_id: "testbox",  // ✅ Sandbox test ID
    store_passwd: "qwerty", // ✅ Sandbox test password
    total_amount: amount,
    currency: "BDT",
    tran_id: tran_id,
    success_url: `http://localhost:${PORT}/success`,
    fail_url: `http://localhost:${PORT}/fail`,
    cancel_url: `http://localhost:${PORT}/cancel`,
    
    product_name: "Test Product",
    product_category: "Test",
    product_profile: "general",
    
    cus_name: "Test Customer",
    cus_email: "test@email.com",
    cus_add1: "Dhaka",
    cus_city: "Dhaka",
    cus_country: "Bangladesh",
    cus_phone: "01700000000",
    
    shipping_method: "NO",
    num_of_item: 1
  };

  console.log("📤 Post Data:", postData);

  try {
    const response = await fetch("https://sandbox.sslcommerz.com/gwprocess/v4/api.php", {
      method: "POST",
      headers: { 
        "Content-Type": "application/x-www-form-urlencoded",
        "Accept": "application/json"
      },
      body: new URLSearchParams(postData).toString()
    });
    
    console.log("📥 Response Status:", response.status);
    
    const responseText = await response.text();
    console.log("📥 Raw Response:", responseText.substring(0, 500));
    
    try {
      const data = JSON.parse(responseText);
      console.log("📥 Parsed Data:", data);
      
      if (data.status === 'SUCCESS' && data.GatewayPageURL) {
        res.json({ 
          success: true, 
          url: data.GatewayPageURL,
          message: "Payment session created"
        });
      } else {
        res.json({ 
          error: data.failedreason || "Payment failed",
          status: data.status,
          details: data
        });
      }
    } catch (parseError) {
      console.error("❌ JSON Parse Error:", parseError);
      res.json({ 
        error: "Invalid response from SSLCommerz",
        raw: responseText.substring(0, 300)
      });
    }
    
  } catch (error) {
    console.error("❌ Fetch Error:", error);
    res.json({ error: error.message });
  }
});

// Success
app.get("/success", (req, res) => {
  res.send(`
    <h1 style="color: green;">✅ Payment Successful</h1>
    <p>This is a test success page</p>
    <a href="/">Go Back</a>
  `);
});

// Fail
app.get("/fail", (req, res) => {
  res.send(`
    <h1 style="color: red;">❌ Payment Failed</h1>
    <p>This is a test fail page</p>
    <a href="/">Try Again</a>
  `);
});

// Cancel
app.get("/cancel", (req, res) => {
  res.send(`
    <h1 style="color: orange;">⚠️ Payment Cancelled</h1>
    <a href="/">Go Back</a>
  `);
});

// GET success route (existing)
app.get("/success", (req, res) => {
  res.send(`
    <h1>✅ Payment Successful (GET)</h1>
    <p>GET request received</p>
  `);
});

// ✅ POST success route (SSLCommerz পাঠাবে)
app.post("/success", (req, res) => {
  console.log("🔔 SSLCommerz POST Success Data:", req.body);
  
  // SSLCommerz থেকে data সংগ্রহ
  const { 
    tran_id, 
    val_id, 
    amount,
    currency,
    bank_tran_id,
    card_type,
    card_no,
    card_issuer,
    card_brand,
    card_issuer_country,
    card_issuer_country_code,
    store_id,
    verify_sign,
    verify_key,
    risk_level,
    risk_title
  } = req.body;
  
  // Database এ save করতে পারেন
  
  // User কে success page দেখান
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Payment Successful</title>
      <style>
        body { font-family: Arial; padding: 40px; }
        .success { color: green; }
        .info { background: #f5f5f5; padding: 20px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <h1 class="success">✅ Payment Successful!</h1>
      <div class="info">
        <h3>Payment Details:</h3>
        <p><strong>Transaction ID:</strong> ${tran_id || 'N/A'}</p>
        <p><strong>Validation ID:</strong> ${val_id || 'N/A'}</p>
        <p><strong>Amount:</strong> ${amount || 'N/A'} ${currency || 'BDT'}</p>
        <p><strong>Card Type:</strong> ${card_type || 'N/A'}</p>
        <p><strong>Card:</strong> ${card_brand || 'N/A'} (${card_issuer || 'N/A'})</p>
      </div>
      <a href="/">Go Home</a>
      
      <script>
        // Optional: Print receipt
        setTimeout(() => {
          console.log("Payment completed:", ${JSON.stringify(req.body)});
        }, 1000);
      </script>
    </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log(`✅ Debug server: http://localhost:${PORT}`);
  console.log(`✅ Test page: http://localhost:${PORT}/test`);
  console.log("⚠️ Using SSLCommerz TEST credentials (testbox/qwerty)");
});