"use client"

import Image from "next/image";
import Link from "next/link";
import posthog from "posthog-js";

const NavBar =()=>{

    const handleNavClick = (destination: string) => {
        // Track navigation link clicks
        posthog.capture('nav_link_clicked', {
            destination: destination,
            source: 'navbar',
        })
    }

    return(
         <header>
            <nav>
                <Link href={"/"} className="logo" onClick={() => handleNavClick('home_logo')}>
                    <Image src={"/icons/logo.png"} alt="logo" width={24} height={24}/>

                    <p>DevEvent</p>


                </Link>

                 <ul>
                        <Link href={"/"} onClick={() => handleNavClick('home')}>Home</Link>
                        <Link href={"/"} onClick={() => handleNavClick('events')}>Events</Link>
                        <Link href={"/"} onClick={() => handleNavClick('create_event')}>Create Event</Link>
                    </ul>
            </nav>
         </header>
    )
}

export default NavBar;
