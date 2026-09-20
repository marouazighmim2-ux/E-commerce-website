interface LogoProps {
    className?: string;
    dark?: boolean; // true when placed on a light background and needs dark text
}

const Logo = ({ className = '', dark = false }: LogoProps) => {
    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center shadow-sm shrink-0">
                <span className="text-white font-black text-sm leading-none">N</span>
            </div>
            <span className={`font-black tracking-tight text-lg whitespace-nowrap ${dark ? 'text-navy-900' : 'text-white'}`}>
                NORY<span className="text-blue-400">FIX</span>
            </span>
        </div>
    );
};

export default Logo;
