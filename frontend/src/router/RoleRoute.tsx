import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../store/hooks/useAppSelector.tsx";
import { type Role } from "../constants/roles.ts";
import type { FC } from "react";

type RoleRouteProps = {
    roles: Role[];
}

export const RoleRoute: FC<RoleRouteProps> = ({ roles } ) => {
    const {
        user,
        isAuthenticated,
    } = useAppSelector(({ authSlice }) => authSlice);

    if (!isAuthenticated || !user) {
        return  <Navigate to="/login" replace />;
    }

    if (!roles.includes(user.role)) {
        return <Navigate to="/forbidden" replace />;
    }

    return <Outlet />;
};
