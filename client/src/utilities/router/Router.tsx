import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";

import { BlogArticleRoute, BlogRoute, FallbackRoute, HomeRoute, ResumeRoute } from "../../models/constants/RouteConstants.ts";
import Layout from "../../pages/Layout/Layout.tsx";

const HomeLazy = lazy(() => import("../../pages/Home/Home.tsx"))
const ResumeLazy = lazy(() => import("../../pages/Resume/Resume.tsx"));
const BlogLazy = lazy(() => import("../../pages/Blog/Blog.tsx"));
const BlogArticleLazy = lazy(() => import("../../pages/BlogArticle/BlogArticle.tsx"));
const FailedLazy = lazy(() => import("../../pages/Failed/Failed.tsx"))

export const Router = createBrowserRouter([
    {
        path: HomeRoute,
        Component: Layout,
        children: [
            {
                index: true,
                element: (
                    <Suspense>
                        <HomeLazy/>
                    </Suspense>
                )
            },
            {
                path: ResumeRoute,
                element: (
                    <Suspense>
                        <ResumeLazy/>
                    </Suspense>
                )
            },
            {
                path: BlogRoute,
                element: (
                    <Suspense>
                        <BlogLazy/>
                    </Suspense>
                )
            },
            {
                path: BlogArticleRoute,
                element: (
                    <Suspense>
                        <BlogArticleLazy/>
                    </Suspense>
                )
            },
            {
                path: FallbackRoute,
                element: (
                    <Suspense>
                        <FailedLazy errorText={"The page you're looking for does not exist or was moved."} statusCode={404}/>
                    </Suspense>
                )
            }
        ]
    },
]);