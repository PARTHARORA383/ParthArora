import { NavigationBack } from "@/components/navigation-back-button";
import { Header } from "@/components/header";

export default function TaskBoardPage() {
    return (
        <div className="px-4 py-10 space-y-14">
            <NavigationBack />
            <Header count={0} heading={"Task Board"} />
        </div>
    )
}
