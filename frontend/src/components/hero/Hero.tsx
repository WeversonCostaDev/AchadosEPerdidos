import "./Hero.css";

interface IHeroProps{
    desktopImage: string;
    altDesktop?: string;
    mobileImage: string;
}

function Hero({desktopImage, altDesktop, mobileImage}: IHeroProps){
    return(
        <section className="hero">
            <picture>
                <source 
                    media="(max-width: 768px)"
                    srcSet={mobileImage}
                    
                />

                <img className="hero-image" src={desktopImage} alt={altDesktop} />

            </picture>
        </section>
    );
}

export default Hero;