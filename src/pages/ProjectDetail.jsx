import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useLocation, useNavigate } from 'react-router-dom'

export default function ProjectDetail() {
    const location = useLocation()
    const navigate = useNavigate()
    const { image, title = "WEB AND APP REIMAGINING", tags = ["SQUATWOLF", "WEB/APP", "BRAND"] } = location.state || {}

    // Track mouse for X/Y coordinates
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

    useEffect(() => {
        const handleMouseMove = (e) => {
            setMousePos({ x: e.clientX, y: e.clientY })
        }
        window.addEventListener('mousemove', handleMouseMove)
        return () => window.removeEventListener('mousemove', handleMouseMove)
    }, [])

    return (
        <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 w-vw h-vh bg-[#d2d2d2] text-[#242424] overflow-hidden z-50 font-sans"
        >
            {/* Background Grid Lines */}
            <div className="absolute top-[35%] w-full h-[1px] bg-[#242424] pointer-events-none" />
            <div className="absolute left-1/2 w-[1px] h-full bg-[#242424] pointer-events-none" />

            {/* Center Crosshair */}
            <div className="absolute top-[35%] left-1/2 w-[2vw] h-[2px] bg-[#242424] -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10" />
            <div className="absolute top-[35%] left-1/2 w-[2px] h-[2vw] bg-[#242424] -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10" />

            {/* Top Left Quadrant */}
            <div className="absolute top-0 left-0 w-1/2 h-[35%] p-[2vw] flex flex-col justify-between">
                <div>
                    <img src="/assets/665cfc8e33b59bf61fc71f1fc4db458db3ff346b-1800x1120.png" alt="Andynocode Logo" className="h-[1.5vw] object-contain cursor-pointer mix-blend-difference filter invert" onClick={() => navigate('/')} />
                </div>
                <div className="pr-[4vw] pb-[2vw]">
                    <h1 className="text-[3vw] leading-[1] font-[800] uppercase tracking-tighter mb-[2vw]">
                        {title}
                    </h1>
                    <div className="flex gap-[1vw] text-[0.8vw] font-bold uppercase tracking-wider">
                        {tags.map((tag, i) => (
                            <span key={i} className={i === 0 ? "" : "bg-[#dedede] px-[0.5vw] py-[0.1vw]"}>
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Top Right Quadrant */}
            <div className="absolute top-0 right-0 w-1/2 h-[35%] p-[2vw] flex justify-end items-start text-[0.8vw] font-bold tracking-widest gap-[4vw]">
                <div className="flex gap-[1vw]">
                    <span>X :</span>
                    <span className="w-[2vw]">{mousePos.x}</span>
                    <span>Y :</span>
                    <span className="w-[2vw]">{mousePos.y}</span>
                </div>
                <button onClick={() => navigate('/')} className="hover:opacity-50 transition-opacity bg-[#242424] text-white px-[1vw] py-[0.5vw]">
                    [ MENU ]
                </button>
            </div>

            {/* Bottom Left Quadrant */}
            <div className="absolute bottom-0 left-0 w-1/2 h-[65%] p-[6vw] text-[1.1vw] leading-[1.4] font-medium pr-[12vw]">
                <p className="mb-[2vw]">
                    We partnered with Squatwolf to reimagine the core of their digital world, from the website to the app. What began as a redesign grew into a complete rethink of how the brand expresses itself online.
                </p>
                <p>
                    Working closely with their internal team, we shaped a fresh digital language and built destinations that feel true to their ambition and ready for the momentum ahead.
                </p>
            </div>

            {/* Bottom Right Quadrant: Image */}
            <div className="absolute bottom-0 right-0 w-1/2 h-[65%] bg-[#0f0f0f] border-t border-l border-[#242424] overflow-hidden">
                <motion.div
                    initial={{ scale: 1.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 1, delay: 0.2, ease: [0.76, 0, 0.24, 1] }}
                    className="w-full h-full flex items-center justify-center p-[4vw]"
                >
                    {image ? (
                        <img src={image} alt="Project Detail" className="w-full h-full object-contain" />
                    ) : (
                        <div className="w-[10vw] h-[10vw] bg-white opacity-20" style={{ maskImage: "url('/assets/f1baf2843cec4811bf467dca70f0a8ec53df2be9-568x544.png')", maskSize: "contain", maskRepeat: "no-repeat", maskPosition: "center", WebkitMaskImage: "url('/assets/f1baf2843cec4811bf467dca70f0a8ec53df2be9-568x544.png')", WebkitMaskSize: "contain", WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center" }}></div>
                    )}
                </motion.div>
            </div>
        </motion.div>
    )
}
