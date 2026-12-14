import {
  signTournamentHistoryDocumentReference,
  verifyTournamentHistoryDocumentReference,
} from "@/lib/jwt";

export function createPrivateTournamentHistoryDocumentPath(
  fileUrl: string,
  userId: number
) {
  return signTournamentHistoryDocumentReference(fileUrl, userId);
}

export function getPrivateTournamentHistoryDocumentFileId(
  documentPath: unknown,
  userId: number
) {
  return verifyTournamentHistoryDocumentReference(documentPath, userId);
}

export async function privateTournamentHistoryDocumentExists(
  documentPath: unknown,
  userId: number
): Promise<boolean> {
  return Boolean(
    await getPrivateTournamentHistoryDocumentFileId(documentPath, userId)
  );
}
