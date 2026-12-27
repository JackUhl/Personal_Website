import axios from "axios";

import { AxiosTimeoutInMs } from "../../models/constants/ConfigurationConstants";
import { AuthenticationApiRoute } from "../../models/constants/RouteConstants";
import { AuthenticationStatus } from "../../models/objects/AuthenticationStatus";

export class AuthenticationService {
    public static GetAuthenticationStatus() {
        return axios.get<AuthenticationStatus>(AuthenticationApiRoute, {timeout: AxiosTimeoutInMs})
    }
}