import { NavLink } from "react-router-dom";
import type { IUser } from "../../../interfaces/IUser.ts";
import type { FC } from "react";

type MenuLinksProps = {
    user: IUser | null;
    onClick?: () => void;
    className?: string;
}

export const MenuLinks: FC<MenuLinksProps> = ({ user, onClick, className }) => {
    const activeLink = ({ isActive }: { isActive: boolean }) =>
        isActive
            ? "font-semibold text-blue-600"
            : "text-gray-700 hover:text-blue-600";

    return (
        <ul className={className}>
                <li className="w-full">
                    <NavLink
                        to="/"
                        className={`p-1 w-full block ${activeLink}`}
                        onClick={onClick}
                    >
                        Home
                    </NavLink>
                </li>

                {user && (
                    <>
                        <li className="w-full">
                            <NavLink
                                to="/profile"
                                className={`p-1 w-full block ${activeLink}`}
                                onClick={onClick}
                            >
                                Profile
                            </NavLink>
                        </li>

                        {user.role === "seller" && (
                            <>
                                <li className="w-full">
                                    <NavLink
                                        to="/my-adverts"
                                        className={`p-1 w-full block ${activeLink}`}
                                        onClick={onClick}
                                    >
                                        My adverts
                                    </NavLink>
                                </li>

                                <li className="w-full">
                                    <NavLink
                                        to="/adverts/create"
                                        className={`p-1 w-full block ${activeLink}`}
                                        onClick={onClick}
                                    >
                                        Create advert
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {(user.role === "admin" ||
                            user.role === "manager") && (
                            <li className="w-full">
                                <NavLink
                                    to="/manager"
                                    className={`p-1 w-full block ${activeLink}`}
                                    onClick={onClick}
                                >
                                    Management
                                </NavLink>
                            </li>
                        )}
                    </>
                )}
            </ul>
    );
};
