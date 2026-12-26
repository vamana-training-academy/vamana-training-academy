const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
const clean = (v, n=2000) => String(v ?? "").trim().slice(0,n);
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null,{status:204,headers:{
      "Access-Control-Allow-Origin": url.origin, "Access-Control-Allow-Methods":"GET,POST,OPTIONS",
      "Access-Control-Allow-Headers":"Content-Type,Authorization"
    }});
    if (url.pathname === "/api/health" && request.method === "GET") return json({ok:true,service:"Vamana Academy API"});

    if (url.pathname === "/api/gallery" && request.method === "GET") {
      if (!env.DB) return json({error:"Gallery database is not configured."},503);
      const result = await env.DB.prepare("SELECT id,title,description,image_url,sort_order FROM gallery_items ORDER BY sort_order,id").all();
      return json({items:result.results || []});
    }

    if (url.pathname === "/api/enquiries" && request.method === "POST") {
      if (!env.DB) return json({error:"Database is not configured."},503);
      let body; try { body = await request.json(); } catch { return json({error:"Invalid JSON."},400); }
      if (clean(body.website,160)) return json({ok:true});
      const name=clean(body.name,100), phone=clean(body.phone,25), email=clean(body.email,160),
        program=clean(body.program,120), age=clean(body.age,3), message=clean(body.message,2000);
      if (!name || !/^[+()\-\s\d]{7,25}$/.test(phone) || !program) return json({error:"Please provide a name, valid phone number and programme."},400);
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({error:"Please enter a valid email address."},400);
      const fullMessage = [age ? `Age: ${age}` : '', message].filter(Boolean).join('\n');
      await env.DB.prepare("INSERT INTO enquiries (name,phone,email,program,message) VALUES (?,?,?,?,?)").bind(name,phone,email || null,program,fullMessage || null).run();
      return json({ok:true,message:"Your enquiry has been received. The academy will follow up."},201);
    }

    if (url.pathname.startsWith("/api/")) return json({error:"API route not found."},404);
    return json({error:"This Worker only serves API routes."},404);
  }
};

