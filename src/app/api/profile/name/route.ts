import { NextResponse } from 'next/server';
import { FormatException } from '@/core/neutral/errors/serialization-exceptions/format-exception';
import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { CommonFailureMessages } from '@/core/neutral/errors/failures/failure-messages';
import { createFailureJsonResponse } from '@/core/server/errors/failures/create-failure-json-response';
import { CreateProfileNameUseCase } from '@/features/profile/server/application/use-cases/create-profile-name.use-case';
import { serializeProfile } from '@/features/profile/neutral/serializers/serialize-profile';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';

/**
 * Creates the current authenticated user's first profile name.
 *
 * @param request Incoming HTTP request whose JSON body must contain a string
 * `name` field.
 * @returns HTTP response DTO containing the created profile.
 */
export async function POST(request: Request): Promise<Response> {
  let name: string | null = null;

  try {
    const payload = (await request.json()) as unknown;
    const json = JsonReader.asObject(payload, 'body', 'Create profile payload');
    name = JsonReader.readString(json, 'name', 'Create profile payload');
  } catch (error) {
    if (!(error instanceof FormatException || error instanceof SyntaxError)) {
      throw error;
    }
  }

  if (name === null) {
    return NextResponse.json(
      {
        message: CommonFailureMessages.invalidRequest,
      },
      { status: 400 },
    );
  }

  const result = await serverContainer
    .resolve(CreateProfileNameUseCase)
    .execute(name);

  if (result.isErr()) {
    return createFailureJsonResponse(result.error);
  }

  return NextResponse.json(serializeProfile(result.value), {
    status: 201,
  });
}
