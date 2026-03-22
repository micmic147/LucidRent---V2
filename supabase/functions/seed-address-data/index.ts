import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Verify caller is authenticated
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

  const callerClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const token = authHeader.replace("Bearer ", "");
  const { data: claimsData, error: claimsError } = await callerClient.auth.getClaims(token);
  if (claimsError || !claimsData?.claims) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const callerUserId = claimsData.claims.sub;

  // Verify caller is a workspace owner (admin-level operation)
  const adminClient = createClient(
    supabaseUrl,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const { data: ownerMembership } = await adminClient
    .from("workspace_members")
    .select("id")
    .eq("user_id", callerUserId)
    .eq("role", "owner")
    .eq("invitation_status", "accepted")
    .limit(1)
    .maybeSingle();

  if (!ownerMembership) {
    return new Response(JSON.stringify({ error: "Forbidden — only workspace owners can seed data" }), {
      status: 403,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = adminClient;

  try {
    // Fetch streets (paginated) — also extract cities from same data
    let allRecords: any[] = [];
    let offset = 0;
    const pageSize = 10000;
    while (true) {
      const url = `https://data.gov.il/api/3/action/datastore_search?resource_id=a7296d1a-f8c9-4b70-96c2-6ebb4352f8e3&limit=${pageSize}&offset=${offset}`;
      const res = await fetch(url);
      const json = await res.json();
      const records = json?.result?.records ?? [];
      if (records.length === 0) break;
      allRecords = allRecords.concat(records);
      offset += pageSize;
      if (records.length < pageSize) break;
    }

    // Extract unique cities from the same dataset
    const cityMap = new Map<number, string>();
    for (const r of allRecords) {
      const code = Number(r["סמל_ישוב"]);
      const name = String(r["שם_ישוב"] ?? "").trim();
      if (code && name && !cityMap.has(code)) {
        cityMap.set(code, name);
      }
    }

    const cityRows = Array.from(cityMap.entries()).map(([code, name]) => ({
      city_code: code,
      city_name_he: name,
    }));

    // Upsert cities
    let citiesInserted = 0;
    for (let i = 0; i < cityRows.length; i += 500) {
      const batch = cityRows.slice(i, i + 500);
      const { error } = await supabase
        .from("official_cities")
        .upsert(batch, { onConflict: "city_code", ignoreDuplicates: false });
      if (error) throw new Error(`Cities upsert error: ${error.message}`);
      citiesInserted += batch.length;
    }
    while (true) {
      const streetsUrl = `https://data.gov.il/api/3/action/datastore_search?resource_id=a7296d1a-f8c9-4b70-96c2-6ebb4352f8e3&limit=${pageSize}&offset=${offset}`;
      const streetsRes = await fetch(streetsUrl);
      const streetsJson = await streetsRes.json();
      const records = streetsJson?.result?.records ?? [];
      if (records.length === 0) break;
      allStreets = allStreets.concat(records);
      offset += pageSize;
      if (records.length < pageSize) break;
    }

    // Extract street rows
    const streetRows = allRecords
      .filter(
        (r: any) => r["שם_רחוב"] && r["סמל_ישוב"] && r["סמל_רחוב"]
      )
      .map((r: any) => ({
        city_code: Number(r["סמל_ישוב"]),
        street_code: Number(r["סמל_רחוב"]),
        street_name_he: String(r["שם_רחוב"]).trim(),
      }));

    // Deduplicate by city_code+street_code
    const seen = new Set<string>();
    const uniqueStreets = streetRows.filter((s: any) => {
      const key = `${s.city_code}_${s.street_code}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    // Upsert streets in batches
    let streetsInserted = 0;
    for (let i = 0; i < uniqueStreets.length; i += 500) {
      const batch = uniqueStreets.slice(i, i + 500);
      const { error } = await supabase
        .from("official_streets")
        .upsert(batch, {
          onConflict: "city_code,street_code",
          ignoreDuplicates: false,
        });
      if (error)
        throw new Error(`Streets upsert error at batch ${i}: ${error.message}`);
      streetsInserted += batch.length;
    }

    return new Response(
      JSON.stringify({
        success: true,
        cities: citiesInserted,
        streets: streetsInserted,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
