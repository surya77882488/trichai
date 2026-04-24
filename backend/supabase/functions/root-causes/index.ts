// Root cause engine — analyse latest scan + profile, persist on the scan row
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY missing");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { scan_id } = await req.json();
    const { data: scan } = await supabase.from("scans").select("*").eq("id", scan_id).eq("user_id", user.id).single();
    if (!scan) return new Response(JSON.stringify({ error: "Scan not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();

    const sys = `You are a trichologist. Given a scalp scan and the user's profile,
identify the 3-4 most likely root causes of hair loss/thinning. Pick from:
DHT/androgenetic, Nutrition deficiency (iron, biotin, protein), Stress/cortisol,
Scalp issues (seborrheic, dryness, inflammation), Hormonal imbalance (PCOS/postpartum/thyroid),
Mechanical breakage, Heat/chemical damage. Score each 0-100 by likelihood.`;

    const ctx = `Scan: density ${scan.hair_density}, scalp ${scan.scalp_health}, follicle ${scan.follicle_activity}.
Profile: ${JSON.stringify({ age: profile?.age, gender: profile?.gender, concerns: profile?.hair_concerns })}.`;

    const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "system", content: sys }, { role: "user", content: ctx }],
        tools: [{
          type: "function",
          function: {
            name: "emit_causes",
            parameters: {
              type: "object",
              properties: {
                causes: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      label: { type: "string" },
                      score: { type: "number" },
                      reason: { type: "string" },
                    },
                    required: ["label", "score", "reason"],
                    additionalProperties: false,
                  },
                },
              },
              required: ["causes"],
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "emit_causes" } },
      }),
    });

    if (!upstream.ok) {
      if (upstream.status === 429) return new Response(JSON.stringify({ error: "Rate limit." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (upstream.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      return new Response(JSON.stringify({ error: "AI error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const json = await upstream.json();
    const args = json.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    const parsed = args ? JSON.parse(args) : { causes: [] };

    await supabase.from("scans").update({ root_causes: parsed.causes }).eq("id", scan.id);

    return new Response(JSON.stringify({ causes: parsed.causes }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("root-causes error", e);
    return new Response(JSON.stringify({ error: e?.message ?? "Unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
