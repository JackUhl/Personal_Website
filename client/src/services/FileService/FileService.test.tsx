import axios, { AxiosResponse } from "axios";
import { beforeEach,describe, expect, it, vi } from "vitest";

import { AxiosLongTimeoutInMs } from "../../models/constants/ConfigurationConstants";
import { FileApiRoute } from "../../models/constants/RouteConstants";
import { FileService } from "./FileService";

vi.mock("axios");

const mockedAxios = vi.mocked(axios);

function createResponse<T>(data: T): AxiosResponse<T> {
    return {
        data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as AxiosResponse<T>['config'],
    };
}

describe('FileService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('GetFile', () => {
        it('returns the correct URL for a given key', () => {
            const result = FileService.GetFile('my-image.png');

            expect(result).toBe(`${FileApiRoute}/my-image.png`);
        });

        it('returns different URLs for different keys', () => {
            expect(FileService.GetFile('file-a.png')).toBe(`${FileApiRoute}/file-a.png`);
            expect(FileService.GetFile('file-b.pdf')).toBe(`${FileApiRoute}/file-b.pdf`);
        });
    });

    describe('PostUpload', () => {
        it('calls the correct URL with the correct timeout and content-type header', async () => {
            mockedAxios.post.mockResolvedValueOnce(createResponse('uploaded-key.png'));

            const file = new File(['content'], 'test.png', { type: 'image/png' });
            await FileService.PostFile(file);

            expect(mockedAxios.post).toHaveBeenCalledWith(
                FileApiRoute,
                expect.any(FormData),
                { timeout: AxiosLongTimeoutInMs, headers: { "Content-Type": "multipart/form-data" } }
            );
        });

        it('appends the file to FormData under the "file" key', async () => {
            mockedAxios.post.mockResolvedValueOnce(createResponse('uploaded-key.png'));

            const file = new File(['content'], 'test.png', { type: 'image/png' });
            await FileService.PostFile(file);

            const [, formData] = mockedAxios.post.mock.calls[0];
            expect((formData as FormData).get('file')).toBe(file);
        });

        it('returns the uploaded file key', async () => {
            mockedAxios.post.mockResolvedValueOnce(createResponse('uploaded-key.png'));

            const file = new File(['content'], 'test.png', { type: 'image/png' });
            const response = await FileService.PostFile(file);

            expect(response.data).toBe('uploaded-key.png');
        });

        it('propagates errors from axios', async () => {
            mockedAxios.post.mockRejectedValueOnce(new Error('file failed'));

            const file = new File(['content'], 'test.png', { type: 'image/png' });

            await expect(FileService.PostFile(file)).rejects.toThrow('file failed');
        });
    });

    describe('DeleteFile', () => {
        it('calls delete with the correct URL', async () => {
            mockedAxios.delete.mockResolvedValueOnce(createResponse(undefined));

            await FileService.DeleteFile('uploaded-key.png');

            expect(mockedAxios.delete).toHaveBeenCalledWith(`${FileApiRoute}/uploaded-key.png`);
        });

        it('propagates errors from axios', async () => {
            mockedAxios.delete.mockRejectedValueOnce(new Error('delete failed'));

            await expect(FileService.DeleteFile('uploaded-key.png')).rejects.toThrow('delete failed');
        });
    });
});
