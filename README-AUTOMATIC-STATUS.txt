CARECONNECT AUTOMATIC APPOINTMENT STATUS

1. Upload the updated project files to your hosting / replace the old appointment-status.html.
2. Open Supabase Dashboard > SQL Editor.
3. Run automatic-appointment-status.sql.
4. Check that the cron job exists under Supabase Dashboard > Integrations / Cron (menu names may vary).
5. Keep booking.html status as Confirmed; it already creates new bookings with that value.

Automatic schedule rules (Asia/Karachi):
- Before appointment start: Confirmed
- From scheduled start until 60 minutes later: Appointment Started
- 60 minutes after scheduled start: Appointment Time Passed

Important: a clock cannot verify that the patient arrived or that the doctor actually started a consultation. These labels describe the scheduled time only, not real clinical attendance.

The updated appointment-status.html refreshes the appointment list every 30 seconds so changes made by the database scheduler appear without manually reloading the page.
