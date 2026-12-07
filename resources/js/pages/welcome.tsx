
import { Head, Link, usePage } from '@inertiajs/react'
import { useEffect, useState } from 'react'
import {
    ArrowRight,
    ArrowUp,
    Menu,
    X,
    Heart,
    ShieldCheck,
    Leaf,
    Landmark,
    Users,
    CalendarDays,
    MapPin,
    Cross,
} from 'lucide-react'

import { dashboard, login } from '@/routes'

// =====================================================
// FOTOGRAFÍAS DE LA PORTADA
// Agrega todas las imágenes que quieras en esta lista.
// Deben estar guardadas dentro de public/images/.
// =====================================================

const heroPhotos = [
    '/images/portada-1.webp',
    '/images/portada-2.webp',
    '/images/portada-3.webp',
]

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function Welcome() {
    const { auth } = usePage().props as any

    const [scrolled, setScrolled] = useState(false)
    const [menuOpen, setMenuOpen] = useState(false)
    const [showTop, setShowTop] = useState(false)
    const [currentPhoto, setCurrentPhoto] = useState(0)

    const loginRoute = auth?.user ? dashboard() : login()

    // Navbar y botón volver arriba
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 40)
            setShowTop(window.scrollY > 500)
        }

        window.addEventListener('scroll', handleScroll, { passive: true })
        handleScroll()

        return () => {
            window.removeEventListener('scroll', handleScroll)
        }
    }, [])

    // Carrusel automático de fotografías de portada
    useEffect(() => {
        if (heroPhotos.length <= 1) return

        const interval = window.setInterval(() => {
            setCurrentPhoto((previous) => (previous + 1) % heroPhotos.length)
        }, 6500)

        return () => window.clearInterval(interval)
    }, [])

    // Animaciones al aparecer los elementos en pantalla
    useEffect(() => {
        const elements = document.querySelectorAll('.reveal')

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible')
                        observer.unobserve(entry.target)
                    }
                })
            },
            {
                threshold: 0.12,
            }
        )

        elements.forEach((element) => observer.observe(element))

        return () => observer.disconnect()
    }, [])

    const closeMenu = () => setMenuOpen(false)

    return (
        <>
            <Head title="Cementerio General de Viacha" />

            <div className="cem-page">

                {/* =====================================
                    NAVBAR
                ====================================== */}

                <header
                    className={`cem-navbar ${scrolled ? 'cem-navbar-scrolled' : ''
                        }`}
                >
                    <div className="cem-nav-inner">

                        <a
                            href="#inicio"
                            className="cem-brand"
                            onClick={closeMenu}
                        >
                            <img
                                src="/images/logo_sistema.webp"
                                alt="Gobierno Autónomo Municipal de Viacha"
                                className="cem-brand-logo"
                            />

                            <span className="cem-brand-divider" />

                            <span className="cem-brand-text">
                                <small>GOBIERNO AUTÓNOMO MUNICIPAL</small>
                                <strong>DE VIACHA</strong>
                            </span>

                            <span className="cem-brand-divider cem-divider-second" />

                            <span className="cem-cemetery-symbol">
                                <Cross size={36} strokeWidth={2.2} />
                            </span>

                            <span className="cem-brand-text cem-cemetery-name">
                                <strong>CEMENTERIO GENERAL</strong>
                                <strong>DE VIACHA</strong>
                            </span>
                        </a>

                        <nav
                            className={`cem-nav-links ${menuOpen ? 'cem-nav-open' : ''
                                }`}
                        >
                            <a href="#inicio" onClick={closeMenu}>Inicio</a>
                            <a href="#institucion" onClick={closeMenu}>Institución</a>
                            <a href="#compromiso" onClick={closeMenu}>Compromiso</a>
                            <a href="#memoria" onClick={closeMenu}>Memoria</a>
                            <a href="#contacto" onClick={closeMenu}>Contacto</a>

                            <Link
                                href={loginRoute}
                                className="cem-login mobile-login"
                                onClick={closeMenu}
                            >
                                {auth?.user ? 'Panel' : 'Iniciar sesión'}
                                {auth?.user ? <Landmark size={16} /> : <ArrowRight size={16} />}
                            </Link>
                        </nav>

                        <Link
                            href={loginRoute}
                            className="cem-login desktop-login"
                        >
                            {auth?.user ? (
                                <Landmark size={17} />
                            ) : (
                                <span className="cem-login-lock">♙</span>
                            )}

                            {auth?.user ? 'Panel' : 'Iniciar sesión'}
                        </Link>

                        <button
                            type="button"
                            className="cem-menu-button"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-label="Abrir menú"
                            aria-expanded={menuOpen}
                        >
                            {menuOpen ? <X size={25} /> : <Menu size={25} />}
                        </button>
                    </div>
                </header>

                {/* =====================================
                    PORTADA CON FOTOGRAFÍAS ROTATIVAS
                ====================================== */}

                <section className="cem-hero" id="inicio">

                    <div className="cem-hero-image">
                        {heroPhotos.map((photo, index) => (
                            <img
                                key={photo}
                                src={photo}
                                alt={`Cementerio General de Viacha - fotografía ${index + 1}`}
                                className={`cem-hero-photo ${currentPhoto === index
                                    ? 'cem-photo-active'
                                    : ''
                                    }`}
                                onError={(event) => {
                                    event.currentTarget.style.display = 'none'
                                }}
                            />
                        ))}
                    </div>

                    <div className="cem-hero-overlay" />
                    <div className="cem-hero-grain" />

                    {/* <div className="cem-hero-content">

                        <span className="cem-eyebrow hero-eyebrow cem-hero-item cem-delay-1">
                            UN LUGAR DE MEMORIA, RESPETO Y DIGNIDAD
                        </span>

                        <h1 className="cem-hero-item cem-delay-2">
                            Cementerio
                            <br />
                            General de
                            <br />
                            <span className="cem-title-highlight">Viacha</span>
                        </h1>

                        <p className="cem-hero-subtitle">
                            Un espacio de descanso eterno y recuerdo para nuestros
                            seres queridos.
                        </p>

                        <p className="cem-hero-description">
                            El Cementerio General de Viacha es un espacio municipal
                            dedicado a preservar la memoria, la dignidad y el respeto
                            hacia quienes forman parte de nuestra historia.
                        </p>

                        <a href="#institucion" className="cem-gold-button">
                            CONOCER LA INSTITUCIÓN
                            <ArrowRight size={18} />
                        </a>

                        <div className="cem-hero-location">
                            <span>
                                <MapPin size={17} />
                            </span>
                            Viacha, La Paz · Bolivia
                        </div>
                    </div> */}

                    <div className="cem-hero-content">

                        <span className="cem-eyebrow hero-eyebrow cem-hero-item cem-delay-1">
                            UN LUGAR DE MEMORIA, RESPETO Y DIGNIDAD
                        </span>

                        <h1 className="cem-hero-item cem-delay-2">
                            Cementerio
                            <br />
                            General de
                            <br />
                            <span className="cem-title-highlight">Viacha</span>
                        </h1>

                        <p className="cem-hero-subtitle cem-hero-item cem-delay-3">
                            Un espacio de descanso eterno y recuerdo para nuestros
                            seres queridos.
                        </p>

                        <p className="cem-hero-description cem-hero-item cem-delay-4">
                            El Cementerio General de Viacha es un espacio municipal
                            dedicado a preservar la memoria, la dignidad y el respeto
                            hacia quienes forman parte de nuestra historia.
                        </p>

                        <a href="#institucion" className="cem-gold-button cem-hero-item cem-delay-5">
                            CONOCER LA INSTITUCIÓN
                            <ArrowRight size={18} />
                        </a>

                        <div className="cem-hero-location cem-hero-item cem-delay-6">
                            <span>
                                <MapPin size={17} />
                            </span>
                            Viacha, La Paz · Bolivia
                        </div>
                    </div>


                    <div className="cem-hero-side-label">
                        <span>MEMORIA</span>
                        <i />
                        <span>RESPETO</span>
                        <i />
                        <span>HISTORIA</span>
                    </div>

                    <a
                        href="#institucion"
                        className="cem-scroll-cue"
                        aria-label="Desplazarse hacia abajo"
                    >
                        <span />
                    </a>

                    <div className="cem-hero-bottom-line" />
                </section>

                {/* =====================================
                    SOBRE LA INSTITUCIÓN
                ====================================== */}

                <section className="cem-about" id="institucion">

                    <div className="cem-about-decoration" />

                    <div className="cem-about-inner">

                        <div className="cem-about-copy reveal">

                            <span className="cem-eyebrow">
                                SOBRE NOSOTROS
                            </span>

                            <h2>
                                Una institución
                                <br />
                                al servicio de nuestra
                                <br />
                                <span>comunidad</span>
                            </h2>

                            <p>
                                El Cementerio General de Viacha es un espacio municipal
                                destinado al descanso eterno y a preservar la memoria
                                de quienes formaron parte de nuestras familias.
                            </p>

                            <p>
                                Trabajamos con compromiso, responsabilidad y
                                consideración hacia todas las familias de nuestro
                                municipio.
                            </p>

                            <div className="cem-values">

                                <div className="cem-value">
                                    <Heart />
                                    <strong>Respeto</strong>
                                    <span>
                                        Atención digna y considerada para cada familia.
                                    </span>
                                </div>

                                <div className="cem-value">
                                    <ShieldCheck />
                                    <strong>Responsabilidad</strong>
                                    <span>
                                        Gestión municipal comprometida con el servicio.
                                    </span>
                                </div>

                                <div className="cem-value">
                                    <Leaf />
                                    <strong>Memoria</strong>
                                    <span>
                                        Un espacio que conserva recuerdos y cariño.
                                    </span>
                                </div>

                            </div>
                        </div>

                        {/* Fotografías institucionales */}

                        <div className="cem-photo-composition reveal">

                            <div className="cem-photo cem-photo-main">
                                <img
                                    src="/images/cementerio-institucion.webp"
                                    alt="Instalaciones del Cementerio General de Viacha"
                                    loading="lazy"
                                />
                            </div>

                            <div className="cem-photo cem-photo-secondary">
                                <img
                                    src="/images/cementerio-pasillo.webp"
                                    alt="Espacios del cementerio"
                                    loading="lazy"
                                />
                            </div>

                            <div className="cem-photo cem-photo-small">
                                <img
                                    src="/images/cementerio-jardines.webp"
                                    alt="Jardines del cementerio"
                                    loading="lazy"
                                />
                            </div>

                            <div className="cem-photo-ornament">
                                <Leaf size={78} strokeWidth={0.8} />
                            </div>

                            <div className="cem-photo-dots" />

                        </div>
                    </div>
                </section>

                {/* =====================================
                    COMPROMISO INSTITUCIONAL
                ====================================== */}

                <section className="cem-commitment" id="compromiso">

                    <div className="cem-commitment-bg" />

                    <div className="cem-commitment-content">

                        <div className="cem-commitment-copy reveal">

                            <span className="cem-eyebrow">
                                NUESTRO COMPROMISO
                            </span>

                            <h2>
                                Trabajamos para mantener
                                <br />
                                un espacio de paz y memoria
                            </h2>

                            <span className="cem-gold-rule" />

                            <p>
                                Cada día fortalecemos nuestro compromiso con la
                                comunidad, promoviendo la dignidad y el respeto
                                en cada espacio de nuestra institución.
                            </p>
                        </div>

                        <div className="cem-stats">

                            <div className="cem-stat reveal">
                                <Users />
                                <strong>Servicio</strong>
                                <span>a la comunidad</span>
                            </div>

                            <div className="cem-stat reveal">
                                <CalendarDays />
                                <strong>Atención</strong>
                                <span>con responsabilidad</span>
                            </div>

                            <div className="cem-stat reveal">
                                <Landmark />
                                <strong>Gestión</strong>
                                <span>municipal</span>
                            </div>

                            <div className="cem-stat reveal">
                                <Heart />
                                <strong>Compromiso</strong>
                                <span>con Viacha</span>
                            </div>

                        </div>
                    </div>
                </section>

                {/* =====================================
                    MEMORIA Y RESPETO
                ====================================== */}

                <section className="cem-memory" id="memoria">

                    <div className="cem-memory-image">
                        <img
                            src="/images/cementerio-memoria.webp"
                            alt="Espacio de memoria y tranquilidad"
                            loading="lazy"
                        />

                        <div className="cem-memory-image-caption">
                            CEMENTERIO GENERAL DE VIACHA
                        </div>
                    </div>

                    <div className="cem-memory-copy reveal">

                        <Leaf size={25} />

                        <span className="cem-eyebrow">
                            UN ESPACIO DE REFLEXIÓN
                        </span>

                        <h2>
                            Honramos la memoria,
                            <br />
                            <span>cuidamos cada detalle.</span>
                        </h2>

                        <span className="cem-gold-rule" />

                        <p>
                            Porque cada recuerdo merece un lugar digno,
                            tranquilo y lleno de respeto.
                        </p>

                        <a href="#contacto" className="cem-text-link">
                            Conoce nuestra institución
                            <ArrowRight size={17} />
                        </a>
                    </div>
                </section>

                {/* =====================================
                    PIE DE PÁGINA
                ====================================== */}

                <footer className="cem-footer" id="contacto">

                    <div className="cem-footer-inner">

                        <div className="cem-footer-emblem">
                            <img
                                src="/images/logo_sistema.webp"
                                alt="Gobierno Autónomo Municipal de Viacha"
                                loading="lazy"
                            />
                        </div>

                        <div className="cem-footer-info">
                            <strong>Cementerio General de Viacha</strong>
                            <span>Gobierno Autónomo Municipal de Viacha</span>
                            <span>Viacha, La Paz · Bolivia</span>
                        </div>

                        <div className="cem-footer-system">
                            <Cross size={25} />
                            <span>
                                Un espacio de memoria,
                                <br />
                                respeto y dignidad.
                            </span>
                        </div>

                        <div className="cem-footer-nav">
                            <a href="#inicio">Inicio</a>
                            <a href="#institucion">Institución</a>
                            <a href="#compromiso">Compromiso</a>
                        </div>

                    </div>

                    <div className="cem-footer-bottom">
                        <span>
                            © {new Date().getFullYear()} Gobierno Autónomo Municipal
                            de Viacha. Todos los derechos reservados.
                        </span>
                    </div>
                </footer>

                {/* BOTÓN VOLVER ARRIBA */}

                <button
                    type="button"
                    className={`cem-back-top ${showTop ? 'cem-back-top-visible' : ''
                        }`}
                    onClick={() =>
                        window.scrollTo({
                            top: 0,
                            behavior: 'smooth',
                        })
                    }
                    aria-label="Volver arriba"
                >
                    <ArrowUp size={21} />
                </button>

            </div>
        </>
    )
}
