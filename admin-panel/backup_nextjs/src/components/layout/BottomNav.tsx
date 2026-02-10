'use client';

import { Home, MessageSquare, Brain, BarChart, User } from 'lucide-react';
import { usePathname } from 'next/navigation';

const BottomNav = () => {
    const pathname = usePathname();

    const navItems = [
        { name: 'Inicio', icon: Home, href: '/' },
        { name: 'Chat', icon: MessageSquare, href: '/chat' },
        { name: 'Bienestar', icon: Brain, href: '/wellness' },
        { name: 'Estadísticas', icon: BarChart, href: '/analytics' },
        { name: 'Perfil', icon: User, href: '/profile' },
    ];

    const isActive = (href: string) => {
        return pathname === href;
    };

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-cyan-500/20 md:hidden">
            <div className="flex justify-around items-center h-16">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);

                    return (
                        <a
                            key={item.name}
                            href={item.href}
                            className={`flex flex-col items-center justify-center flex-1 h-full ${active
                                    ? 'text-cyan-300'
                                    : 'text-gray-400 hover:text-gray-300'
                                } transition`}
                        >
                            <div className={`p-2 rounded-lg ${active ? 'bg-cyan-900/30' : ''
                                }`}>
                                <Icon className="h-5 w-5" />
                            </div>
                            <span className="text-xs mt-1">{item.name}</span>
                        </a>
                    );
                })}
            </div>
        </nav>
    );
};

export default BottomNav;