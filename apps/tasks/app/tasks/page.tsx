import { redirect } from "next/navigation"

/** The boards list is the home page now; this keeps old /tasks links working. */
export default function TasksRedirect() {
    redirect("/")
}
