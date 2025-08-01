import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  FileText, 
  IdCard, 
  BookOpen, 
  ChevronDown, 
  ChevronRight,
  History,
  Trophy,
  BarChart3,
  Users,
  FolderOpen,
  X
} from "lucide-react";

interface SidebarProps {
  className?: string;
  onClose?: () => void;
  isMobile?: boolean;
}

interface Admin {
  id: number;
  nome: string;
  rank: string;
  creditos: number;
}

interface MenuItem {
  title: string;
  href?: string;
  icon: any;
  badge?: string;
  isExpandable?: boolean;
  isOpen?: boolean;
  onClick?: () => void;
  subitems?: Array<{
    title: string;
    href: string;
    icon: any;
  }>;
}

export default function Sidebar({ className, onClose, isMobile }: SidebarProps) {
  const [location] = useLocation();
  const [cnhDigitaisOpen, setCnhDigitaisOpen] = useState(false);
  const [ferramentasOpen, setFerramentasOpen] = useState(false);
  
  const menuItems = [
    {
      title: "Serviços",
      items: [
        {
          title: "CNH Digitais",
          icon: IdCard,
          isExpandable: true,
          isOpen: cnhDigitaisOpen,
          onClick: () => setCnhDigitaisOpen(!cnhDigitaisOpen),
          subitems: [
            { title: "CNH 2022", href: "/cnh-2022", icon: FileText },
            { title: "CNH 2024", href: "/cnh-2024", icon: FileText },
            { title: "CNH 2025", href: "/cnh-2025", icon: FileText },
          ]
        },
        {
          title: "Ferramentas",
          icon: FolderOpen,
          isExpandable: true,
          isOpen: ferramentasOpen,
          onClick: () => setFerramentasOpen(!ferramentasOpen),
          subitems: [
            { title: "Bot SMS", href: "/bot-sms", icon: FileText },
            { title: "Bot Email", href: "/bot-email", icon: FileText },
          ]
        },
      ]
    },
    {
      title: "Relatórios",
      items: [
        { title: "Histórico de Serviços", href: "/historico-servicos", icon: History },
        { title: "Top Serviços", href: "/top-servicos", icon: BarChart3 },
        { title: "Top Usuários", href: "/top-usuarios", icon: Users },
      ]
    }
  ];

  const isActive = (href: string) => location === href;

  return (
    <div className={`w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 ${className} h-full`}>
      {/* Header mobile com botão fechar */}
      {isMobile && onClose && (
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Menu</h2>
          <Button variant="ghost" size="sm" onClick={onClose} className="p-1">
            <X className="w-5 h-5" />
          </Button>
        </div>
      )}
      
      <div className="p-4 space-y-6">
        {menuItems.map((section, sectionIndex) => (
          <div key={sectionIndex}>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
              {section.title}
            </h3>
            
            <div className="space-y-1">
              {section.items.map((item, itemIndex) => (
                <div key={itemIndex}>
                  {('isExpandable' in item && item.isExpandable) ? (
                    <div>
                      <Button
                        variant="ghost"
                        className="w-full justify-between h-10 px-3"
                        onClick={('onClick' in item) ? item.onClick : undefined}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon className="w-4 h-4" />
                          <span className="text-sm">{item.title}</span>
                        </div>
                        {('isOpen' in item && item.isOpen) ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </Button>
                      
                      {('isOpen' in item && item.isOpen && 'subitems' in item && item.subitems) && (
                        <div className="ml-6 mt-1 space-y-1">
                          {item.subitems.map((subitem: any, subIndex: number) => (
                            <Link key={subIndex} href={subitem.href}>
                              <Button
                                variant={isActive(subitem.href) ? "secondary" : "ghost"}
                                className="w-full justify-start h-9 px-3"
                              >
                                <subitem.icon className="w-4 h-4 mr-3" />
                                <span className="text-sm">{subitem.title}</span>
                              </Button>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link href={('href' in item) ? item.href || "#" : "#"}>
                      <Button
                        variant={('href' in item) ? isActive(item.href || "#") ? "secondary" : "ghost" : "ghost"}
                        className="w-full justify-start h-10 px-3"
                      >
                        <item.icon className="w-4 h-4 mr-3" />
                        <span className="text-sm">{item.title}</span>
                        {('badge' in item && item.badge) && (
                          <Badge variant="secondary" className="ml-auto">
                            {item.badge}
                          </Badge>
                        )}
                      </Button>
                    </Link>
                  )}
                </div>
              ))}
            </div>
            
            {sectionIndex < menuItems.length - 1 && (
              <Separator className="mt-4" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}