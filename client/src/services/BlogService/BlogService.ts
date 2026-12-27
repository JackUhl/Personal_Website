import axios from "axios";

import { AxiosTimeoutInMs } from "../../models/constants/ConfigurationConstants";
import { BlogApiRoute } from "../../models/constants/RouteConstants";
import { BlogItem, MutateBlogItem } from "../../models/objects/BlogItem";

export class BlogService {
    public static GetAllBlogs() {
        return axios.get<BlogItem[]>(BlogApiRoute, { timeout: AxiosTimeoutInMs })
    }

    public static GetBlog(id: string | undefined) {
        return axios.get<BlogItem>(`${BlogApiRoute}/${id}`, { timeout: AxiosTimeoutInMs });
    }

    public static PostBlog(blogItem: MutateBlogItem) {
        return axios.post<BlogItem>(BlogApiRoute, blogItem, { timeout: AxiosTimeoutInMs });
    }

    public static PutBlog(id: string, blogItem: MutateBlogItem) {
        return axios.put<BlogItem>(`${BlogApiRoute}/${id}`, blogItem, { timeout: AxiosTimeoutInMs });
    }

    public static DeleteBlog(id: string) {
        return axios.delete(`${BlogApiRoute}/${id}`, { timeout: AxiosTimeoutInMs });
    }
}