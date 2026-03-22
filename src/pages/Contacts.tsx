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
import { normalizePhoneForWhatsApp, isLikelyMobile, WhatsAppIcon } from "@/lib/whatsappTemplates";
import WhatsAppTemplateMenu from "@/components/property/WhatsAppTemplateMenu";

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
                            <>
                              <a
                                href={`https://wa.me/${waNumber}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-green-600 hover:opacity-80 transition-opacity"
                                title="שלח הודעת WhatsApp"
                              >
                                <WhatsAppIcon className="w-4 h-4 text-green-600" />
                              </a>
                              <WhatsAppTemplateMenu phone={contact.phone!} contactName={contact.full_name} />
                            </>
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
