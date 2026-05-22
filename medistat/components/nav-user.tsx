import { IconLogout } from "@tabler/icons-react"
import { signOut } from "next-auth/react"

import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"
import {
    SidebarMenu,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"

export function NavUser({
                            user,
                        }: {
    user: {
        name: string
        email: string
        avatar: string
    }
}) {
    const handleLogout = async () => {
        await signOut({ callbackUrl: "/login" })
    }

    return (
        <SidebarMenu>
            <SidebarMenuItem className="flex items-center justify-between gap-2 p-1.5 rounded-lg hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-200">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                    <Avatar className="h-8 w-8 rounded-lg grayscale shrink-0 border border-border/40">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback className="rounded-lg bg-primary/10 text-primary font-bold text-xs">
                            {user.name ? user.name.substring(0, 2).toUpperCase() : "CN"}
                        </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-xs leading-normal min-w-0">
                        <span className="truncate font-semibold text-foreground">{user.name}</span>
                        <span className="truncate text-[10px] text-muted-foreground">
                            {user.email}
                        </span>
                    </div>
                </div>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLogout}
                    className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive shrink-0 cursor-pointer rounded-lg transition-all duration-150"
                    title="Se déconnecter"
                >
                    <IconLogout size={16} />
                </Button>
            </SidebarMenuItem>
        </SidebarMenu>
    )
}

