<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="dark">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <title inertia>{{ config('app.name', 'Laravel') }}</title>

    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />
    <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">

    <!-- Event-Focused Color Scheme -->
    <style>
        :root {
            /* Primary Colors - Vibrant Purples for Energy */
            --primary: 264 90% 55%;
            --primary-foreground: 0 0% 100%;

            /* Secondary Colors - Cyan for Tech/Modern */
            --secondary: 187 100% 49%;
            --secondary-foreground: 0 0% 0%;

            /* Accent Colors - Coral/Orange for Energy */
            --accent: 31 97% 56%;
            --accent-foreground: 0 0% 100%;

            /* Destructive - Rose Red */
            --destructive: 0 84% 60%;
            --destructive-foreground: 0 0% 100%;

            /* Muted - Subtle Grays */
            --muted: 217 14% 36%;
            --muted-foreground: 217 8% 66%;

            /* Background & Foreground */
            --background: 217 33% 8%;
            --foreground: 0 0% 100%;

            /* Card Colors */
            --card: 217 33% 12%;
            --card-foreground: 0 0% 100%;

            /* Popover */
            --popover: 217 33% 12%;
            --popover-foreground: 0 0% 100%;

            /* Border & Input */
            --border: 217 33% 18%;
            --input: 217 33% 16%;
            --ring: 264 90% 55%;

            /* Radius */
            --radius: 0.875rem;
        }

        html.dark {
            color-scheme: dark;
        }
    </style>

    <!-- Scripts -->
    @routes
    @viteReactRefresh
    @vite(['resources/js/app.jsx'])
    @inertiaHead
</head>

<body class="font-sans antialiased selection:bg-purple-500/30 selection:text-white bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 min-h-screen">
    @inertia
</body>

</html>
