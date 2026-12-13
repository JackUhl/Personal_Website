import path from "path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { generateMock, mkdirSyncMock, swaggerAutogenMock } = vi.hoisted(() => ({
    generateMock: vi.fn(),
    mkdirSyncMock: vi.fn(),
    swaggerAutogenMock: vi.fn(),
}));

vi.mock("fs", async (importOriginal) => {
    const actual = await importOriginal<typeof import("fs")>();
    return {
        ...actual,
        mkdirSync: mkdirSyncMock,
    };
});

vi.mock("swagger-autogen", () => ({
    default: swaggerAutogenMock,
}));

describe("Swagger generation", () => {
    beforeEach(() => {
        vi.resetModules();
        vi.clearAllMocks();
        swaggerAutogenMock.mockReturnValue(generateMock);
        generateMock.mockResolvedValue({ success: true });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("creates the output directory and generates the OpenAPI document", async () => {
        await import("./swagger");

        const outputDirectory = path.join(__dirname, "..", "..", "dist");
        expect(mkdirSyncMock).toHaveBeenCalledWith(outputDirectory, { recursive: true });
        expect(swaggerAutogenMock).toHaveBeenCalledWith({ openapi: "3.0.0" });
        expect(generateMock).toHaveBeenCalledWith(
            path.join(outputDirectory, "openapi.json"),
            [path.join(__dirname, "..", "server.ts")],
            {
                info: { title: "Personal Website API", version: "1.0.0" },
                components: {
                    "@schemas": {
                        ResumeRequest: expect.any(Object),
                        MutateBlogRequest: expect.any(Object),
                    },
                },
            },
        );
    });

    it("logs an error and exits when generation is unsuccessful", async () => {
        generateMock.mockResolvedValue({ success: false });
        const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
        const processExit = vi.spyOn(process, "exit").mockImplementation(() => undefined as never);

        await import("./swagger");

        await vi.waitFor(() => expect(processExit).toHaveBeenCalledWith(1));
        expect(consoleError).toHaveBeenCalledWith(
            expect.objectContaining({ message: "OpenAPI generation failed" }),
        );
    });
});
