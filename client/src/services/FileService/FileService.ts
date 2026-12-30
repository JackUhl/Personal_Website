import axios from "axios";

import { AxiosLongTimeoutInMs } from "../../models/constants/ConfigurationConstants";
import { FileApiRoute } from "../../models/constants/RouteConstants";

export class FileService {
    public static GetFile(key: string) {
        return `${FileApiRoute}/${key}`;
    }

    public static PostFile(file: File) {
        const formData = new FormData();
        formData.append("file", file);

        return axios.post<string>(FileApiRoute, formData, {
            timeout: AxiosLongTimeoutInMs,
            headers: { "Content-Type": "multipart/form-data" },
        });
    }

    public static DeleteFile(key: string) {
        return axios.delete(`${FileApiRoute}/${key}`);
    }
}