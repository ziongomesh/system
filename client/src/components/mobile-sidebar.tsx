import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { 
  Menu, 
  IdCard, 
  FolderOpen, 
  FileText, 
  History, 
  BarChart3, 
  Trophy,
  ChevronDown,
  ChevronRight,
  BookOpen
} from "lucide-react";
import Logo from "@/components/logo";

interface MobileSidebarProps {
  className?: string;
}

export default function MobileSidebar({ className }: MobileSidebarProps) {
  const [location] = useLocation();
  const [cnhDigitaisOpen, setCnhDigitaisOpen] = useState(false);
  const [ferramentasOpen, setFerramentasOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  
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
        { title: "CNH Criadas", href: "/cnh-criadas", icon: FileText },
      ]
    },
    {
      title: "Relatórios",
      items: [
        { title: "Histórico de Serviços", href: "/historico-servicos", icon: History },
        { title: "Top Serviços", href: "/top-servicos", icon: BarChart3 },
        { title: "Ranking CNH", href: "/ranking-cnh", icon: Trophy },
      ]
    }
  ];

  const isActive = (href: string) => location === href;

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  return (
    <div className={`lg:hidden ${className}`}>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="sm" className="p-2">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <div className="p-4 border-b">
            <Logo />
          </div>
          
          <div className="p-4 space-y-6 h-full overflow-y-auto">
            {menuItems.map((section, sectionIndex) => (
              <div key={sectionIndex}>
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  {section.title}
                </h3>
                
                <div className="space-y-1">
                  {section.items.map((item, itemIndex) => (
                    <div key={itemIndex}>
                      {item.isExpandable ? (
                        <div>
                          <Button
                            variant="ghost"
                            className="w-full justify-between h-10 px-3"
                            onClick={item.onClick}
                          >
                            <div className="flex items-center gap-3">
                              <item.icon className="w-4 h-4" />
                              <span className="text-sm">{item.title}</span>
                            </div>
                            {item.isOpen ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </Button>
                          
                          {item.isOpen && item.subitems && (
                            <div className="ml-6 mt-1 space-y-1">
                              {item.subitems.map((subitem, subIndex) => (
                                <Link key={subIndex} href={subitem.href} onClick={handleLinkClick}>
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
                        <Link href={item.href || "#"} onClick={handleLinkClick}>
                          <Button
                            variant={isActive(item.href || "#") ? "secondary" : "ghost"}
                            className="w-full justify-start h-10 px-3"
                          >
                            <item.icon className="w-4 h-4 mr-3" />
                            <span className="text-sm">{item.title}</span>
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
        </SheetContent>
      </Sheet>
    </div>
  );
}