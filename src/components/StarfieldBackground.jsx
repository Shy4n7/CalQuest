import { useEffect, useRef } from 'react'
import './StarfieldBackground.css'

const StarfieldBackground = () => {
    const canvasRef = useRef(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext('2d', { alpha: false }) // Disable alpha for better performance
        let animationFrameId
        let stars = []
        let backgroundGradient = null

        // Set canvas size
        const resizeCanvas = () => {
            canvas.width = window.innerWidth
            canvas.height = window.innerHeight

            // Cache the background gradient (only recreate on resize)
            backgroundGradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
            backgroundGradient.addColorStop(0, '#0a0e27') // Deep blue-black
            backgroundGradient.addColorStop(0.5, '#1a1535') // Purple-blue
            backgroundGradient.addColorStop(1, '#0f0a1e') // Deep purple-black
        }
        resizeCanvas()
        window.addEventListener('resize', resizeCanvas)

        // Create stars with varying properties for organic feel
        const createStars = () => {
            stars = []
            // Reduced star count for better performance
            const starCount = Math.floor((canvas.width * canvas.height) / 4000)

            for (let i = 0; i < starCount; i++) {
                stars.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    size: Math.random() * 2 + 0.5,
                    opacity: Math.random() * 0.5 + 0.3,
                    twinkleSpeed: Math.random() * 0.02 + 0.005,
                    twinklePhase: Math.random() * Math.PI * 2,
                    driftX: (Math.random() - 0.5) * 0.1,
                    driftY: (Math.random() - 0.5) * 0.1,
                })
            }
        }
        createStars()

        // Animation loop
        const animate = () => {
            // Use cached gradient
            ctx.fillStyle = backgroundGradient
            ctx.fillRect(0, 0, canvas.width, canvas.height)

            // Draw and update stars
            stars.forEach(star => {
                // Update twinkle
                star.twinklePhase += star.twinkleSpeed
                const twinkle = Math.sin(star.twinklePhase) * 0.3 + 0.7

                // Update position (gentle drift)
                star.x += star.driftX
                star.y += star.driftY

                // Wrap around edges
                if (star.x < 0) star.x = canvas.width
                if (star.x > canvas.width) star.x = 0
                if (star.y < 0) star.y = canvas.height
                if (star.y > canvas.height) star.y = 0

                const finalOpacity = star.opacity * twinkle

                // Simplified glow (single layer instead of gradient)
                ctx.beginPath()
                ctx.fillStyle = `rgba(200, 220, 255, ${finalOpacity * 0.15})`
                ctx.arc(star.x, star.y, star.size * 2.5, 0, Math.PI * 2)
                ctx.fill()

                // Core star
                ctx.beginPath()
                ctx.fillStyle = `rgba(255, 255, 255, ${finalOpacity})`
                ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
                ctx.fill()
            })

            animationFrameId = requestAnimationFrame(animate)
        }

        animate()

        // Cleanup
        return () => {
            window.removeEventListener('resize', resizeCanvas)
            cancelAnimationFrame(animationFrameId)
        }
    }, [])

    return (
        <canvas
            ref={canvasRef}
            className="starfield-canvas"
            aria-hidden="true"
        />
    )
}

export default StarfieldBackground
