import { useAppSelector } from "../../../store/hooks/useAppSelector.tsx";
import { useState } from "react";
import { MenuLinks } from "./MenuLinks.tsx";

export const MainMenu = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const { user } = useAppSelector(
        ({ authSlice }) => authSlice,
    );

    const linkClassName = "hidden md:flex items-center gap-6 text-sm";

    const burgerLinkClassName = `${isMenuOpen ? "flex" : "hidden"} md:hidden flex-col items-start gap-3 absolute right-0 top-full z-50 min-w-48 p-4 bg-white border border-gray-200 rounded-md shadow-lg text-sm`;

    const handleMenuClose = () => {
        setIsMenuOpen(false);
    }

    return (
        <nav className="relative">
            <button
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 text-gray-700 hover:text-blue-600"
            >
                {isMenuOpen ? (
                    <span className="text-2xl">&#10005;</span>
                ) : (
                    <span className="text-2xl">&#9776;</span>
                )}
            </button>

            <MenuLinks
                user={user}
                onClick={handleMenuClose}
                className={burgerLinkClassName}
            />

            <MenuLinks
                user={user}
                className={linkClassName}
            />
        </nav>
    );
};
