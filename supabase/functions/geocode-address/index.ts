import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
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

    const { propertyId, address, city } = await req.json();
    if (!propertyId || (!address && !city)) {
      return new Response(JSON.stringify({ error: "Missing propertyId or address" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify caller has access to this property via RLS
    const { data: prop, error: propError } = await callerClient
      .from("properties")
      .select("id, workspace_id")
      .eq("id", propertyId)
      .single();

    if (propError || !prop) {
      return new Response(JSON.stringify({ error: "Property not found or access denied" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiKey = Deno.env.get("GOOGLE_MAPS_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Google Maps API key not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const query = [address, city, "ישראל"].filter(Boolean).join(", ");
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(query)}&language=he&region=il&key=${apiKey}`;

    const geoRes = await fetch(url);
    const geoData = await geoRes.json();

    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    if (geoData.status !== "OK" || !geoData.results?.length) {
      await supabase.from("properties").update({
        geocoding_status: "failed",
        geocoding_error_message: geoData.status === "ZERO_RESULTS" ? "לא נמצאה כתובת" : geoData.status,
        geocoded_at: new Date().toISOString(),
      }).eq("id", propertyId);

      return new Response(JSON.stringify({ success: false, status: geoData.status }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const result = geoData.results[0];
    const locationType = result.geometry.location_type;
    const confidence = locationType === "ROOFTOP" ? "high" : locationType === "RANGE_INTERPOLATED" ? "medium" : "low";

    await supabase.from("properties").update({
      latitude: result.geometry.location.lat,
      longitude: result.geometry.location.lng,
      geocoding_status: "success",
      formatted_address: result.formatted_address,
      place_id: result.place_id,
      geocoded_at: new Date().toISOString(),
      location_confidence: confidence,
      geocoding_error_message: null,
    }).eq("id", propertyId);

    return new Response(JSON.stringify({ success: true, confidence }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Geocoding error:", err);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
