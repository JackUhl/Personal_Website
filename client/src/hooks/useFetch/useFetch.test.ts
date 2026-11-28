import { waitFor } from '@testing-library/react';
import { renderHook } from '@testing-library/react';
import { AxiosError, AxiosResponse } from 'axios';
import { describe, expect,it } from 'vitest';

import { LoadingState } from '../../models/enums/LoadingState';
import { useFetch } from './useFetch';

function createResponse<T>(data: T): AxiosResponse<T> {
    return {
        data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as AxiosResponse<T>['config'],
    };
}

describe('useFetch', () => {
    it('starts loading with no response or status code', () => {
        const serviceCall = new Promise<AxiosResponse<string>>(() => {});

        const { result } = renderHook(() => useFetch(serviceCall));

        expect(result.current.loadingState).toBe(LoadingState.loading);
        expect(result.current.response).toBeUndefined();
        expect(result.current.statusCode).toBeUndefined();
    });

    it('sets the response data, status code, and success state when the call resolves', async () => {
        const data = { message: 'hello' };
        const serviceCall = Promise.resolve({ ...createResponse(data), status: 201 });

        const { result } = renderHook(() => useFetch(serviceCall));

        await waitFor(() => {
            expect(result.current.loadingState).toBe(LoadingState.success);
        });

        expect(result.current.response).toEqual(data);
        expect(result.current.statusCode).toBe(201);
    });

    it('sets the failed state without response or status code for a non-Axios error', async () => {
        const serviceCall = Promise.reject(new Error('network error'));

        const { result } = renderHook(() => useFetch(serviceCall));

        await waitFor(() => {
            expect(result.current.loadingState).toBe(LoadingState.failed);
        });

        expect(result.current.response).toBeUndefined();
        expect(result.current.statusCode).toBeUndefined();
    });

    it('sets the failed state and exposes the HTTP status from a rejected Axios response', async () => {
        const response = { ...createResponse('error'), status: 503 };
        const serviceCall = Promise.reject(new AxiosError('server error', undefined, undefined, undefined, response));

        const { result } = renderHook(() => useFetch(serviceCall));

        await waitFor(() => {
            expect(result.current.loadingState).toBe(LoadingState.failed);
        });

        expect(result.current.statusCode).toBe(503);
    });
});
