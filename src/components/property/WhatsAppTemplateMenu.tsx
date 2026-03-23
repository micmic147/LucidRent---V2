import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon, whatsappTemplates, buildWhatsAppUrl, isLikelyMobile, type WhatsAppTemplateContext } from "@/lib/whatsappTemplates";

interface Props {
  phone: string;
  contactName?: string;
  propertyAddress?: string;
  userName?: string;
}

const WhatsAppTemplateMenu = ({ phone, contactName, propertyAddress, userName }: Props) => {
  if (!phone || !isLikelyMobile(phone)) return null;

  const ctx: WhatsAppTemplateContext = { contactName, propertyAddress, userName };

  const handleEmpty = () => {
    const url = buildWhatsAppUrl(phone);
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleTemplate = (templateId: string) => {
    const template = whatsappTemplates.find(t => t.id === templateId);
    if (!template) return;
    const url = buildWhatsAppUrl(phone, template.buildMessage(ctx));
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="h-7 w-7 text-green-600 hover:text-green-700 hover:bg-green-50">
          <WhatsAppIcon className="w-4 h-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent dir="rtl" className="w-56 p-1.5" align="start">
        <p className="text-xs font-medium text-muted-foreground px-2 py-1">שלח הודעת WhatsApp</p>
        <button
          onClick={handleEmpty}
          className="w-full text-right text-sm px-2 py-1.5 rounded hover:bg-muted transition-colors font-medium"
        >
          💬 הודעה ריקה
        </button>
        <div className="h-px bg-border my-1" />
        {whatsappTemplates.map(t => (
          <button
            key={t.id}
            onClick={() => handleTemplate(t.id)}
            className="w-full text-right text-sm px-2 py-1.5 rounded hover:bg-muted transition-colors"
          >
            {t.label_he}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
};

export default WhatsAppTemplateMenu;
