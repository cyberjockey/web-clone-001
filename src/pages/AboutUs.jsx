import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

export default function AboutUs() {
    const navigate = useNavigate()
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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 w-vw h-vh bg-[#242424] text-[#d2d2d2] overflow-hidden z-50 font-sans flex flex-col items-center justify-center"
        >
            {/* Top Bar */}
            <div className="absolute top-0 left-0 w-full p-[2vw] flex justify-between items-start z-10">
                <img src="/assets/665cfc8e33b59bf61fc71f1fc4db458db3ff346b-1800x1120.png" alt="Andynocode Logo" className="h-[1.5vw] object-contain cursor-pointer" onClick={() => navigate('/')} />

                <div className="flex items-center text-[0.8vw] font-bold tracking-widest gap-[4vw]">
                    <div className="flex gap-[1vw]">
                        <span>X :</span>
                        <span className="w-[2vw]">{mousePos.x}</span>
                        <span>Y :</span>
                        <span className="w-[2vw]">{mousePos.y}</span>
                    </div>
                    <button onClick={() => navigate('/')} className="hover:opacity-50 transition-opacity bg-[#d2d2d2] text-[#242424] px-[1vw] py-[0.5vw]">
                        [ CLOSE ]
                    </button>
                </div>
            </div>

            {/* Content */}
            <motion.h1
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 1, ease: [0.76, 0, 0.24, 1] }}
                className="text-[8vw] font-[800] uppercase tracking-tighter"
            >
                ABOUT US
            </motion.h1>
            <motion.p
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 1, ease: [0.76, 0, 0.24, 1] }}
                className="text-[1.5vw] max-w-[40vw] text-center mt-[2vw]"
            >
                We are a digital production studio specializing in experiences that connect culture, technology, and contemporary aesthetics.
            </motion.p>
        </motion.div>
    )
}
