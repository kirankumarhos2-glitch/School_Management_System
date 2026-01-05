<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Your OTP Code</title>
</head>
<body>
    <p>Hello {{ $user->name ?? '' }},</p>
    <p>Your OTP is: <strong>{{ $otp }}</strong></p>
    <p>This code expires in 5 minutes.</p>

    <p>Thank you,</p>
    <p>{{ config('app.name') }}</p>
</body>
</html>
