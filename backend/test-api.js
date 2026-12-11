const http = require("http");

function req(path, method, body, token) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = "Bearer " + token;
    if (data) headers["Content-Length"] = Buffer.byteLength(data);
    const r = http.request(
      { hostname: "localhost", port: 4000, path, method, headers },
      (res) => {
        let raw = "";
        res.on("data", (c) => (raw += c));
        res.on("end", () => resolve({ status: res.statusCode, body: raw }));
      }
    );
    r.on("error", reject);
    if (data) r.write(data);
    r.end();
  });
}

(async () => {
  try {
    const h = await req("/api/health", "GET");
    console.log("health:", h.status, h.body);

    const lr = await req("/api/auth/login", "POST", { phone: "+91 98765 43210", password: "kisan123" });
    console.log("login status:", lr.status);
    const login = JSON.parse(lr.body);
    console.log("token:", login.token ? login.token.slice(0, 20) + "..." : "none");

    if (login.token) {
      const mr = await req("/api/auth/me", "GET", null, login.token);
      console.log("me status:", mr.status, mr.body);
    }
  } catch (e) {
    console.error("ERR", e.message);
  }
})();
