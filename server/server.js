const express = require("express");
const cors = require("cors");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const {
  DynamoDBDocumentClient,
  ScanCommand,
  PutCommand,
  DeleteCommand,
} = require("@aws-sdk/lib-dynamodb");

const app = express();
app.use(cors());
app.use(express.json());

// AWS DynamoDB (ap-south-1 Mumbai)
const client = new DynamoDBClient({ region: process.env.AWS_REGION || "ap-south-1" });
const docClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: { removeUndefinedValues: true },
});

const CENTERS_TABLE = "WinterCenters";
const SUBSCRIBERS_TABLE = "WinterSubscribers";

// Local memory fallback (jab tak AWS credentials configure na hon)
const localCenters = [];
const localSubscribers = new Map();
const helpRequests = [];

app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true, service: "winter-relief-finder-server" });
});

// 1. GET /centers
app.get("/centers", async (_req, res) => {
  try {
    const data = await docClient.send(new ScanCommand({ TableName: CENTERS_TABLE }));
    const items = data.Items || [];
    res.status(200).json(items.length ? items : localCenters);
  } catch (err) {
    console.warn("DynamoDB unavailable for GET /centers, using local memory:", err.name);
    res.status(200).json(localCenters);
  }
});

// 2. POST /centers
app.post("/centers", async (req, res) => {
  const { name, location, region, type, phone, status, lat, lng, centerId } = req.body || {};
  if (!name?.trim() || !location?.trim()) {
    return res.status(400).json({ error: "Name and location are required." });
  }

  const item = {
    centerId: centerId ? String(centerId) : String(Date.now()),
    name: name.trim(),
    location: location.trim(),
    region: region || "Uttar Pradesh",
    type: type || "Night Shelter",
    phone: phone?.trim() || "",
    status: status || "Status unknown",
    lat: typeof lat === "number" ? lat : undefined,
    lng: typeof lng === "number" ? lng : undefined,
    pending: true,
    createdAt: new Date().toISOString(),
  };

  try {
    await docClient.send(new PutCommand({ TableName: CENTERS_TABLE, Item: item }));
    res.status(201).json({ message: "Saved to AWS DynamoDB", center: item });
  } catch (err) {
    console.warn("DynamoDB unavailable for POST /centers, saving locally:", err.name);
    localCenters.unshift(item);
    res.status(201).json({ message: "Saved locally (demo fallback)", center: item });
  }
});

// 3. POST /subscribe
app.post("/subscribe", async (req, res) => {
  const { phone, role } = req.body || {};
  if (!phone || !["volunteer", "seeker"].includes(role)) {
    return res.status(400).json({ error: "Valid phone and role are required." });
  }

  const record = {
    phone: String(phone),
    role,
    approved: role === "seeker",
    updatedAt: new Date().toISOString(),
  };

  try {
    await docClient.send(new PutCommand({ TableName: SUBSCRIBERS_TABLE, Item: record }));
    res.status(200).json({ message: "Subscribed in DynamoDB", role });
  } catch (err) {
    console.warn("DynamoDB unavailable for POST /subscribe, saving locally:", err.name);
    localSubscribers.set(record.phone, record);
    res.status(200).json({ message: "Subscribed locally (demo fallback)", role });
  }
});

// 4. DELETE /subscribe
app.delete("/subscribe", async (req, res) => {
  const phone = req.body?.phone || req.query?.phone;
  if (!phone) {
    return res.status(400).json({ error: "Phone is required." });
  }

  try {
    await docClient.send(
      new DeleteCommand({ TableName: SUBSCRIBERS_TABLE, Key: { phone: String(phone) } })
    );
    res.status(200).json({ message: "Unsubscribed from DynamoDB" });
  } catch (err) {
    console.warn("DynamoDB unavailable for DELETE /subscribe, deleting locally:", err.name);
    localSubscribers.delete(String(phone));
    res.status(200).json({ message: "Unsubscribed locally" });
  }
});

// 5. POST /requests (prototype: memory log; real SMS ke liye AWS SNS jodna hoga)
app.post("/requests", (req, res) => {
  const { phone, area, need } = req.body || {};
  if (!phone || !area?.trim()) {
    return res.status(400).json({ error: "Phone and area are required." });
  }
  const entry = {
    requestId: String(Date.now()),
    phone: String(phone),
    area: area.trim(),
    need: need || "Shelter tonight",
    createdAt: new Date().toISOString(),
  };
  helpRequests.unshift(entry);
  res.status(201).json({ message: "Help request logged", request: entry });
});

// 6. GET /admin/requests (ADMIN_KEY env var se protected)
app.get("/admin/requests", (req, res) => {
  const key = req.headers["x-admin-key"];
  if (!process.env.ADMIN_KEY || key !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  res.status(200).json(helpRequests);
});

// 7. POST /chat (Saarthi fallback reply)
app.post("/chat", (req, res) => {
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const last = (messages[messages.length - 1]?.content || "").toLowerCase();

  let reply =
    "Try typing a city name like Varanasi, Bhadohi, Delhi, Mumbai, Bengaluru, Hyderabad, Chennai, or Kolkata. In an emergency, call 112.";
  if (/(blanket|warm|cloth|donat)/.test(last)) {
    reply =
      "Use the Relief directory filter and choose 'Clothing Donation', or type your city name to see drop-off centres.";
  } else if (/(shelter|basera|night|stay|bed)/.test(last)) {
    reply =
      "Choose 'Night Shelter' in the Relief directory above, or type your city name. Always call ahead to confirm bed availability.";
  } else if (/(emergency|urgent|cold|danger|help)/.test(last)) {
    reply =
      "If someone is in immediate danger from the cold, call 112 right away. You can also send a Seeker help request under Notifications.";
  }
  res.status(200).json({ reply });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
