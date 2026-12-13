import { mkdirSync } from "fs";
import joiToSwagger from "joi-to-swagger";
import path from "path";
import swaggerAutogen from "swagger-autogen";

import { MutateBlogRequestValidator } from "../controllers/BlogController/BlogValidators";
import { ResumeRequestValidator } from "../controllers/ResumeController/ResumeValidators";

const generate = swaggerAutogen({ openapi: "3.0.0" });

const GenerateSwagger = async () => {
    const outputDirectory = path.join(__dirname, "..", "..", "dist");
    mkdirSync(outputDirectory, { recursive: true });

    const { swagger: resumeRequestSchema } = joiToSwagger(ResumeRequestValidator);
    const { swagger: blogRequestSchema } = joiToSwagger(MutateBlogRequestValidator);
    const result = await generate(
        path.join(outputDirectory, "openapi.json"),
        [path.join(__dirname, "..", "server.ts")],
        {
            info: { title: "Personal Website API", version: "1.0.0" },
            components: {
                "@schemas": {
                    ResumeRequest: resumeRequestSchema,
                    MutateBlogRequest: blogRequestSchema,
                },
            },
        }
    );

    if (!result || !result.success) {
        throw new Error("OpenAPI generation failed");
    }
}

void GenerateSwagger().catch((error) => {
    console.error(error);
    process.exit(1);
});