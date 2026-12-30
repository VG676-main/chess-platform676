import { checkAvailability } from "@/server/accounts";
import { clientKey, takeRateLimit } from "@/server/rate-limit";

export async function GET(request: Request) {
  if (!takeRateLimit(`availability:${clientKey(request)}`, 30, 60_000)) {
    return Response.json({ error: "Слишком много проверок. Подождите минуту." }, { status: 429 });
  }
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
