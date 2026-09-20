import { motion } from 'framer-motion';
import Image from '../ui/Image';

const Hero = () => {
    return (
        <section dir="ltr" className="relative overflow-hidden bg-gradient-to-l from-amber-100 via-amber-50 to-white dark:from-navy-900 dark:via-navy-950 dark:to-navy-900 transition-colors">
            <div className="container mx-auto px-4 py-12 lg:py-16 grid lg:grid-cols-2 gap-8 items-center">
                {/* Text content — right side in RTL */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    className="order-1 text-center lg:text-right space-y-4"
                >
                    <h1 className="text-3xl md:text-5xl font-bold text-navy-900 dark:text-white leading-tight">
                        Your destination <br />
                        for all your electronics
                    </h1>
                    <p className="text-navy-600 dark:text-slate-300 text-base md:text-lg max-w-md mx-auto lg:mx-0 lg:mr-0">
                        Phones, laptops, tablets, gaming gear and more
                    </p>
                </motion.div>

                {/* Product visual + discount badge — left side in RTL */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.15 }}
                    className="order-2 relative flex items-center justify-center gap-2"
                >
                    <div className="relative w-full max-w-md">
                        <Image
                            src="https://images.unsplash.com/photo-1547082299-de196ea013d6?q=80&w=1200&auto=format&fit=crop"
                            alt="Monitor and laptop deal"
                            className="w-full h-auto object-contain drop-shadow-2xl"
                            fallbackText="أجهزة إلكترونية"
                        />
                    </div>

                    {/* Discount badge */}
                    <div className="absolute left-2 top-1/2 -translate-y-1/2 w-20 h-20 md:w-24 md:h-24 rounded-full bg-navy-900 dark:bg-primary-600 text-white flex flex-col items-center justify-center text-center shadow-xl shrink-0">
                        <span className="text-xs">خصم حتى</span>
                        <span className="text-xl md:text-2xl font-bold leading-none">%70</span>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default Hero;
