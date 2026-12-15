import { Link } from "react-router-dom";
import { Wordmark } from "./Wordmark";
import type { ReactNode } from "react";
import "./entry.css";

export function Entry({register = false,children}:{register?:boolean;children:ReactNode}) {
    return <main className="entry">
        <section>
            <Wordmark/>
            <div className="entry-inner">
                <h1>{register ? "Create your account" : "Welcome back"}</h1>
                <p>{register ? "Set up your freelance workspace." : "Sign in to your FreelancerOS workspace."}</p>
                {children}
                <footer>{register ? "Already have an account?" : "New to FreelancerOS?"} <Link to={register?"/login":"/register"}>{register?"Login":"Create an account"}</Link></footer>
            </div>
        </section>
        <aside aria-label="FreelancerOS">
            <div><h2>Your work,<br/><em>in one place.</em></h2>
            <p>From the first client brief to the final payment.</p></div>
        </aside>
    </main>;
}
