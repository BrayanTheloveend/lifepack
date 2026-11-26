import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const config = defineConfig({
    globalCss: {
        ":root": {
            "--font-jakarta": "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
            "--font-outfit": "'Outfit', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
            "--gold-gradient": "linear-gradient(135deg, #FFF0B3 0%, #F5C542 25%, #E5A310 65%, #B87A04 100%)",
            "--gold-shimmer": "linear-gradient(135deg, #FFF6DE 0%, #FDE69E 30%, #F7CE55 65%, #E5A310 100%)",
        },
        "html, body": {
            bg: "bg",
            color: "fg",
            fontFamily: "body",
            minH: "100vh",
            position: "relative",
            overflowX: "hidden",
        },
        body: {
            WebkitFontSmoothing: "antialiased",
            textRendering: "optimizeLegibility",
        },
        "body::before": {
            content: '""',
            position: "fixed",
            top: "-15%",
            left: "20%",
            width: "60vw",
            height: "50vh",
            background: "radial-gradient(ellipse at center, rgba(229, 163, 16, 0.07) 0%, rgba(229, 163, 16, 0.02) 45%, transparent 70%)",
            filter: "blur(70px)",
            pointerEvents: "none",
            zIndex: 0,
        },
        "body::after": {
            content: '""',
            position: "fixed",
            bottom: "0%",
            right: "-10%",
            width: "55vw",
            height: "60vh",
            background: "radial-gradient(ellipse at center, rgba(34, 85, 46, 0.08) 0%, rgba(229, 163, 16, 0.025) 40%, transparent 70%)",
            filter: "blur(90px)",
            pointerEvents: "none",
            zIndex: 0,
        },
        "::selection": { bg: "gold.500", color: "black" },
        "*:focus-visible": {
            outline: "2px solid {colors.gold.400}",
            outlineOffset: "2px",
        },
        ".font-num": {
            fontFamily: "var(--font-outfit), 'Outfit', system-ui, sans-serif !important",
            fontVariantNumeric: "tabular-nums",
        },
        ".gold-gradient-text": {
            background: "linear-gradient(135deg, #FFF3BF 0%, #FAD768 25%, #E5A310 70%, #C48408 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
        },
        ".gold-gradient-bg": {
            background: "linear-gradient(135deg, #FFF0B3 0%, #F5C542 25%, #E5A310 65%, #B87A04 100%)",
        },
        ".gold-gradient-animated": {
            background: "linear-gradient(90deg, #FFF0B3 0%, #F5C542 25%, #E5A310 50%, #FFF0B3 75%, #F5C542 100%)",
            backgroundSize: "200% auto",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            animation: "shimmerGradient 4s linear infinite",
            display: "inline-block",
        },
        "@media (prefers-reduced-motion: reduce)": {
            "*, *::before, *::after": {
                animationDuration: "0.01ms !important",
                animationDelay: "0ms !important",
                transitionDuration: "0.01ms !important",
                scrollBehavior: "auto !important",
            },
        },
    },
    theme: {
        tokens: {
            colors: {
                gold: {
                    100: { value: "#FFF6DE" },
                    200: { value: "#FDE69E" },
                    300: { value: "#F7CE55" },
                    400: { value: "#F2BA24" },
                    500: { value: "#E5A310" },
                    600: { value: "#C48408" },
                    700: { value: "#9C6304" },
                    800: { value: "#704402" },
                    900: { value: "#472900" },
                },
            },
            fonts: {
                heading: { value: "var(--font-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif" },
                body: { value: "var(--font-jakarta), 'Plus Jakarta Sans', system-ui, sans-serif" },
                num: { value: "var(--font-outfit), 'Outfit', system-ui, sans-serif" },
                outfit: { value: "var(--font-outfit), 'Outfit', system-ui, sans-serif" },
            },
            radii: {
                xs: { value: "4px" },
                sm: { value: "6px" },
                md: { value: "10px" },
                lg: { value: "14px" },
                xl: { value: "20px" },
                "2xl": { value: "24px" },
                "3xl": { value: "32px" },
                "4xl": { value: "40px" },
                full: { value: "9999px" },
            },
        },
        semanticTokens: {
            colors: {
                bg: {
                    DEFAULT: { value: "#050605" },
                    subtle: { value: "#0A0D0A" },
                    muted: { value: "#111411" },
                    panel: { value: "#0D100D" },
                    emphasized: { value: "#171B17" },
                    inverted: { value: "#F5F0E6" },
                },
                fg: {
                    DEFAULT: { value: "#F5F0E6" },
                    muted: { value: "#ABA69A" },
                    subtle: { value: "#767B73" },
                    inverted: { value: "#050605" },
                },
                border: {
                    DEFAULT: { value: "#20251F" },
                    muted: { value: "#141713" },
                    subtle: { value: "#141713" },
                    emphasized: { value: "#343B33" },
                },
            },
        },
        keyframes: {
            shimmerGradient: {
                "0%": { backgroundPosition: "0% 50%" },
                "50%": { backgroundPosition: "100% 50%" },
                "100%": { backgroundPosition: "0% 50%" },
            },
            rise: {
                from: { transform: "translateY(110%)" },
                to: { transform: "translateY(0)" },
            },
            fade: { from: { opacity: 0 }, to: { opacity: 1 } },
            draw: { to: { strokeDashoffset: 0 } },
            nudge: {
                "0%, 100%": { transform: "translateX(0)" },
                "25%": { transform: "translateX(-6px)" },
                "75%": { transform: "translateX(6px)" },
            },
            slideIn: {
                from: { opacity: 0, transform: "translateY(-6px)" },
                to: { opacity: 1, transform: "translateY(0)" },
            },
        },
    },
});
export const system = createSystem(defaultConfig, config);
