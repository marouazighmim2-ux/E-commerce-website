import Hero from '../components/home/Hero';
import DealOfDay from '../components/home/DealOfDay';
import ServicesBanner from '../components/home/ServicesBanner';
import Testimonials from '../components/home/Testimonials';

const Home = () => {
    return (
        <div className="flex flex-col">
            <Hero />
            <DealOfDay />
            <ServicesBanner />
            <Testimonials />
        </div>
    );
};

export default Home;
