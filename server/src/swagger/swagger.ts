import { mkdirSync } from "fs";
import path from "path";
import swaggerAutogen from "swagger-autogen";

const generate = swaggerAutogen({ openapi: "3.0.0" });

const GenerateSwagger = async () => {
    const outputDirectory = path.join(__dirname, "..", "..", "dist");
    mkdirSync(outputDirectory, { recursive: true });

    const result = await generate(
        path.join(outputDirectory, "openapi.json"),
        [path.join(__dirname, "..", "server.ts")],
        {
            info: { title: "Personal Website API", version: "1.0.0" },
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