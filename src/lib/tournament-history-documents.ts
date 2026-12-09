export async function privateTournamentHistoryDocumentExists(
  documentPath: unknown,
  _userId: number
): Promise<boolean> {
  // Documents are now stored on Atria Media as URLs
  return typeof documentPath === "string" && documentPath.startsWith("http");
}
