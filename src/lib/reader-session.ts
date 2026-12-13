export function getReaderSessionId() {
  let id = sessionStorage.getItem('daily-gemini-reader-session');
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem('daily-gemini-reader-session', id);
  }
  return id;
}
