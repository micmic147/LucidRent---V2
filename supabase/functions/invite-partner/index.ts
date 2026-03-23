import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify caller
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user: callerUser }, error: userError } = await callerClient.auth.getUser();
    if (userError || !callerUser) {
      console.error("Auth error:", userError);
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const callerUserId = callerUser.id;

    const { email, workspace_id, nickname } = await req.json();
    console.log("Invite request:", { workspace_id, callerUserId });

    if (!email || !workspace_id) {
      return new Response(
        JSON.stringify({ error: "חסרים פרטים — אימייל ומרחב חיפוש נדרשים" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Input length validation
    if (typeof email !== "string" || email.length > 254) {
      return new Response(
        JSON.stringify({ error: "כתובת האימייל אינה תקינה" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (nickname && (typeof nickname !== "string" || nickname.length > 100)) {
      return new Response(
        JSON.stringify({ error: "כינוי ארוך מדי" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return new Response(
        JSON.stringify({ error: "כתובת האימייל אינה תקינה" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Service role client for admin operations
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Verify caller is owner of the workspace
    const { data: callerMembership } = await adminClient
      .from("workspace_members")
      .select("role")
      .eq("workspace_id", workspace_id)
      .eq("user_id", callerUserId)
      .eq("role", "owner")
      .maybeSingle();

    if (!callerMembership) {
      return new Response(
        JSON.stringify({ error: "רק מנהל המרחב יכול להזמין חברים" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Look up user by email
    const { data: usersData, error: listErr } = await adminClient.auth.admin.listUsers();
    if (listErr) {
      console.error("Error listing users:", listErr);
      return new Response(
        JSON.stringify({ error: "שגיאה בחיפוש המשתמש" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const targetUser = usersData.users.find(
      (u) => u.email?.toLowerCase() === normalizedEmail
    );

    // Check if caller is inviting themselves
    if (targetUser && targetUser.id === callerUserId) {
      return new Response(
        JSON.stringify({ error: "לא ניתן להזמין את עצמכם" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if already a member by email (handles both existing user_id and invited_email)
    if (targetUser) {
      const { data: existingMember } = await adminClient
        .from("workspace_members")
        .select("id, invitation_status")
        .eq("workspace_id", workspace_id)
        .eq("user_id", targetUser.id)
        .maybeSingle();

      if (existingMember) {
        if (existingMember.invitation_status === "accepted") {
          return new Response(
            JSON.stringify({ error: "המשתמש/ת כבר חבר/ה במרחב החיפוש הזה" }),
            { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        } else {
          return new Response(
            JSON.stringify({ error: "כבר קיימת הזמנה ממתינה לכתובת הזו" }),
            { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
    } else {
      // Check by invited_email for users not yet registered
      const { data: existingInvite } = await adminClient
        .from("workspace_members")
        .select("id")
        .eq("workspace_id", workspace_id)
        .eq("invited_email", normalizedEmail)
        .maybeSingle();

      if (existingInvite) {
        return new Response(
          JSON.stringify({ error: "כבר קיימת הזמנה ממתינה לכתובת הזו" }),
          { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    let targetUserId: string;
    let inviteMessage: string;

    if (!targetUser) {
      // User not registered — send invitation email via Supabase Auth
      const { data: inviteData, error: inviteErr } = await adminClient.auth.admin.inviteUserByEmail(normalizedEmail, {
        data: { invited_to_workspace: workspace_id },
        redirectTo: "https://lucid-rent-maps.lovable.app",
      });

      if (inviteErr || !inviteData?.user) {
        console.error("Invite error:", inviteErr);
        return new Response(
          JSON.stringify({ error: "שגיאה בשליחת ההזמנה. נסו שוב." }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      targetUserId = inviteData.user.id;
      inviteMessage = "נשלח אימייל הזמנה לשותף/ה! לאחר שיאשרו, הם יצטרפו אוטומטית למרחב החיפוש שלכם.";
    } else {
      targetUserId = targetUser.id;
      inviteMessage = "השותף/ה הוזמן/ה בהצלחה!";
    }

    // For existing users: accepted immediately. For invited: pending until they confirm.
    const isExistingUser = !!targetUser;
    const status = isExistingUser ? "accepted" : "pending";

    // Add as workspace member with invited_email
    const { error: insertErr } = await adminClient
      .from("workspace_members")
      .insert({
        workspace_id,
        user_id: targetUserId,
        role: "editor",
        invitation_status: status,
        invited_email: normalizedEmail,
        invited_nickname: (nickname || "").trim() || null,
        joined_at: isExistingUser ? new Date().toISOString() : null,
      });

    if (insertErr) {
      console.error("Error inserting member:", insertErr);
      return new Response(
        JSON.stringify({ error: "שגיאה בהוספת החבר/ה למרחב" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Update partner's profile to point to this workspace
    await adminClient
      .from("profiles")
      .update({ workspace_id })
      .eq("user_id", targetUserId);

    console.log("Invite success:", { targetUserId, status, email: normalizedEmail });

    return new Response(
      JSON.stringify({ success: true, message: inviteMessage }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Unexpected error in invite-partner:", err);
    return new Response(
      JSON.stringify({ error: "שגיאה בלתי צפויה" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
