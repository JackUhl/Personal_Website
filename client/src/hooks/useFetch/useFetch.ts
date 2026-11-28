import { AxiosResponse, isAxiosError } from "axios";
import { useEffect, useState } from "react";

import { LoadingState } from "../../models/enums/LoadingState";

export function useFetch<T>(serviceCall: Promise<AxiosResponse<T, unknown>>) {
    const [response, setResponse] = useState<T | undefined>(undefined);
    const [loadingState, setLoadingState] = useState(LoadingState.loading);
    const [statusCode, setStatusCode] = useState<number | undefined>(undefined);

    useEffect(() => {
        serviceCall.then((response) => {
            setStatusCode(response.status);
            setLoadingState(LoadingState.success);
            setResponse(response.data);
        }).catch((error: unknown) => {
            setStatusCode(isAxiosError(error) ? error.response?.status : undefined);
            setLoadingState(LoadingState.failed);
        })
    }, [serviceCall])

    return {response, loadingState, statusCode};
}