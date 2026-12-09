import { AuthInfo } from "./AuthInfo.tsx";
import { Logo } from "./Logo.tsx";
import { MainMenu } from "./menu/MainMenu.tsx";

export const Header = () => {
    return (
        <header className="border-b bg-blue-50">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-6">
                <Logo />

                <MainMenu />

                <AuthInfo />
            </div>
        </header>
    );
};
