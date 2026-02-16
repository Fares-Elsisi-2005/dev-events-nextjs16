import EvenCard from "@/components/EventCard";
import ExploreButton from "@/components/ExploreButton";
import { events } from '@/lib/constants';
 

const Page = ()=>{
  return(
    <section>
      <h1 className="text-center">The Hub for Every Dev <br/> Event you can't miss </h1>
      <p className="text-center mt-5">Hackathons, Meetups, and Conferneces, All in One Place</p>
      <ExploreButton/>

      <div className="mt-20 space-y-7">
        <h3>Featured Events</h3>

        <ul className="events">
          {events.map((event)=>(
            <li key={event.title}> <EvenCard {...event} /></li>
            
          ))}
        </ul>

      </div>
    </section>
  )
 }

export default Page;