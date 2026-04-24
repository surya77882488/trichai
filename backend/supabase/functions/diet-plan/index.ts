// AI Diet Plan generator — structured output via tool calling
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
    if (!user)
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    const { plan_type } = await req.json();
    const allowed = ["iron-deficiency", "protein-biotin", "dht-blocker", "hormonal-balance"];
    const planType = allowed.includes(plan_type) ? plan_type : "protein-biotin";

    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    const { data: latestScan } = await supabase
      .from("scans").select("*").eq("user_id", user.id)
      .order("created_at", { ascending: false }).limit(1).maybeSingle();

    const ctx = `Profile: ${JSON.stringify({
      age: profile?.age, gender: profile?.gender, concerns: profile?.hair_concerns,
    })}. Latest scan: ${JSON.stringify({
      density: latestScan?.hair_density, scalp: latestScan?.scalp_health, follicle: latestScan?.follicle_activity,
    })}. Plan focus: ${planType}.`;

    const systemPrompt = `You are an Indian clinical nutritionist specialising in trichology.
Generate a single-day, BUDGET-FRIENDLY Indian meal plan tailored to the requested focus.
Use real Indian ingredients (dal, paneer, eggs, sabzi, roti, dosa, idli, etc.). Keep portions practical.
Each field must be ONE concise line (max ~120 chars).`;

    const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: ctx },
        ],
        tools: [{
          type: "function",
          function: {
            name: "emit_diet_plan",
            description: "Return a one-day Indian meal plan",
            parameters: {
              type: "object",
              properties: {
                breakfast: { type: "string" },
                lunch: { type: "string" },
                snack: { type: "string" },
                dinner: { type: "string" },
                notes: { type: "string", description: "1-2 line rationale tying to the user's profile/scan." },
              },
              required: ["breakfast", "lunch", "snack", "dinner", "notes"],
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "emit_diet_plan" } },
      }),
    });

    if (!upstream.ok) {
      if (upstream.status === 429) return new Response(JSON.stringify({ error: "Rate limit." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (upstream.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      const t = await upstream.text(); console.error("diet ai err", upstream.status, t);
      return new Response(JSON.stringify({ error: "AI error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const json = await upstream.json();
    const args = json.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    if (!args) throw new Error("No tool call returned");
    const parsed = JSON.parse(args);

    const { data: inserted, error: insErr } = await supabase
      .from("diet_plans")
      .insert({
        user_id: user.id,
        plan_type: planType,
        breakfast: parsed.breakfast,
        lunch: parsed.lunch,
        snack: parsed.snack,
        dinner: parsed.dinner,
        notes: parsed.notes,
      })
      .select()
      .single();
    if (insErr) throw insErr;

    return new Response(JSON.stringify({ plan: inserted }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("diet-plan error", e);
    return new Response(JSON.stringify({ error: e?.message ?? "Unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
