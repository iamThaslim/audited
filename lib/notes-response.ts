export function noteImageResponse(image: Uint8Array) {
  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, max-age=300, must-revalidate",
      "Vary": "Cookie",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
