import { AuthInfo } from "./AuthInfo.tsx";
import { Logo } from "./Logo.tsx";
import { MainMenu } from "./menu/MainMenu.tsx";

export const Header = () => {
    return (
        <header className="border-b bg-blue-50">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                <Logo />

                <MainMenu />

                <AuthInfo />
            </div>
        </header>
    );
};
