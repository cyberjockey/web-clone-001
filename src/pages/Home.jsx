import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import data from '../data.json'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from '@studio-freight/lenis'
import HeroCylinder from '../components/HeroCylinder'
import FooterFigure from '../components/FooterFigure'

gsap.registerPlugin(ScrollTrigger)

export default function Home() {
    const navigate = useNavigate()
    const { homePage } = data
    const heroContentRef = useRef(null)
    const containerRef = useRef(null)
    const [mouseCoordsDisplay, setMouseCoordsDisplay] = useState({ x: 0, y: 0 })
    const [mousePointer, setMousePointer] = useState({ x: 0, y: 0 })
    const [hoveredCapability, setHoveredCapability] = useState(0)
    const [menuOpen, setMenuOpen] = useState(false)
    const [loaderHidden, setLoaderHidden] = useState(false)
    const [loadProgress, setLoadProgress] = useState(0)
    const [cookieAccepted, setCookieAccepted] = useState(false)
    const [navFixed, setNavFixed] = useState(false)

    // Sort capabilities numerically for sequential display [01, 02, 03...]
    const sortedCapabilities = [...homePage.capabilities].sort((a, b) => {
        const numA = parseInt(a.number.replace(/\D/g, ''))
        const numB = parseInt(b.number.replace(/\D/g, ''))
        return numA - numB
    })

    // Menu links matching the original
    const menuLinks = [
        { label: 'Home', url: '/' },
        { label: 'Studio', url: '/studio' },
        { label: 'Projects', url: '/projects' },
        { label: 'Labs', url: '/labs' },
        { label: 'Contact', url: '/contact' },
    ]

    const toggleMenu = useCallback(() => {
        setMenuOpen(prev => !prev)
    }, [])

    useEffect(() => {
        // Simulate loading progress
        let progress = 0
        const loadInterval = setInterval(() => {
            progress += Math.random() * 15 + 5
            if (progress >= 100) {
                progress = 100
                clearInterval(loadInterval)
                setTimeout(() => {
                    setLoaderHidden(true)
                    document.body.classList.add('loaded')
                }, 400)
            }
            setLoadProgress(Math.min(100, Math.round(progress)))
        }, 200)

        // Track mouse coordinates
        const handleMouseMove = (e) => {
            setMouseCoordsDisplay({
                x: Math.round(e.clientX / window.innerWidth * 100),
                y: Math.round(e.clientY / window.innerHeight * 100)
            })
            setMousePointer({ x: e.clientX, y: e.clientY })
        }
        window.addEventListener('mousemove', handleMouseMove)

        // Track scroll for sticky navbar
        const handleScroll = () => {
            if (window.scrollY > window.innerHeight * 0.2) {
                setNavFixed(true)
            } else {
                setNavFixed(false)
            }
        }
        window.addEventListener('scroll', handleScroll)

        // Initialize Lenis for smooth scrolling
        const lenis = new Lenis({
            lerp: 0.08,
            wheelMultiplier: 1,
            smoothWheel: true,
        })

        function raf(time) {
            lenis.raf(time)
            requestAnimationFrame(raf)
        }
        requestAnimationFrame(raf)

        // GSAP ScrollTrigger for Hero (Parallax)
        gsap.to(heroContentRef.current, {
            yPercent: -50,
            opacity: 0,
            ease: "none",
            scrollTrigger: {
                trigger: ".hero__container",
                start: "top top",
                end: "bottom top",
                scrub: true
            }
        })

        // Parallax for DIALECT text
        gsap.to(".home-body__title-top", {
            scrollTrigger: {
                trigger: ".home-body__main",
                start: "top bottom",
                end: "bottom top",
                scrub: 1
            },
            x: "-10vw",
            ease: "none"
        })

        gsap.to(".home-body__title-bottom", {
            scrollTrigger: {
                trigger: ".home-body__main",
                start: "top bottom",
                end: "bottom top",
                scrub: 1
            },
            x: "10vw",
            ease: "none"
        })

        return () => {
            clearInterval(loadInterval)
            window.removeEventListener('mousemove', handleMouseMove)
            lenis.destroy()
            ScrollTrigger.getAll().forEach(t => t.kill())
        }
    }, [])

    return (
        <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            ref={containerRef}
            style={{ cursor: 'none', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}
        >
            {/* ==================== NEW LOADER ==================== */}
            <div className={`loader-new fixed inset-0 z-[10001] bg-[#242424] flex flex-col items-center justify-center transition-opacity duration-700 pointer-events-none ${loaderHidden ? 'opacity-0' : 'opacity-100'}`}>
                {/* Center text container */}
                <div className="flex flex-col items-center">
                    <div className="flex items-center gap-[.5vw] mb-[.5vw]">
                        {/* 3 small circles */}
                        <div className="flex gap-[.2vw]">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="w-[1vw] h-[1vw] rounded-full border border-white opacity-40 animate-pulse" style={{ animationDelay: `${i * 0.15}s` }}></div>
                            ))}
                        </div>
                        <h1 className="text-white text-[1.2vw] font-bold tracking-widest uppercase ml-[.5vw]">The New and the Next</h1>
                    </div>
                    {/* Progress percentage below */}
                    <div className="text-white opacity-50 text-[.6vw] tracking-widest uppercase font-mono mt-[.2vw]">
                        [ LOADING ..... {String(Math.floor(loadProgress)).padStart(2, '0')} ]
                    </div>
                </div>
            </div>

            {/* ==================== CUSTOM CURSOR ==================== */}
            <div className="pointer-events-none fixed top-0 left-0 w-full h-full" style={{ zIndex: 10001, mixBlendMode: 'difference' }}>
                <div
                    style={{
                        position: 'absolute',
                        width: '4px', height: '4px',
                        background: '#d2d2d2',
                        borderRadius: '50%',
                        transform: `translate(${mousePointer.x - 2}px, ${mousePointer.y - 2}px)`
                    }}
                />
                <div style={{ position: 'absolute', left: mousePointer.x, top: 0, width: '1px', height: mousePointer.y, background: '#d2d2d2', opacity: 0.3 }} />
                <div style={{ position: 'absolute', left: mousePointer.x, top: mousePointer.y, width: '1px', bottom: 0, background: '#d2d2d2', opacity: 0.3 }} />
                <div style={{ position: 'absolute', top: mousePointer.y, left: 0, height: '1px', width: mousePointer.x, background: '#d2d2d2', opacity: 0.3 }} />
                <div style={{ position: 'absolute', top: mousePointer.y, left: mousePointer.x, height: '1px', right: 0, background: '#d2d2d2', opacity: 0.3 }} />
            </div>

            {/* ==================== NAVIGATION ==================== */}
            <div className={`navigation__logo ${loaderHidden ? 'loaded' : ''} ${navFixed ? 'navigation__logo--fixed' : ''}`} style={{ mixBlendMode: navFixed ? 'normal' : 'difference', transition: 'top 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)' }}>
                <a href="/" style={{ display: 'block', width: '100%', height: '100%' }}> </a>
            </div>
            <div className={`navigation__menu ${loaderHidden ? 'loaded' : ''} ${navFixed ? 'navigation__menu--fixed' : ''}`} style={{ mixBlendMode: navFixed ? 'normal' : 'difference', color: navFixed ? '#242424' : '#d2d2d2', transition: 'top 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)' }}>
                <div className="navigation__mousecoords">
                    X :&nbsp;&nbsp;{mouseCoordsDisplay.x}&nbsp;&nbsp;&nbsp;Y :&nbsp;&nbsp;{mouseCoordsDisplay.y}
                </div>
                <div className="navigation__menubutton" onClick={toggleMenu} style={{ cursor: 'none' }}>
                    {menuOpen ? 'CLOSE' : 'MENU'}
                </div>
            </div>

            {/* ==================== NAVIGATION OVERLAY ==================== */}
            <div className={`navigation__overlay ${menuOpen ? 'navigation__overlay--open' : ''}`}>
                <nav className="navigation__nav">
                    <ul className="navigation__menu-list">
                        {menuLinks.map((link, i) => (
                            <li key={i} className="navigation__item">
                                <a href={link.url} className="navigation__link" style={{ cursor: 'none' }}>
                                    <h1>{link.label}</h1>
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>

            {/* ==================== HERO ==================== */}
            <section className="hero">
                <div className="hero__title-container" ref={heroContentRef}>
                    <div className="hero__graphic">
                        <div className="hero__graphic_icon icon_1"></div>
                        <div className="hero__graphic_icon icon_2"></div>
                        <div className="hero__graphic_icon icon_3"></div>
                    </div>
                    <h1 className="hero__title text-reveal loaded">
                        {homePage.heroTitle.map((block, i) => (
                            <span key={i} className="line" style={{ display: 'block' }}>
                                {block.children[0].text}
                            </span>
                        ))}
                    </h1>
                    <span className="hero__subtitle element-reveal element-reveal-item loaded" style={{ opacity: 1, visibility: 'visible', clipPath: 'none', transform: 'none' }}>
                        {homePage.heroSubtitle}
                    </span>
                </div>

                <div className="hero__spiral-crosses">
                    <div className="cross-icon cross-top-left"></div>
                    <div className="cross-icon cross-top-right"></div>
                    <div className="cross-icon cross-bottom-left"></div>
                    <div className="cross-icon cross-bottom-right"></div>
                </div>
                <div className="hero__container" style={{ position: 'absolute', inset: 0, zIndex: 10001 }}>
                    <HeroCylinder images={homePage.spiralImages} loaderHidden={loaderHidden} onItemClick={(url) => navigate('/project/dummy', { state: { image: url } })} />
                </div>
            </section>

            {/* SPACER so body scrolls over the fixed hero */}
            <div style={{ width: '100%', height: '100vh', pointerEvents: 'none' }} />

            {/* ==================== BODY ==================== */}
            <div className="body" style={{ zIndex: 2 }}>
                {/* Large Title - parallax left */}
                <h1 className="home-body__title-top" style={{ whiteSpace: 'pre-line' }}>
                    {homePage.sectionOneTitle}
                </h1>

                {/* Main callout + large video block */}
                <div className="home-body__main">
                    <div className="home-body__callout-container">
                        <div className="home-body__callout">
                            <p>{homePage.sectionOneCallout}</p>
                            {homePage.sectionOneCalloutLink && (
                                <a href={homePage.sectionOneCalloutLink.url} className="arrow-link" style={{ cursor: 'none' }}>
                                    <span className="arrow-link__label">
                                        <span className="arrow-link__label-text">{homePage.sectionOneCalloutLink.label}</span>
                                    </span>
                                    <span className="arrow-link__arrow"></span>
                                </a>
                            )}
                        </div>
                    </div>

                    <div className="home-body__image">
                        <video src={homePage.showreelVideo?.previewVimeoURL ? homePage.capabilities[0]?.videoURL?.asset : homePage.capabilities[0]?.videoURL?.asset || ""} autoPlay muted loop playsInline />
                    </div>
                </div>

                {/* & TECHNOLOGY heading */}
                <div className="home-body__text">
                    <h1 className="home-body__title-bottom" style={{ whiteSpace: 'pre-line' }}>
                        {homePage.sectionOneTitleBottom}
                    </h1>
                </div>

                {/* Horizontal grid line across the screen */}
                <div style={{ width: '100vw', height: '1px', backgroundColor: '#d2d2d2', margin: '2vw 0', mixBlendMode: 'difference' }} />

                {/* Section Two text */}
                <div className="home-body__text" style={{ marginTop: '2vw' }}>
                    <p>{homePage.sectionTwoText}</p>
                </div>

                {/* ==================== CAPABILITIES & LOGOS ==================== */}
                <div className="flex w-full pt-[6vw] pb-[6vw] relative text-[#242424]" style={{ zIndex: 3 }}>
                    {/* Left Column (Video Preview) */}
                    <div className="w-[30%] pl-[2.5vw]">
                        {/* Video preview positioned relatively below if hovered */}
                        <div className="w-[20vw] h-[25vw] pointer-events-none relative z-10 opacity-90 mix-blend-multiply">
                            {sortedCapabilities.map((cap, i) => (
                                <video
                                    key={i}
                                    src={cap.videoURL?.asset || ""}
                                    style={{
                                        position: 'absolute',
                                        inset: 0,
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                        transition: 'opacity 0.5s',
                                        opacity: hoveredCapability === i ? 1 : 0
                                    }}
                                    autoPlay muted loop playsInline
                                />
                            ))}
                        </div>
                    </div>

                    {/* Middle Column (Title) */}
                    <div className="w-[15%]">
                        <h4 className="text-[.75vw] font-semibold tracking-[0.016vw] uppercase uppercase">Capabilities</h4>
                    </div>

                    {/* Right Column (List) */}
                    <div className="w-[55%] pr-[2.5vw] flex flex-col justify-start">
                        <div className="w-full border-t border-[#242424]">
                            {sortedCapabilities.map((cap, i) => {
                                const numStr = cap.number.replace(/\D/g, '').padStart(2, '0')
                                return (
                                    <div
                                        key={i}
                                        className="flex justify-between items-center py-[1.2vw] border-b border-[#242424]"
                                        onMouseEnter={() => setHoveredCapability(i)}
                                        style={{ cursor: 'none' }}
                                    >
                                        <div className="text-[.85vw] font-medium">{cap.label}</div>
                                        <div className="text-[.6vw] font-semibold tracking-widest">[ {numStr} ]</div>
                                    </div>
                                )
                            })}
                        </div>

                        {homePage.capabilitiesCallToAction && (
                            <div className="mt-[2vw]">
                                <a href={homePage.capabilitiesCallToAction.url} className="arrow-link" style={{ cursor: 'none', color: '#242424' }}>
                                    <span className="arrow-link__label">
                                        <span className="arrow-link__label-text" style={{ color: '#242424' }}>{homePage.capabilitiesCallToAction.label}</span>
                                    </span>
                                    <span className="arrow-link__arrow" style={{ borderColor: '#242424' }}></span>
                                </a>
                            </div>
                        )}
                    </div>
                </div>

                {/* LOGO MARQUEE — self-contained scrolling strip */}
                <style dangerouslySetInnerHTML={{
                    __html: `
                    @keyframes logoScroll {
                        0%   { transform: translateX(0); }
                        100% { transform: translateX(-50%); }
                    }
                    .logo-marquee-track {
                        display: flex;
                        width: max-content;
                        animation: logoScroll 18s linear infinite;
                    }
                    .logo-marquee-track:hover {
                        animation-play-state: paused;
                    }
                `}} />
                <div style={{ width: '100vw', marginLeft: '-2.5vw', borderTop: '1px solid #242424', borderBottom: '1px solid #242424', overflow: 'hidden', padding: '1vw 0', background: 'rgb(210,210,210)' }}>
                    <div className="logo-marquee-track">
                        {[0, 1].map(set => (
                            <div key={set} style={{ display: 'flex', alignItems: 'center', gap: '5vw', paddingRight: '5vw' }}>
                                <img src="/assets/829fc752017fcea5fdf70532aa205f7b8fdf4241-146x67.png" style={{ height: '2.5vw', objectFit: 'contain', opacity: 0.8 }} alt="The North Face" />
                                <img src="/assets/7093ac52ee2e16c027027f4bd5780946ea0dc683-229x72.png" style={{ height: '2.5vw', objectFit: 'contain', opacity: 0.8 }} alt="Coca-Cola" />
                                <img src="/assets/37f54eb17882aeb5247b6120f10154eb97118cfd-219x64.png" style={{ height: '2.5vw', objectFit: 'contain', opacity: 0.8 }} alt="HOKA" />
                                <img src="/assets/63660a4fbdb2d9eb40af86494268adc87b0edda6-163x92.png" style={{ height: '2.5vw', objectFit: 'contain', opacity: 0.8 }} alt="Heinemann" />
                                <img src="/assets/fd1b76c526e070c07ccfbec583ddbd4d6da02577-382x62.png" style={{ height: '2.5vw', objectFit: 'contain', opacity: 0.8 }} alt="McLaren" />
                                <img src="/assets/cbcd482ecfef8030ce11b73acb947152201190a4-214x73.png" style={{ height: '2.5vw', objectFit: 'contain', opacity: 0.8 }} alt="Google" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* ==================== INTERSECTION SECTION ==================== */}
                <div className="relative w-full border-b border-[#242424] text-[#242424] bg-[#d2d2d2]" style={{ zIndex: 5 }}>
                    <div className="flex w-full">

                        {/* Left Column (15%) */}
                        <div className="w-[15%] flex flex-col justify-between py-[2vw] pl-[2.5vw]">
                            <div className="text-[1.3vw] font-[800] tracking-tight uppercase text-[#242424]">
                                THE STUDIO
                            </div>

                            <div className="flex flex-col gap-[1vw]">
                                <svg viewBox="0 0 24 24" fill="none" stroke="#242424" strokeWidth="1" className="w-[3vw] h-[3vw]">
                                    <circle cx="12" cy="12" r="11" />
                                    <ellipse cx="12" cy="12" rx="4" ry="11" />
                                    <path d="M1 12h22" />
                                    <path d="M4 7h16" />
                                    <path d="M4 17h16" />
                                </svg>
                                <div className="text-[.7vw] font-[800] tracking-widest uppercase flex flex-col gap-[.5vw]">
                                    <span>{homePage.worldLink?.label || "LET'S PLAY"}</span>
                                    <svg width="22" height="10" viewBox="0 0 24 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M0 6H23M23 6L18 1M23 6L18 11" stroke="#242424" strokeWidth="1.2" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Center Column (Video) (65%) */}
                        <div className="w-[65%] relative border-l border-r border-[#242424]">
                            <video src={homePage.capabilities[1]?.videoURL?.asset || "https://cdn.sanity.io/files/z4rfkkmu/production/c329db3ba62ea4b4f526ebf815183424cb89d4fb.mp4"} autoPlay muted loop playsInline className="w-full h-full object-cover" />

                            {/* Corner + marks */}
                            <div className="absolute top-[-.75vw] left-[-.75vw] w-[1.5vw] h-[1.5vw] pointer-events-none z-10">
                                <div className="absolute top-[50%] left-0 right-0 h-[1px] bg-[#242424]"></div>
                                <div className="absolute left-[50%] top-0 bottom-0 w-[1px] bg-[#242424]"></div>
                            </div>
                            <div className="absolute top-[-.75vw] right-[-.75vw] w-[1.5vw] h-[1.5vw] pointer-events-none z-10">
                                <div className="absolute top-[50%] left-0 right-0 h-[1px] bg-[#242424]"></div>
                                <div className="absolute left-[50%] top-0 bottom-0 w-[1px] bg-[#242424]"></div>
                            </div>
                            <div className="absolute bottom-[-.75vw] left-[-.75vw] w-[1.5vw] h-[1.5vw] pointer-events-none z-10">
                                <div className="absolute top-[50%] left-0 right-0 h-[1px] bg-[#242424]"></div>
                                <div className="absolute left-[50%] top-0 bottom-0 w-[1px] bg-[#242424]"></div>
                            </div>
                            <div className="absolute bottom-[-.75vw] right-[-.75vw] w-[1.5vw] h-[1.5vw] pointer-events-none z-10">
                                <div className="absolute top-[50%] left-0 right-0 h-[1px] bg-[#242424]"></div>
                                <div className="absolute left-[50%] top-0 bottom-0 w-[1px] bg-[#242424]"></div>
                            </div>
                        </div>

                        {/* Right Column (Text) (20%) */}
                        <div className="w-[20%] flex flex-col justify-between py-[2vw] pl-[2.5vw] pr-[2.5vw]">
                            <div>
                                <h3 className="text-[2.2vw] leading-[1.0] font-[800] tracking-tight uppercase text-[#242424] w-[95%] mb-[2vw]">
                                    {homePage.intersectionTitle || "ART, TECHNOLOGY,\nEXPERIENCE."}
                                </h3>
                                <div className="text-[.85vw] font-[500] leading-[1.4] text-[#242424] w-[90%]" style={{ whiteSpace: 'pre-line' }}>
                                    {homePage.intersectionText || "Our approach sits where creativity and technical imagination meet. We explore emerging technologies with a practical, artistic eye, shaping them into experiences that feel human and memorable.\n\nOur curiosity is what keeps our work moving forward. It pushes us to stay close to new ideas, new tools and new ways of seeing. It keeps our aesthetics evolving and our technical approach sharp. It's the energy that ensures every project feels considered and ready for the world it's going into."}
                                </div>
                                <div className="mt-[2.5vw] text-[.7vw] font-[800] tracking-widest uppercase flex flex-col gap-[.4vw]">
                                    <span>{homePage.intersectionCallToAction?.label || "THE STUDIO"}</span>
                                    <svg width="22" height="10" viewBox="0 0 24 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M0 6H23M23 6L18 1M23 6L18 11" stroke="#242424" strokeWidth="1.2" />
                                    </svg>
                                </div>
                            </div>
                            <div className="text-[.7vw] font-[800] tracking-widest uppercase leading-[1.4] text-[#242424]">
                                DIALECT HQ<br /><br />
                                {homePage.contactInfo?.time || '16:10'}<br />
                                {homePage.contactInfo?.status || 'OPEN'}<br /><br />
                                <span style={{ whiteSpace: 'pre-line' }}>
                                    {homePage.contactInfo?.address || "73 TIB ST,\nMANCHESTER,\nM4 1LS"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ==================== FOOTER ==================== */}
            <footer className="footer relative w-full overflow-hidden" style={{ background: 'linear-gradient(170deg, rgb(210, 210, 210) 59.18%, rgb(247, 247, 55) 88.49%, rgb(217, 251, 13) 100.21%)', minHeight: '100vh', color: '#242424', padding: '6vw 2.5vw 2vw 2.5vw', zIndex: 4 }}>
                {/* 3D Figure — middle bottom, placed behind text */}
                <div className="absolute pointer-events-none flex justify-center items-end" style={{
                    left: 0,
                    bottom: '-2vh',
                    width: '100%',
                    height: '100%',
                    zIndex: 1,
                }}>
                    <React.Suspense fallback={null}>
                        <FooterFigure />
                    </React.Suspense>
                </div>

                <div className="relative z-10 flex flex-col justify-between h-full min-h-[85vh]">
                    {/* Top Section */}
                    <div>
                        <h2 className="text-[6.5vw] font-bold leading-[0.85] tracking-tighter uppercase m-0 p-0 text-[#242424]" style={{ fontFamily: 'Geist, Helvetica Neue, sans-serif' }}>HELLO@<br />STUDIODIALECT.COM</h2>
                        <h4 className="text-[1vw] font-bold mt-[2.5vw] tracking-wider uppercase text-[#242424]">Let's create the new & next</h4>
                    </div>

                    {/* Bottom Section */}
                    <div className="flex w-full mt-auto justify-between pb-[4vw] px-[2vw] items-center text-[.7vw] font-bold leading-[1.6] tracking-widest relative z-20">
                        {/* Left Side: Vertically Stacked Links */}
                        <div className="flex flex-col gap-[3vw]">
                            {/* Find Us */}
                            <div className="flex">
                                <h5 className="uppercase w-[12vw] text-[#242424] m-0 font-[700]">Find Us</h5>
                                <p className="text-[#242424] m-0 font-[600] uppercase">73 Tib St,<br />Manchester,<br />M4 1LS</p>
                            </div>

                            {/* Internal */}
                            <div className="flex">
                                <h5 className="uppercase w-[12vw] text-[#242424] m-0 font-[700]">Internal</h5>
                                <div className="flex flex-col gap-[.25vw]">
                                    <a href="/" className="hover:opacity-70 transition-opacity text-[#242424] font-[600] uppercase" style={{ cursor: 'none' }}>Home</a>
                                    <a href="/studio" className="hover:opacity-70 transition-opacity text-[#242424] font-[600] uppercase" style={{ cursor: 'none' }}>About Us</a>
                                    <a href="/projects" className="hover:opacity-70 transition-opacity text-[#242424] font-[600] uppercase" style={{ cursor: 'none' }}>Projects</a>
                                    <a href="/labs" className="hover:opacity-70 transition-opacity text-[#242424] font-[600] uppercase" style={{ cursor: 'none' }}>Labs</a>
                                    <a href="/contact" className="hover:opacity-70 transition-opacity text-[#242424] font-[600] uppercase" style={{ cursor: 'none' }}>Contact</a>
                                    <a href="#" className="hover:opacity-70 transition-opacity text-[#242424] font-[600] uppercase" style={{ cursor: 'none' }}>Easter Egg</a>
                                    <a href="#" className="hover:opacity-70 transition-opacity text-[#242424] font-[600] uppercase" style={{ cursor: 'none' }}>Privacy Policy</a>
                                </div>
                            </div>

                            {/* External */}
                            <div className="flex">
                                <h5 className="uppercase w-[12vw] text-[#242424] m-0 font-[700]">External</h5>
                                <div className="flex flex-col gap-[.25vw]">
                                    <a href="https://instagram.com/studiodialect" target="_blank" rel="noreferrer" className="hover:opacity-70 transition-opacity text-[#242424] font-[600] uppercase" style={{ cursor: 'none' }}>Instagram</a>
                                    <a href="https://linkedin.com/company/studiodialect" target="_blank" rel="noreferrer" className="hover:opacity-70 transition-opacity text-[#242424] font-[600] uppercase" style={{ cursor: 'none' }}>LinkedIn</a>
                                </div>
                            </div>
                        </div>

                        {/* Right Side: Attribution */}
                        <div className="text-right text-[.7vw] font-bold uppercase tracking-widest flex flex-col items-end gap-[1vw] ml-[auto]">
                            <p className="leading-[1.6] text-[#242424] m-0 font-[600]">Jon Landon<br />Co-founder & Technical<br />Director</p>
                            <div className="arrow-link mt-2" style={{ cursor: 'none' }}>
                                <span className="arrow-link__label">
                                    <span className="arrow-link__label-text" style={{ color: '#242424' }}></span>
                                </span>
                                <span className="arrow-link__arrow" style={{ borderColor: '#242424' }}></span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Copyright Line */}
                <div className="absolute bottom-0 left-0 w-full bg-[#D2d2d2] border-t border-[#242424] flex justify-between items-center px-[2.5vw] py-[0.8vw] z-30">
                    <div className="flex items-center">
                        {/* Large DIALECT text SVG logo */}
                        <img src="https://cdn.sanity.io/images/z4rfkkmu/production/c329db3ba62ea4b4f526ebf815183424cb89d4fb-524x83.svg?w=1080&fm=webp" alt="Dialect Logo" style={{ height: '1.2vw' }} />
                    </div>
                    <div className="text-[.7vw] font-[600] tracking-widest uppercase">
                        © {new Date().getFullYear()} Studio Dialect – All Rights Reserved
                    </div>
                </div>
            </footer>

            {/* ==================== COOKIE BANNER ==================== */}
            {!cookieAccepted && (
                <div style={{
                    position: 'fixed',
                    bottom: '2.5vw',
                    left: '2.5vw',
                    background: '#242424',
                    color: '#d2d2d2',
                    padding: '1.25vw 1.6667vw',
                    zIndex: 10002,
                    fontFamily: 'Geist Mono',
                    fontSize: '0.625vw',
                    fontWeight: 600,
                    lineHeight: '140%',
                    letterSpacing: '0.0125vw',
                    textTransform: 'uppercase',
                    maxWidth: '20vw',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.8333vw'
                }}>
                    <p style={{ margin: 0 }}>This website uses cookies to ensure you get the best experience.</p>
                    <button
                        onClick={() => setCookieAccepted(true)}
                        style={{
                            background: '#d2d2d2',
                            color: '#242424',
                            border: 'none',
                            padding: '0.4167vw 1.25vw',
                            fontFamily: 'Geist Mono',
                            fontSize: '0.625vw',
                            fontWeight: 600,
                            letterSpacing: '0.0125vw',
                            textTransform: 'uppercase',
                            cursor: 'none',
                            alignSelf: 'flex-start'
                        }}
                    >
                        Accept
                    </button>
                </div>
            )}
        </motion.main>
    )
}
