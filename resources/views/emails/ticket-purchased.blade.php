<!DOCTYPE html>
<html>

<head>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f6f8;
            padding: 20px;
        }

        .container {
            max-width: 600px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
        }

        .header {
            background-color: #4f46e5;
            padding: 20px;
            text-align: center;
            color: #ffffff;
        }

        .content {
            padding: 30px;
            color: #334155;
            line-height: 1.6;
        }

        .button {
            display: inline-block;
            background-color: #4f46e5;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            margin-top: 20px;
            font-weight: bold;
        }

        .footer {
            text-align: center;
            padding: 20px;
            font-size: 12px;
            color: #94a3b8;
        }
    </style>
</head>

<body>
    <div class="container">
        <div class="header">
            <h1>You're Going!</h1>
        </div>
        <div class="content">
            <h2>Hi {{ $registration->user->name }},</h2>
            <p>Thank you for purchasing a ticket to <strong>{{ $registration->event->title }}</strong>.</p>
            <p>Your ticket is attached to this email as a PDF. Please have it ready (on your phone or printed) to scan
                at the entrance.</p>

            <p><strong>Event Details:</strong><br>
                Date: {{ \Carbon\Carbon::parse($registration->event->date)->format('F j, Y') }}<br>
                Time: {{ \Carbon\Carbon::parse($registration->event->start_time)->format('g:i A') }}<br>
                Location: {{ $registration->event->location }}</p>

            <a href="{{ route('dashboard') }}" class="button">View My Tickets</a>
        </div>
        <div class="footer">
            &copy; {{ date('Y') }} Eventify. All rights reserved.
        </div>
    </div>
</body>

</html>
