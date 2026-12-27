import axios from "axios";

import { AxiosTimeoutInMs } from "../../models/constants/ConfigurationConstants";
import { ResumeApiRoute } from "../../models/constants/RouteConstants";
import { ResumeItems } from "../../models/objects/ResumeItems";

export class ResumeService {
    public static GetResume() {
        return axios.get<ResumeItems>(ResumeApiRoute, { timeout: AxiosTimeoutInMs });
    }

    public static PutResume(resumeItems: ResumeItems) {
        return axios.put<ResumeItems>(ResumeApiRoute, resumeItems, { timeout: AxiosTimeoutInMs })
    }
}