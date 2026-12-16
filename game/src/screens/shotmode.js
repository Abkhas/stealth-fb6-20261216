// ?shot=<name> in the page's address stages a screenshot scene; any other address plays normally.

export function shotName(search = window.location.search) {
  const params = new URLSearchParams(search);
  return params.get('shot');
}
