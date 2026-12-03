import {useEffect, useState } from "react" ;
import { FaEnvelope, FaGithub, FaLinkedinIn, FaInstagram } from "react-icons/fa";

import me1 from "../assets/me-1.jpg";
import me2 from "../assets/me-2.jpg";
import me3 from "../assets/me-3.jpg";
import me4 from "../assets/me-4.jpg";
import me5 from "../assets/me-5.jpg";



 /* My Intro and aBout my self  */
 const profile = {
   name: "Pranjal",
   role: "Full Stack Developer, Vorocious Reader, Cinephile, Travel ",
   bio: "Hi Folks, I'm Pranjal. I am a Full-Stack Developer by profession. However, at heart I am a nomad 😂.I try to keep my inner self alive by virtue of my hobbies. In my leisure time I like to read Novels, binge watch movies & documentaries and Travel, though there is always a money crunch 😢 ",
   email: "pranjalupadhyay007@gmail.com",
   github: "https://github.com/Pranjal9661",
   linkedIn: "https://www.linkedin.com/in/pranjal9661",
   instagram: "https://www.instagram.com/pranjalupadhyay007",
 };

 const photos = [me1,me2,me3,me4,me5];


 const contactLinks = [
    {
        label: "Email",
    value: profile.email,
    href: `mailto:${profile.email}`,
    icon: <FaEnvelope />,
    },
    {
        label: "Github",
        value: profile.github.replace("https://",""),
        href: profile.github,
        icon: <FaGithub />,
    },
    {
        label: "LinkedIn",
        value: profile.linkedIn.replace("https://www.",""),
        href: profile.linkedIn,
        icon: <FaLinkedinIn />,
       
    },
    {
        label: "Instagram",
        value: profile.instagram.replace("https://www.",""),
         href: profile.instagram,
        icon: <FaInstagram />,
    } 
 ];

 export default function Contact() {
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrent((prev) => (prev + 1) % photos.length);
        }, 3500);
        return () => clearInterval(timer);
    }, []);

    return (
        <section id="contact" className="relative overflow-hidden bg-black min-h-[80vh] flex items-center px-6 py-16">

            {/* bouncing ball (sit behind the content)  */}
             <div className="ball-x" aria-hidden="true">
                   <div className="ball-y" />
              </div>

            <div className="relative z-10 w-full max-w-6xl mx-auto bg-white/75 backdrop-blur rounded-3xl p-6 md:p-12 shadow-lg">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 text-center">
                Get in <span className="text-indigo-600">touch</span>
            </h2>

            <div className="mt-10 grid gap-10 md:grid-cols-2 items-center">
                {  /* Left: photo slideshow */}

                <div className="relative w-full aspect-[4/5] max-w-md mx-auto rounded-3xl overflow-hidden shadow-xl bg-yellow-100">
                 {photos.map((src,index) =>(
                    <img key={src}
                    src={src}
                    alt={`${profile.name} 
                    ${index + 1}`}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                        index === current ? "opactiy-100": "opacity-0"}`}
                />))
                }

                {/* dots */}

                <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                    {photos.map((_,index) => (
                        <button 
                        key={index}
                        onClick={() => setCurrent(index)}
                        aria-label={`Show photo ${index + 1}`}
                        className={`h-2.5 rounded-full transition-all ${
                            index === current ? "w-6 bg-white": "w-2.5 bg-white/60"}`}
                        />
                    ))}
                </div>
                </div>

                {/* RIGHT: bio and links */}

                <div>
                    <h3 className="text-2xl font-bold text-slate-900">
                        {profile.name}
                    </h3>
                    <p className="text-indigo-600 font-medium mt-1">
                        {profile.role}
                    </p>
                    <p className="mt-4 text-slate-600 leading-relaxed">{profile.bio}</p>

                    <ul className="mt-8 space-y-3">
                        {contactLinks.map((c) => (
                            <li key={c.label}>
                                <a href={c.href}
                                target={c.label === "Email" ? undefined : "_blank"}
                                rel="noopener noreferrer"
                                className="flex items-center gap-4 p-3 rounded-2xl bg-yellow-100/80
                                hover:bg-yellow-200 hover:-traslate-y-0.5 transition">
                                    <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-slate-900 text-yellow-300 text-lg">
                                        {c.icon}
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block text-sm font-semibold text-slate-900">
                                            {c.label}
                                        </span>
                                        <span className="block text-sm text-slate-600 truncate">
                                            {c.value}
                                        </span>
                                    </span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            </div>
        </section>
    );
 }