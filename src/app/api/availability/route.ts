import { checkAvailability } from "@/server/accounts";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const email = url.searchParams.get("email");
  const nickname = url.searchParams.get("nickname");

  if (!email && !nickname) {
    return Response.json(
      { error: "Укажите почту или никнейм для проверки." },
      { status: 400 },
    );
  }

  const result = await checkAvailability({
    email: email ?? undefined,
    nickname: nickname ?? undefined,
  });

  if (result.error) {
    return Response.json(result, { status: 400 });
  }

  return Response.json(result);
}
