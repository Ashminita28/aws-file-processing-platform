export const toOutputFileName = (originalFileName: string, outputKey: string): string => {
  const baseName = originalFileName.replace(/\.[^.]+$/, "");
  const outputExtension = outputKey.slice(outputKey.lastIndexOf("."));
  return `${baseName}${outputExtension}`;
};

export const toAttachmentDisposition = (fileName: string): string =>
  `attachment; filename="${fileName.replace(/["\\\r\n]/g, "_")}"`;
