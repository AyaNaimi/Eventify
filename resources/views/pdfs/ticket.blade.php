<!DOCTYPE html>
<html>

<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <title>{{ $event->title }} Ticket</title>
    <style>
        @page {
            margin: 0;
        }

        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            background-color: #f1f5f9;
            margin: 0;
            padding: 20px;
        }

        .container {
            width: 100%;
            max-width: 800px;
            margin: 0 auto;
        }

        .ticket {
            width: 100%;
            background-color: #fff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
            position: relative;
            border: 1px solid #e2e8f0;
        }

        .ticket-header {
            background: #1e293b;
            /* Slate 800 */
            color: #fff;
            padding: 30px;
            position: relative;
            overflow: hidden;
        }

        /* Decorative circle in header */
        .header-bg-circle {
            position: absolute;
            top: -50px;
            right: -50px;
            width: 200px;
            height: 200px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.05);
        }

        .event-title {
            margin: 0;
            font-size: 28px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            line-height: 1.2;
            width: 80%;
        }

        .event-category {
            font-size: 11px;
            background-color: #4f46e5;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            text-transform: uppercase;
            letter-spacing: 1px;
            display: inline-block;
            margin-bottom: 10px;
            font-weight: bold;
        }

        .content-table {
            width: 100%;
            border-collapse: collapse;
        }

        .main-section {
            padding: 30px;
            width: 65%;
            vertical-align: top;
            border-right: 2px dashed #cbd5e1;
            position: relative;
        }

        .stub-section {
            padding: 20px;
            width: 35%;
            vertical-align: middle;
            text-align: center;
            background-color: #f8fafc;
        }

        /* Semi-circles for tear-off look */
        .tear-circle-top {
            position: absolute;
            right: -10px;
            top: -10px;
            width: 20px;
            height: 20px;
            background-color: #f1f5f9;
            border-radius: 50%;
            box-shadow: inset 0 -2px 5px rgba(0, 0, 0, 0.05);
        }

        .tear-circle-bottom {
            position: absolute;
            right: -10px;
            bottom: -10px;
            width: 20px;
            height: 20px;
            background-color: #f1f5f9;
            border-radius: 50%;
            box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.05);
        }

        .info-group {
            margin-bottom: 20px;
        }

        .label {
            font-size: 10px;
            text-transform: uppercase;
            color: #64748b;
            font-weight: 600;
            letter-spacing: 0.5px;
            margin-bottom: 4px;
        }

        .value {
            font-size: 16px;
            color: #0f172a;
            font-weight: 600;
        }

        .value-large {
            font-size: 24px;
            color: #0f172a;
            font-weight: bold;
        }

        .value-highlight {
            color: #4f46e5;
        }

        .user-meta {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #f1f5f9;
        }

        .qr-code img {
            max-width: 100%;
            height: auto;
        }

        .ticket-id {
            font-family: 'Courier New', Courier, monospace;
            font-size: 10px;
            color: #94a3b8;
            margin-top: 10px;
            word-break: break-all;
        }

        .admit-one {
            margin-top: 15px;
            font-size: 12px;
            font-weight: bold;
            color: #4f46e5;
            text-transform: uppercase;
            letter-spacing: 2px;
            border: 1px solid #4f46e5;
            padding: 5px 10px;
            display: inline-block;
            border-radius: 4px;
        }

        .footer {
            background-color: #0f172a;
            color: #475569;
            padding: 10px;
            text-align: center;
            font-size: 10px;
        }

        .footer span {
            color: #64748b;
        }
    </style>
</head>

<body>
    <div class="container">
        <div class="ticket">
            <div class="ticket-header">
                <div class="header-bg-circle"></div>
                @if ($event->category)
                    <span class="event-category">{{ $event->category->name }}</span>
                @endif
                <h1 class="event-title">{{ $event->title }}</h1>
            </div>

            <table class="content-table">
                <tr>
                    <td class="main-section">
                        <div class="tear-circle-top"></div>
                        <div class="tear-circle-bottom"></div>

                        <div class="info-group">
                            <div class="label">Attendee</div>
                            <div class="value-large uppercase">{{ $user->name }}</div>
                        </div>

                        <table style="width: 100%;">
                            <tr>
                                <td>
                                    <div class="info-group">
                                        <div class="label">Date (Y-M-D)</div>
                                        <div class="value">{{ \Carbon\Carbon::parse($event->date)->format('Y.m.d') }}
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div class="info-group">
                                        <div class="label">Time</div>
                                        <div class="value">
                                            {{ \Carbon\Carbon::parse($event->start_time)->format('H:i') }}</div>
                                    </div>
                                </td>
                            </tr>
                        </table>

                        <div class="info-group">
                            <div class="label">Location</div>
                            <div class="value">{{ $event->location }}</div>
                        </div>

                        <div class="user-meta">
                            <table style="width: 100%;">
                                <tr>
                                    <td>
                                        <div class="label">Ticket Type</div>
                                        <div class="value value-highlight">
                                            {{ $registration->ticketType ? $registration->ticketType->name : 'General Admission' }}
                                        </div>
                                    </td>
                                    <td style="text-align: right;">
                                        <div class="label">Price</div>
                                        <div class="value">
                                            {{ $registration->ticketType ? '$' . number_format($registration->ticketType->price, 2) : 'Free' }}
                                        </div>
                                    </td>
                                </tr>
                            </table>
                        </div>
                    </td>
                    <td class="stub-section">
                        <div class="qr-code">
                            <img src="data:image/svg+xml;base64, {{ base64_encode(QrCode::format('svg')->size(150)->generate($registration->qr_token)) }} "
                                width="120">
                        </div>
                        <div class="ticket-id">
                            ID: {{ substr($registration->qr_token, 0, 13) }}...
                        </div>
                        <div class="admit-one">
                            Valid
                        </div>
                        <div style="margin-top: 15px; font-size: 9px; color: #cbd5e1;">
                            Scan at the entrance
                        </div>
                    </td>
                </tr>
            </table>

            <div class="footer">
                <span>Eventify Secure Ticket System</span> &bull; eventify.io
            </div>
        </div>
    </div>
</body>

</html>
