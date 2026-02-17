"use client"

import Image from "next/image"
import posthog from "posthog-js"

const ExploreButton = ()=>{

    const handleClick = () => {
        console.log("CLICK")

        // Track explore events button click
        posthog.capture('explore_events_clicked', {
            button_location: 'homepage_hero',
        })
    }

    return (
        <button type="button" id="explore-btn" className="mt-7 mx-auto" onClick={handleClick}>
          <a href="#events">Exoplre Events</a>
          <Image src="/icons/arrow-down.svg" alt="arrow-down" width={24}height={24} />
        </button>
    )
}

export default ExploreButton
