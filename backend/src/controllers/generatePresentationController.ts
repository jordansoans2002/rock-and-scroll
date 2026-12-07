import { FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import { CreatePresentationRequestSchema } from "../dto/generatePresentationRequestDto";
import { GeneratePresentationUseCase } from "../usecases/generatePresentationUseCase";
import { RealPresentationGenerator } from "../services/presentationGenerator/RealPresentationGenerator";
import { ApiError, CreatePresentationRequest } from "@rock-and-scroll/shared/types/api";
import { UserInputError } from "@rock-and-scroll/shared/errors";

const MAX_ISSUES_SHOWN = 3;

export async function generatePresentationController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const payload: CreatePresentationRequest = CreatePresentationRequestSchema.parse(request.body)

    const presentationGenerator = new RealPresentationGenerator();
    const lyricsPresentationUseCase = new GeneratePresentationUseCase(presentationGenerator);
    const buffer = await lyricsPresentationUseCase.execute(payload)

    reply
      .header("Content-Type", "application/vnd.openxmlformats-officedocument.presentationml.presentation")
      .header("Content-Disposition", "attachment; filename=lyrics.pptx")
      .send(buffer);
  } catch (err: unknown) {
    if (err instanceof ZodError) {
      return sendError(reply, 400, `Invalid request: ${formatZodError(err)}`);
    }
    if (err instanceof UserInputError) {
      return sendError(reply, 400, err.message);
    }

    request.log.error(err, "Failed to generate presentation");
    return sendError(reply, 500, "Something went wrong while creating the presentation. Please try again.");
  }
}

function sendError(reply: FastifyReply, status: number, message: string) {
  const body: ApiError = { success: false, message };
  return reply.status(status).send(body);
}

// "songs.0.settings.padding.left" -> "song 1 › settings.padding.left"
function formatZodError(err: ZodError): string {
  const issues = err.issues.slice(0, MAX_ISSUES_SHOWN).map((issue) => {
    const path = issue.path.map(String);
    let where = path.join(".");
    if (path[0] === "songs" && path.length > 1 && /^\d+$/.test(path[1])) {
      const rest = path.slice(2).join(".");
      where = `song ${Number(path[1]) + 1}${rest ? ` › ${rest}` : ""}`;
    }
    return where ? `${where}: ${issue.message}` : issue.message;
  });
  const more = err.issues.length - issues.length;
  return issues.join("; ") + (more > 0 ? ` (and ${more} more)` : "");
}
