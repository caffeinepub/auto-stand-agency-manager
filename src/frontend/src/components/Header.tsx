import { UserProfile } from '../backend';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Car, User, LogOut, Shield, Users, FileText, MapPin } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';

type Page = 'dashboard' | 'user-management' | 'auto-management' | 'collection-tracking' | 'reports';

interface HeaderProps {
  userProfile: UserProfile;
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export default function Header({ userProfile, currentPage, onNavigate }: HeaderProps) {
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const getRoleBadgeVariant = (role: string) => {
    if (role === 'Manager' || role === 'AppDeveloper') return 'default';
    if (role === 'AgencyOwner') return 'secondary';
    return 'outline';
  };

  const isManager = userProfile.role === 'Manager' || userProfile.role === 'AppDeveloper';
  const isAgencyOwner = userProfile.role === 'AgencyOwner';
  const isFieldStaff = userProfile.role === 'FieldStaff';

  return (
    <header className="border-b bg-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center">
              <Car className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Auto Stand Manager</h1>
              <p className="text-xs text-muted-foreground">Collection Tracking System</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-2">
            <Button
              variant={currentPage === 'dashboard' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onNavigate('dashboard')}
            >
              Dashboard
            </Button>

            {(isManager || isAgencyOwner) && (
              <Button
                variant={currentPage === 'user-management' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => onNavigate('user-management')}
              >
                <Users className="h-4 w-4 mr-2" />
                Users
              </Button>
            )}

            {(isManager || isAgencyOwner) && (
              <Button
                variant={currentPage === 'auto-management' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => onNavigate('auto-management')}
              >
                <Car className="h-4 w-4 mr-2" />
                Autos
              </Button>
            )}

            <Button
              variant={currentPage === 'collection-tracking' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onNavigate('collection-tracking')}
            >
              <MapPin className="h-4 w-4 mr-2" />
              Collections
            </Button>

            {(isManager || isAgencyOwner) && (
              <Button
                variant={currentPage === 'reports' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => onNavigate('reports')}
              >
                <FileText className="h-4 w-4 mr-2" />
                Reports
              </Button>
            )}
          </nav>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">{userProfile.name}</span>
                <Badge variant={getRoleBadgeVariant(userProfile.role)} className="ml-1">
                  {userProfile.role === 'Manager' ? 'Manager' : userProfile.role}
                </Badge>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{userProfile.name}</p>
                  <p className="text-xs text-muted-foreground">{userProfile.role}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
