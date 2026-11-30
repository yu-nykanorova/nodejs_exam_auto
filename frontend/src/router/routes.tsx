import { createBrowserRouter, Navigate } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout.tsx";
import { HomePage } from "../pages/HomePage.tsx";
import { AdvertDetailsPage } from "../pages/AdvertDetailsPage.tsx";
import { LoginPage } from "../pages/LoginPage.tsx";
import { SignUpPage } from "../pages/SignUpPage.tsx";
import { SignUpFormPage } from "../pages/SignUpFormPage.tsx";
import { ForgotPasswordPage } from "../pages/ForgotPasswordPage.tsx";
import { ResetPasswordPage } from "../pages/ResetPasswordPage.tsx";
import { SetPasswordPage } from "../pages/SetPasswordPage.tsx";
import { ProfilePage } from "../pages/ProfilePage.tsx";
import { MyAdvertsPage } from "../pages/MyAdvertsPage.tsx";
import { CreateAdvertPage } from "../pages/CreateAdvertPage.tsx";
import { EditAdvertPage } from "../pages/EditAdvertPage.tsx";
import { NewBrandRequestPage } from "../pages/NewBrandRequestPage.tsx";
import { AdminLayout } from "../layouts/AdminLayout.tsx";
import { UsersPage } from "../pages/UsersPage.tsx";
import { UserDetailsPage } from "../pages/UserDetailsPage.tsx";
import { BrandRequestsPage } from "../pages/BrandRequestsPage.tsx";
import { ModelRequestsPage } from "../pages/ModelRequestsPage.tsx";
import { CatalogPage } from "../pages/CatalogPage.tsx";
import { CreateManagerPage } from "../pages/CreateManagerPage.tsx";
import { ProtectedRoute } from "./ProtectedRoute.tsx";
import { RoleRoute } from "./RoleRoute.tsx";
import { GuestRoute } from "./GuestRoute.tsx";
import { NotFoundPage } from "../pages/NotFoundPage.tsx";
import { EditProfilePage } from "../pages/EditProfilePage.tsx";
import { NewModelRequestPage } from "../pages/NewModelRequestPage.tsx";
import { roles } from "../constants/roles.ts";
import { ForbiddenPage } from "../pages/ForbiddenPage.tsx";

export const routes = createBrowserRouter([
    {
        path: '/',
        element: <MainLayout />,
        children: [
            // Public
            { index: true, element: <HomePage /> },
            { path: 'advert/:id', element: <AdvertDetailsPage /> },

            // Special links with action token
            { path: 'reset-password', element: <ResetPasswordPage /> },
            { path: 'set-password', element: <SetPasswordPage /> },

            // Only unauthorized
            {
                element: <GuestRoute />,
                children: [
                    { path: 'login', element: <LoginPage /> },
                    { path: 'sign-up', element: <SignUpPage /> },
                    { path: 'sign-up/buyer', element: <SignUpFormPage /> },
                    { path: 'sign-up/seller', element: <SignUpFormPage /> },
                    { path: 'forgot-password', element: <ForgotPasswordPage /> },
                ],
            },

            // Only authenticated
            {
                element: <ProtectedRoute />,
                children: [
                    { path: 'profile', element: <ProfilePage /> },
                    { path: 'profile/edit', element: <EditProfilePage /> },
                ],
            },

            // Only sellers
            {
                element: <RoleRoute roles={[roles.SELLER]} />,
                children: [
                    { path: 'my-adverts', element: <MyAdvertsPage /> },
                    { path: 'adverts/create', element: <CreateAdvertPage /> },
                    { path: 'advert/:id/edit', element: <EditAdvertPage /> },
                    { path: 'request/new-brand', element: <NewBrandRequestPage /> },
                    { path: 'request/new-model', element: <NewModelRequestPage /> },
                ],
            },

            // Manager & Admin
            {
                element: <RoleRoute roles={[roles.MANAGER, roles.ADMIN]} />,
                children: [
                    {
                        path: 'manager',
                        element: <AdminLayout />,
                        children: [
                            { index: true, element: <Navigate to="users" replace /> },
                            { path: 'users', element: <UsersPage /> },
                            { path: 'users/:id', element: <UserDetailsPage /> },
                            { path: 'brand-requests', element: <BrandRequestsPage /> },
                            { path: 'model-requests', element: <ModelRequestsPage /> },
                            { path: 'catalog', element: <CatalogPage /> },
                        ],
                    },
                ],
            },

            // Only admin
            {
                element: <RoleRoute roles={[roles.ADMIN]} />,
                children: [
                    { path: 'manager/create-manager', element: <CreateManagerPage /> },
                ]
            },

            // Forbidden
            {
                path: "/forbidden",
                element: <ForbiddenPage/>,
            },

            // Not found
            {
                path: "*",
                element: <NotFoundPage/>
            },
        ],
    },
]);