import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useTheme } from "@/hooks/use-theme";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  CreditCard,
  BarChart4,
  User, 
  Settings, 
  Menu,
  X,
  LogOut,
  ChevronRight
} from "lucide-react";

interface SidebarProps {
  isAdmin?: boolean;
}

export function Sidebar({ isAdmin = false }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { theme, toggleTheme } = useTheme();

  // Define navigation items based on user role
  const navItems = isAdmin 
    ? [
        { label: "Dashboard", icon: <LayoutDashboard className="mr-3 h-5 w-5" />, href: "/admin" },
        { label: "Loans", icon: <CreditCard className="mr-3 h-5 w-5" />, href: "/admin/loans" },
        { label: "Users", icon: <User className="mr-3 h-5 w-5" />, href: "/admin/users" },
        { label: "Analytics", icon: <BarChart4 className="mr-3 h-5 w-5" />, href: "/admin/analytics" },
        { label: "Settings", icon: <Settings className="mr-3 h-5 w-5" />, href: "/admin/settings" },
      ]
    : [
        { label: "Dashboard", icon: <LayoutDashboard className="mr-3 h-5 w-5" />, href: "/" },
        { label: "Loans", icon: <CreditCard className="mr-3 h-5 w-5" />, href: "/loans" },
        { label: "Transactions", icon: <BarChart4 className="mr-3 h-5 w-5" />, href: "/transactions" },
        { label: "Profile", icon: <User className="mr-3 h-5 w-5" />, href: "/profile" },
        { label: "Settings", icon: <Settings className="mr-3 h-5 w-5" />, href: "/settings" },
      ];

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={toggleSidebar}
          className="lg:hidden"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto bg-white dark:bg-dark-800 shadow-lg transition-all duration-300 transform lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="bg-gradient-to-r from-primary to-indigo-500 rounded-lg w-10 h-10 flex items-center justify-center">
              <span className="text-white font-bold text-xl">L</span>
            </div>
            <h1 className="ml-3 text-xl font-bold text-gray-900 dark:text-white">Liquify</h1>
          </div>
          <button onClick={toggleSidebar} className="lg:hidden text-gray-500 dark:text-gray-400">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        {/* Navigation Links */}
        <nav className="mt-4 px-2 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <a
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg group transition-colors ${
                    isActive
                      ? "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {isActive && <ChevronRight className="ml-auto h-4 w-4" />}
                </a>
              </Link>
            );
          })}
        </nav>
        
        {/* User Profile */}
        {user && (
          <div className="absolute bottom-0 w-full border-t border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center">
              <Avatar>
                <AvatarImage src={user.profilePicture} />
                <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
              </Avatar>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900 dark:text-white">{user.fullName}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="mt-4 w-full flex items-center justify-center px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
