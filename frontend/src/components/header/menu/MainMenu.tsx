import { useAppSelector } from "../../../store/hooks/useAppSelector.tsx";
import { useEffect, useRef, useState } from "react";
import { MenuLinks } from "./MenuLinks.tsx";

export const MainMenu = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const { user } = useAppSelector(
        ({ authSlice }) => authSlice,
    );

    const menuRef = useRef<HTMLElement | null>(null);

    const linkClassName = "hidden md:flex items-center text-sm";

    const burgerLinkClassName = `${isMenuOpen ? "flex" : "hidden"} md:hidden flex-col items-start gap-3 absolute left-0 top-full z-50 min-w-48 p-4 bg-white border border-gray-200 rounded-md shadow-lg text-sm`;

    const handleMenuClose = () => {
        setIsMenuOpen(false);
    }

    useEffect(() => {
        const handleClickOutside = (event: PointerEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener("pointerdown", handleClickOutside);

        return () => {
            document.removeEventListener("pointerdown", handleClickOutside);
        };
    }, []);

    return (
        <nav ref={menuRef} className="relative flex-1 flex">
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
