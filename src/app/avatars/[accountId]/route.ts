import { getAvatar } from "@/server/queries";

export async function GET(
  _request: Request,
  context: { params: Promise<{ accountId: string }> },
) {
  const { accountId } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(accountId)) {
    return new Response("Not found", { status: 404 });
  }

  const avatar = await getAvatar(accountId);
  if (!avatar) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(Buffer.from(avatar.bytes), {
    headers: {
      "Content-Type": avatar.mime,
      "Cache-Control": "private, max-age: 60",
    },
  });
}
