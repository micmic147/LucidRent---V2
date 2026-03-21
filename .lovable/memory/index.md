Hebrew RTL rental decision engine for couples in Israel. Uses Heebo font, blue primary (217 91% 60%), green accent (150 60% 50%).

- ALL UI must be Hebrew RTL
- Font: Heebo (Google Fonts)
- Backend: Lovable Cloud (Supabase)
- Schema: workspaces → workspace_members → properties (+ contacts, visits, questions, red_flags, ratings)
- workspace_members is source of truth for access (not profiles.workspace_id)
- is_workspace_member() security definer function used in all RLS
- Auto-create workspace + profile + workspace_members + workspace_preferences on signup via DB trigger
- Auto-create property_questions from templates on property INSERT
- Auto-create red flag on visit with moisture_found=true
- Mobile-first with bottom navigation (5 items: ראשי, נכסים, אנשי קשר, השוואה, הגדרות)
- Status flow: חדש → ליצירת קשר → ביקור נקבע → בוקר → בבדיקה → במשא ומתן → מועמד מוביל → נחתם / נדחה
