import { useState, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Upload, Trash2, Star, X, Play, Image as ImageIcon } from "lucide-react";

interface Props {
  propertyId: string;
  workspaceId: string;
  visitId?: string;
}

type MediaItem = {
  id: string;
  file_path: string;
  file_name: string;
  mime_type: string;
  is_cover: boolean;
  caption: string | null;
  order_index: number;
};

const PropertyMediaGallery = ({ propertyId, workspaceId, visitId }: Props) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);

  const { data: media, isLoading } = useQuery({
    queryKey: ["workspace", workspaceId, "property-media", propertyId, visitId],
    queryFn: async () => {
      let q = supabase
        .from("property_media")
        .select("*")
        .eq("property_id", propertyId)
        .order("order_index");

      if (visitId) {
        q = q.eq("visit_id", visitId);
      } else {
        q = q.is("visit_id", null);
      }

      const { data } = await q;
      return (data ?? []) as MediaItem[];
    },
    enabled: !!propertyId,
  });

  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});

  // Generate signed URLs when media changes
  const getMediaUrl = (filePath: string) => signedUrls[filePath] || "";

  // Fetch signed URLs for all media items
  const fetchSignedUrls = async (items: MediaItem[]) => {
    if (!items.length) return;
    const paths = items.map(i => i.file_path);
    const { data, error } = await supabase.storage
      .from("property-media")
      .createSignedUrls(paths, 3600);
    if (error || !data) return;
    const urlMap: Record<string, string> = {};
    data.forEach((item) => {
      if (item.signedUrl) {
        urlMap[item.path] = item.signedUrl;
      }
    });
    setSignedUrls(urlMap);
  };

  useEffect(() => {
    if (media?.length) fetchSignedUrls(media);
  }, [media]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length || !user) return;
    setUploading(true);

    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop();
      const path = `${workspaceId}/${propertyId}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from("property-media")
        .upload(path, file);

      if (uploadErr) {
        toast.error(`שגיאה בהעלאת ${file.name}`);
        continue;
      }

      const maxOrder = Math.max(0, ...(media ?? []).map(m => m.order_index));

      await supabase.from("property_media").insert({
        workspace_id: workspaceId,
        property_id: propertyId,
        visit_id: visitId ?? null,
        uploaded_by: user.id,
        file_path: path,
        file_name: file.name,
        mime_type: file.type,
        file_size: file.size,
        is_cover: (media ?? []).length === 0,
        order_index: maxOrder + 1,
      } as any);
    }

    toast.success("הקבצים הועלו בהצלחה!");
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "property-media", propertyId] });
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleDelete = async (item: MediaItem) => {
    await supabase.storage.from("property-media").remove([item.file_path]);
    await supabase.from("property_media").delete().eq("id", item.id);
    toast.success("הקובץ נמחק");
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "property-media", propertyId] });
    setPreviewItem(null);
  };

  const handleSetCover = async (item: MediaItem) => {
    // Unset all covers first
    await supabase
      .from("property_media")
      .update({ is_cover: false } as any)
      .eq("property_id", propertyId)
      .is("visit_id", null);

    await supabase
      .from("property_media")
      .update({ is_cover: true } as any)
      .eq("id", item.id);

    toast.success("תמונת כיסוי עודכנה");
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "property-media", propertyId] });
  };

  const isImage = (mime: string) => mime.startsWith("image/");
  const isVideo = (mime: string) => mime.startsWith("video/");

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">
          {visitId ? "תמונות ביקור" : "תמונות ומדיה"}
        </h3>
        <Button
          size="sm"
          variant="outline"
          className="gap-1"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
        >
          <Upload className="w-4 h-4" />
          {uploading ? "מעלה..." : "העלאה"}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,video/*"
          multiple
          className="hidden"
          onChange={handleUpload}
        />
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">טוען...</p>}

      {!isLoading && (!media || media.length === 0) && (
        <div className="border-2 border-dashed rounded-lg p-8 text-center">
          <ImageIcon className="w-10 h-10 mx-auto text-muted-foreground/30 mb-2" />
          <p className="text-sm text-muted-foreground">אין תמונות עדיין</p>
          <p className="text-xs text-muted-foreground mt-1">לחצו העלאה כדי להוסיף תמונות או סרטונים</p>
        </div>
      )}

      {media && media.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {media.map(item => (
            <div
              key={item.id}
              className="relative group aspect-square rounded-lg overflow-hidden bg-muted cursor-pointer border border-border/50"
              onClick={() => setPreviewItem(item)}
            >
              {isImage(item.mime_type) ? (
                <img
                  src={getMediaUrl(item.file_path)}
                  alt={item.file_name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              ) : isVideo(item.mime_type) ? (
                <div className="w-full h-full flex items-center justify-center bg-muted">
                  <Play className="w-8 h-8 text-muted-foreground" />
                </div>
              ) : null}

              {item.is_cover && (
                <Badge className="absolute top-1 right-1 text-[10px] px-1.5 py-0 bg-primary/90">
                  <Star className="w-3 h-3 ml-0.5" />כיסוי
                </Badge>
              )}

              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
            </div>
          ))}
        </div>
      )}

      {/* Preview Dialog */}
      <Dialog open={!!previewItem} onOpenChange={open => !open && setPreviewItem(null)}>
        <DialogContent className="max-w-2xl p-0" dir="rtl">
          {previewItem && (
            <div className="space-y-3">
              <div className="relative">
                {isImage(previewItem.mime_type) ? (
                  <img
                    src={getMediaUrl(previewItem.file_path)}
                    alt={previewItem.file_name}
                    className="w-full max-h-[70vh] object-contain rounded-t-lg"
                  />
                ) : isVideo(previewItem.mime_type) ? (
                  <video
                    src={getMediaUrl(previewItem.file_path)}
                    controls
                    className="w-full max-h-[70vh] rounded-t-lg"
                  />
                ) : null}
              </div>
              <div className="flex items-center justify-between px-4 pb-4">
                <p className="text-sm text-muted-foreground truncate">{previewItem.file_name}</p>
                <div className="flex gap-2">
                  {!previewItem.is_cover && isImage(previewItem.mime_type) && (
                    <Button size="sm" variant="outline" className="gap-1" onClick={() => handleSetCover(previewItem)}>
                      <Star className="w-3 h-3" />כיסוי
                    </Button>
                  )}
                  <Button size="sm" variant="destructive" className="gap-1" onClick={() => handleDelete(previewItem)}>
                    <Trash2 className="w-3 h-3" />מחק
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PropertyMediaGallery;
