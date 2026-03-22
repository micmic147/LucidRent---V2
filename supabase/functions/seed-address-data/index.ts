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

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  try {
    // 1. Fetch cities
    const citiesUrl =
      "https://data.gov.il/api/3/action/datastore_search?resource_id=5c78e9fa-c2e2-4571-b4d8-e476b4a25e09&limit=2000";
    const citiesRes = await fetch(citiesUrl);
    const citiesJson = await citiesRes.json();
    const citiesRecords = citiesJson?.result?.records ?? [];

    const cityRows = citiesRecords
      .filter((r: any) => r["שם_ישוב"] && r["סמל_ישוב"])
      .map((r: any) => ({
        city_code: Number(r["סמל_ישוב"]),
        city_name_he: String(r["שם_ישוב"]).trim(),
      }));

    // Upsert cities in batches
    let citiesInserted = 0;
    for (let i = 0; i < cityRows.length; i += 500) {
      const batch = cityRows.slice(i, i + 500);
      const { error } = await supabase
        .from("official_cities")
        .upsert(batch, { onConflict: "city_code", ignoreDuplicates: false });
      if (error) throw new Error(`Cities upsert error: ${error.message}`);
      citiesInserted += batch.length;
    }

    // 2. Fetch streets (paginated)
    let allStreets: any[] = [];
    let offset = 0;
    const pageSize = 10000;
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

    const streetRows = allStreets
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
