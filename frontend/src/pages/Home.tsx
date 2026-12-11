
import Hero from "../components/hero/Hero";
import AnnouncementFeed from "../components/announcementFeed/AnnouncementFeed";

import imageBanner from "../assets/banner-alternativo.png";
import mobileImage from "../assets/banner-mobile.jpg";

function Home() {
    return (
        <>
            <Hero
                desktopImage={imageBanner}
                mobileImage={mobileImage}
            />

            <AnnouncementFeed />
        </>
    );
}

export default Home;
