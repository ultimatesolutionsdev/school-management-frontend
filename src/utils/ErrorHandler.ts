export function ErrorHandler(error: any) {
  alert(JSON.stringify(error?.response?.data || error));
}
