

# Plan: Upgrade Workspace Members & Invitations Management

## Current State
- Invite form has email only, no nickname field
- No member removal for active members
- No confirmation dialog for destructive actions
- Edge function doesn't store nickname
- `workspace_members` table has no `nickname` column

## Changes

### A. Database Migration
Add `invited_nickname` column to `workspace_members`:
```sql
ALTER TABLE workspace_members ADD COLUMN invited_nickname text;
```

### B. Edge Function `invite-partner/index.ts`
- Accept optional `nickname` from request body
- Store it as `invited_nickname` on insert
- Also fix `redirectTo` URL (currently points to `historai.site`, should point to `lucid-rent-maps.lovable.app`)

### C. Settings.tsx — Full Members Section Upgrade

**Invite form:**
- Add nickname input field (`כינוי למוזמן/ת`) alongside email
- Pass nickname to edge function

**Active members section:**
- Add remove button (trash icon) for non-owner members, visible only to workspace owner
- Show confirmation dialog (AlertDialog) before removal: "האם להסיר את [name] מהחיפוש?"
- On confirm, delete from `workspace_members` and update removed user's profile

**Pending invites section:**
- Show `invited_nickname` prominently if set, with email below in muted text
- Keep existing cancel button

**Member removal handler:**
- Delete row from `workspace_members`
- Invalidate queries

| File | Change |
|------|--------|
| Migration | Add `invited_nickname` column |
| `invite-partner/index.ts` | Accept + store nickname, fix redirectTo |
| `Settings.tsx` | Nickname input, remove member with confirmation, improved display |

