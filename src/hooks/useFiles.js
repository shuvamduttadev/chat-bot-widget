import { useState, useCallback } from "react";

export function useFiles() {
  const [selectedFiles, setSelectedFiles] = useState([]); // pending (not yet sent)

  const handleFilesSelected = useCallback((e) => {
    const allowed = new Set(["jpg", "jpeg", "png", "gif", "webp", "pdf", "doc", "docx", "xls", "xlsx", "csv", "txt"]);
    const additions = Array.from(e.target.files || []).flatMap((file) => {
      const ext = (file.name.split(".").pop() || "").toLowerCase();
      if (!allowed.has(ext)) return [];
      const isImage = file.type.startsWith("image/");
      return [{
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        name: file.name,
        size: file.size,
        ext,
        previewUrl: isImage ? URL.createObjectURL(file) : "",
      }];
    });
    if (additions.length) setSelectedFiles((p) => [...p, ...additions]);
    if (e.target) e.target.value = "";
  }, []);

  const removeSelectedFile = useCallback((id) => {
    setSelectedFiles((prev) => {
      const t = prev.find((f) => f.id === id);
      if (t?.previewUrl) URL.revokeObjectURL(t.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const clearSelectedFiles = useCallback(() => {
    setSelectedFiles((prev) => {
      prev.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
      return [];
    });
  }, []);

  return {
    selectedFiles,
    setSelectedFiles,
    handleFilesSelected,
    removeSelectedFile,
    clearSelectedFiles,
  };
}
