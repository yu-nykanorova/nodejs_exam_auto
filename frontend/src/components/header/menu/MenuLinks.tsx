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
            ? "p-1 font-semibold text-blue-600"
            : "p-1 text-gray-700 hover:text-blue-600";

    return (
        <ul className={className}>
                <li>
                    <NavLink
                        to="/"
                        className={activeLink}
                        onClick={onClick}
                    >
                        Home
                    </NavLink>
                </li>

                {user && (
                    <>
                        <li>
                            <NavLink
                                to="/profile"
                                className={activeLink}
                                onClick={onClick}
                            >
                                Profile
                            </NavLink>
                        </li>

                        {user.role === "seller" && (
                            <>
                                <li>
                                    <NavLink
                                        to="/my-adverts"
                                        className={activeLink}
                                        onClick={onClick}
                                    >
                                        My adverts
                                    </NavLink>
                                </li>

                                <li>
                                    <NavLink
                                        to="/adverts/create"
                                        className={activeLink}
                                        onClick={onClick}
                                    >
                                        Create advert
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {(user.role === "admin" ||
                            user.role === "manager") && (
                            <li>
                                <NavLink
                                    to="/manager"
                                    className={activeLink}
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
