const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  }
});

const programs = new Set([
  "CODE 95",
  "PÁV II",
  "Driver Theory Classes",
  "Corporate Fleet Training",
  "Defensive Driving",
  "General inquiry"
]);

const text = (value) => typeof value === "string" ? value.trim() : "";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (!url.pathname.startsWith("/api/")) {
      return env.ASSETS.fetch(request);
    }

    if (url.pathname !== "/api/enquiries") {
      return json({ error: "API route not found." }, 404);
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed." }, 405);
    }

    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) {
      return json({ error: "Request origin is not allowed." }, 403);
    }

    if (!(request.headers.get("Content-Type") || "").toLowerCase().startsWith("application/json")) {
      return json({ error: "Content-Type must be application/json." }, 415);
    }

    const contentLength = Number(request.headers.get("Content-Length") || 0);
    if (contentLength > 12000) {
      return json({ error: "Enquiry is too large." }, 413);
    }

    let rawBody;
    try {
      rawBody = await request.text();
    } catch {
      return json({ error: "Unable to read enquiry data." }, 400);
    }
    if (new TextEncoder().encode(rawBody).byteLength > 12000) {
      return json({ error: "Enquiry is too large." }, 413);
    }

    let body;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return json({ error: "Invalid JSON." }, 400);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json({ error: "Invalid enquiry data." }, 400);
    }

    if (text(body.website)) {
      return json({ ok: true, spam: true });
    }

    if (!env.DB) {
      return json({ error: "Database is not configured." }, 503);
    }

    const enquiryId = text(body.enquiry_id);
    const submittedAt = text(body.submitted_at);
    const name = text(body.name);
    const age = text(body.age);
    const phone = text(body.phone);
    const email = text(body.email);
    const program = text(body.program);
    const message = text(body.message);
    const channel = text(body.submission_channel);
    const submittedDate = new Date(submittedAt);

    if (enquiryId.length > 40 || !/^VTA-[A-Z0-9]+$/.test(enquiryId)) {
      return json({ error: "Invalid enquiry ID." }, 400);
    }
    if (!submittedAt || Number.isNaN(submittedDate.getTime()) || submittedDate.toISOString() !== submittedAt) {
      return json({ error: "Invalid submission date." }, 400);
    }
    if (!name || name.length > 100 || !/^[+()\-\s\d]{7,20}$/.test(phone) || !programs.has(program)) {
      return json({ error: "Please provide a name, valid phone number and programme." }, 400);
    }
    if (age && (!/^\d{1,3}$/.test(age) || Number(age) < 16 || Number(age) > 100)) {
      return json({ error: "Please enter an age between 16 and 100, or leave it blank." }, 400);
    }
    if (email && (email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
      return json({ error: "Please enter a valid email address or leave it blank." }, 400);
    }
    if (message.length > 2000) {
      return json({ error: "Message must be 2000 characters or fewer." }, 400);
    }
    if (channel !== "whatsapp" && channel !== "email") {
      return json({ error: "Invalid submission channel." }, 400);
    }

    try {
      await env.DB.prepare(`
        INSERT INTO enquiries (
          enquiry_id, submitted_at, name, age, phone, email, program, message, submission_channel
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(enquiry_id) DO UPDATE SET submission_channel = excluded.submission_channel
      `).bind(
        enquiryId,
        submittedAt,
        name,
        age || null,
        phone,
        email || null,
        program,
        message || null,
        channel
      ).run();

      const saved = await env.DB.prepare(`
        SELECT enquiry_id, submitted_at, submission_channel
        FROM enquiries
        WHERE enquiry_id = ?
      `).bind(enquiryId).first();

      if (!saved) {
        console.error("Enquiry write completed without a retrievable record.");
        return json({ error: "Unable to confirm enquiry storage. Please try again." }, 500);
      }

      return json({
        ok: true,
        enquiry_id: saved.enquiry_id,
        submitted_at: saved.submitted_at,
        submission_channel: saved.submission_channel
      }, 201);
    } catch (error) {
      console.error("Enquiry database write failed:", error);
      return json({ error: "Unable to save your enquiry. Please try again." }, 500);
    }
  }
};
