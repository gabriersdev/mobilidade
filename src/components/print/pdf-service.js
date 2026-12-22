import apiClient from "@/lib/axios-config.js";

function extractFileNameFromDisposition(disposition, fallbackName) {
  if (!disposition) return fallbackName;
  const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^";\n]+)"?/i);
  if (!match?.[1]) return fallbackName;

  try {
    return decodeURIComponent(match[1].trim());
  } catch {
    return match[1].trim();
  }
}

async function extractErrorMessage(error) {
  const responseData = error?.response?.data;

  if (responseData instanceof Blob) {
    try {
      const text = await responseData.text();
      const parsed = JSON.parse(text);
      return parsed?.error || parsed?.message || error.message;
    } catch {
      return error.message;
    }
  }

  return responseData?.error || responseData?.message || error.message;
}

export async function renderPdf(lineId, variant) {
  const fallbackFileName = variant === "departure-times"
    ? `linha-${lineId}-horarios-de-partida.pdf`
    : `linha-${lineId}-pontos-de-parada.pdf`;

  try {
    const response = await apiClient.post(
      "/render-pdf",
      {line_id: lineId, variant},
      {responseType: "blob"}
    );

    const fileName = extractFileNameFromDisposition(
      response.headers?.["content-disposition"],
      fallbackFileName
    );

    return {
      blob: response.data,
      fileName,
    };
  } catch (error) {
    const message = await extractErrorMessage(error);
    console.error("Erro ao renderizar PDF:", message);
    const enrichedError = new Error(message || "Erro ao gerar PDF.");
    enrichedError.status = error?.response?.status;
    throw enrichedError;
  }
}

export function downloadPdf(pdfBlob, fileName) {
  const blobUrl = URL.createObjectURL(pdfBlob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = fileName.endsWith(".pdf") ? fileName : `${fileName}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}
