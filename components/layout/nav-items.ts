import { ArrowLeftRight, Compass, FolderOpen, LayoutDashboard, Settings, Upload, UserRound, type LucideIcon } from "lucide-react";
import { ChocolateIcon } from "@/components/common/chocolate-icon";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon | typeof ChocolateIcon;
  /** Visible without signing in. */
  public?: boolean;
}

export const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Discover",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/explore", label: "Explore Notes", icon: Compass, public: true },
    ],
  },
  {
    title: "Create",
    items: [
      { href: "/my-uploads", label: "My Uploads", icon: FolderOpen },
      { href: "/upload", label: "Upload Notes", icon: Upload },
    ],
  },
  {
    title: "Support",
    items: [
      { href: "/chocolates", label: "My Chocolates", icon: ChocolateIcon },
      { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
    ],
  },
  {
    title: "Account",
    items: [
      { href: "/profile", label: "Profile", icon: UserRound },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];
