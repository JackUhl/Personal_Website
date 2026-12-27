import axios from "axios";

import { AxiosLongTimeoutInMs } from "../../models/constants/ConfigurationConstants";
import { UploadApiRoute } from "../../models/constants/RouteConstants";

export class UploadService {
    public static GetFile(key: string) {
        return `${UploadApiRoute}/${key}`;
    }

    public static PostFile(file: File) {
        const formData = new FormData();
        formData.append("file", file);

        return axios.post<string>(UploadApiRoute, formData, {
            timeout: AxiosLongTimeoutInMs,
            headers: { "Content-Type": "multipart/form-data" },
        });
    }

    public static DeleteFile(key: string) {
        return axios.delete(`${UploadApiRoute}/${key}`);
    }
}