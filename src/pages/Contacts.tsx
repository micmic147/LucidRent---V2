import { useState } from "react";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Plus, Users, Phone, Mail, Trash2 } from "lucide-react";
import { toast } from "sonner";

/** Normalize an Israeli phone number to international format for WhatsApp */
function normalizePhoneForWhatsApp(phone: string): string | null {
  const digits = phone.replace(/[\s\-\(\)\.]/g, "");
  // Already international with +972
  if (/^\+972\d{8,9}$/.test(digits)) return digits.replace("+", "");
  // Already 972 prefix without +
  if (/^972\d{8,9}$/.test(digits)) return digits;
  // Local Israeli mobile: 05x...
  if (/^0[5]\d{8}$/.test(digits)) return "972" + digits.slice(1);
  // Other local Israeli numbers (02, 03, 04, 08, 09, 07)
  if (/^0[2-9]\d{7,8}$/.test(digits)) return "972" + digits.slice(1);
  return null;
}

function isLikelyMobile(phone: string): boolean {
  const digits = phone.replace(/[\s\-\(\)\.]/g, "");
  return /^(0?5\d{8}|(\+?972)5\d{8})$/.test(digits);
}

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const Contacts = () => {
  const { workspaceId } = useWorkspaceContext();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [isBroker, setIsBroker] = useState(false);
  const [loading, setLoading] = useState(false);

  const { data: contacts, isLoading } = useQuery({
    queryKey: ["contacts", workspaceId],
    queryFn: async () => {
      const { data } = await supabase
        .from("contacts")
        .select("*")
        .eq("workspace_id", workspaceId!)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
    enabled: !!workspaceId,
  });

  const handleAdd = async () => {
    if (!workspaceId || !name.trim()) return;
    setLoading(true);
    const { error } = await supabase.from("contacts").insert({
      workspace_id: workspaceId,
      full_name: name,
      phone: phone || null,
      email: email || null,
      contact_role: role || null,
      is_broker: isBroker,
    });
    if (error) {
      toast.error("שגיאה בהוספת איש קשר");
    } else {
      toast.success("נוסף!");
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      setOpen(false);
      setName(""); setPhone(""); setEmail(""); setRole(""); setIsBroker(false);
    }
    setLoading(false);
  };

  const handleDelete = async (id: string, contactName: string) => {
    const { error } = await supabase.from("contacts").delete().eq("id", id);
    if (error) {
      toast.error("שגיאה במחיקת איש קשר");
    } else {
      toast.success(`${contactName} נמחק`);
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
    }
  };

  return (
    <div className="space-y-4 animate-slide-up" dir="rtl">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">אנשי קשר</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1"><Plus className="w-4 h-4" />הוסף</Button>
          </DialogTrigger>
          <DialogContent dir="rtl">
            <DialogHeader><DialogTitle>איש קשר חדש</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-2"><Label>שם *</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="שם מלא" /></div>
              <div className="space-y-2"><Label>טלפון</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="050-1234567" dir="ltr" /></div>
              <div className="space-y-2"><Label>אימייל</Label><Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" dir="ltr" /></div>
              <div className="space-y-2"><Label>תפקיד</Label><Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="בעלים / מתווך / שוכר יוצא" /></div>
              <Button onClick={handleAdd} className="w-full" disabled={loading || !name.trim()}>
                {loading ? "שומר..." : "הוסף"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading && <p className="text-center text-muted-foreground py-8">טוען...</p>}

      {!isLoading && contacts?.length === 0 && (
        <Card className="border-dashed border-2">
          <CardContent className="p-8 text-center space-y-3">
            <Users className="w-12 h-12 mx-auto text-muted-foreground/30" />
            <div>
              <p className="text-lg font-semibold text-foreground">אין אנשי קשר עדיין</p>
              <p className="text-sm text-muted-foreground mt-1">הוסיפו מתווכים, בעלי דירות ואנשי קשר רלוונטיים לחיפוש</p>
            </div>
            <Button size="sm" onClick={() => setOpen(true)} className="gap-1">
              <Plus className="w-4 h-4" />הוסף איש קשר
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {contacts?.map((contact) => {
          const waNumber = contact.phone ? normalizePhoneForWhatsApp(contact.phone) : null;
          const showWa = contact.phone && waNumber && isLikelyMobile(contact.phone);

          return (
            <Card key={contact.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-foreground">{contact.full_name}</h3>
                      {contact.is_broker && <Badge variant="outline">מתווך</Badge>}
                    </div>
                    {contact.contact_role && <p className="text-xs text-muted-foreground">{contact.contact_role}</p>}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground pt-1">
                      {contact.phone && (
                        <div className="flex items-center gap-1.5">
                          <a href={`tel:${contact.phone}`} className="flex items-center gap-1 hover:text-foreground transition-colors">
                            <Phone className="w-3.5 h-3.5" />
                            <span dir="ltr">{contact.phone}</span>
                          </a>
                          {showWa && (
                            <a
                              href={`https://wa.me/${waNumber}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[hsl(var(--accent))] hover:opacity-80 transition-opacity"
                              title="שלח הודעת WhatsApp"
                            >
                              <WhatsAppIcon className="w-4 h-4 text-green-600" />
                            </a>
                          )}
                        </div>
                      )}
                      {contact.email && (
                        <a href={`mailto:${contact.email}`} className="flex items-center gap-1 hover:text-foreground transition-colors">
                          <Mail className="w-3.5 h-3.5" />
                          <span dir="ltr">{contact.email}</span>
                        </a>
                      )}
                    </div>
                  </div>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent dir="rtl">
                      <AlertDialogHeader>
                        <AlertDialogTitle>מחיקת איש קשר</AlertDialogTitle>
                        <AlertDialogDescription>
                          האם למחוק את {contact.full_name}? פעולה זו לא ניתנת לביטול.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter className="flex-row-reverse gap-2">
                        <AlertDialogCancel>ביטול</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(contact.id, contact.full_name)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          מחק
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default Contacts;
