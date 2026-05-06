const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8080;

// SAP Backend configuration
const SAP_HOST = "https://s4x.wdisp.bosch.com:443";
const SAP_USER = "WEB_NOVA_INT";
const SAP_PASS = "~83aKc$j(o{vpHQu%g3j%38li==rH5ph2Jb3\\Y)u";
const SAP_CLIENT = "011";

// Proxy OData V4 requests to SAP backend
app.use(
  "/sap",
  createProxyMiddleware({
    target: SAP_HOST,
    changeOrigin: true,
    secure: false,
    headers: {
      "Authorization": "Basic " + Buffer.from(SAP_USER + ":" + SAP_PASS).toString("base64"),
      "sap-client": SAP_CLIENT
    },
    onProxyReq: (proxyReq, req) => {
      // Set auth header
      proxyReq.setHeader(
        "Authorization",
        "Basic " + Buffer.from(SAP_USER + ":" + SAP_PASS).toString("base64")
      );
      proxyReq.setHeader("sap-client", SAP_CLIENT);

      // Forward CSRF token
      if (req.headers["x-csrf-token"]) {
        proxyReq.setHeader("x-csrf-token", req.headers["x-csrf-token"]);
      }
    },
    onProxyRes: (proxyRes, req, res) => {
      // Expose CSRF token to the client
      if (proxyRes.headers["x-csrf-token"]) {
        proxyRes.headers["access-control-expose-headers"] = "x-csrf-token";
      }
    }
  })
);

// Serve static webapp files
app.use(express.static(path.join(__dirname, "webapp")));

// Fallback to index.html for SPA routing
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "webapp", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`\n🚀 Travel CRUD App running at http://localhost:${PORT}`);
  console.log(`📡 OData V4 proxy -> ${SAP_HOST}/sap/opu/odata4/sap/zrap100_ui_travel_o4_000/...`);
  console.log(`\nOpen in browser to start managing travels!\n`);
});
