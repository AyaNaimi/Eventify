import React from 'react';

export default function ApplicationLogo(props) {
    return (
        <svg
            {...props}
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M24 4L6 14V34L24 44L42 34V14L24 4Z"
                className="fill-primary/20 stroke-primary"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <path
                d="M24 14L15 19V29L24 34L33 29V19L24 14Z"
                className="fill-primary stroke-primary"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <circle
                cx="24"
                cy="24"
                r="3"
                className="fill-background"
            />
        </svg>
    );
}
