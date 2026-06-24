package com.interview.platform.controller;

import com.interview.platform.model.Schedule;
import com.interview.platform.model.User;
import com.interview.platform.repository.ScheduleRepository;
import com.interview.platform.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/schedules")
@CrossOrigin(origins = "*")
public class ScheduleController {

    @Autowired
    private ScheduleRepository scheduleRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public ResponseEntity<?> getSchedules(Principal principal) {
        try {
            if (principal == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            User user = userRepository.findByEmail(principal.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            List<Schedule> schedules = scheduleRepository.findByUser_UserIdOrderByScheduledTimeAsc(user.getUserId());
            return ResponseEntity.ok(schedules);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping
    public ResponseEntity<?> createSchedule(@RequestBody Map<String, String> payload, Principal principal) {
        try {
            if (principal == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            User user = userRepository.findByEmail(principal.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            String category = payload.get("category");
            String timeStr = payload.get("scheduledTime"); // expects ISO local date time string e.g. "2026-06-23T14:30:00"
            LocalDateTime scheduledTime = LocalDateTime.parse(timeStr);

            Schedule schedule = new Schedule();
            schedule.setUser(user);
            schedule.setCategory(category);
            schedule.setScheduledTime(scheduledTime);
            schedule.setStatus("PENDING");

            Schedule saved = scheduleRepository.save(schedule);

            // Simulate Email Notification
            System.out.println("==============================================================");
            System.out.println("[EMAIL NOTIFICATION SENT]");
            System.out.println("To: " + user.getEmail());
            System.out.println("Subject: Mock Interview Booking Confirmed - " + category);
            System.out.println("Message: Dear " + user.getName() + ",\n\n" +
                    "Your mock interview for the category '" + category + "' is confirmed for " +
                    scheduledTime.toString().replace("T", " ") + ".\n\n" +
                    "Please log in to the platform at the scheduled time to attend your session.\n\n" +
                    "Best regards,\nInterview Prep Platform Support");
            System.out.println("==============================================================");

            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error scheduling slot: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> cancelSchedule(@PathVariable Long id, Principal principal) {
        try {
            if (principal == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            Schedule schedule = scheduleRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Schedule not found"));

            // Verify ownership
            if (!schedule.getUser().getEmail().equals(principal.getName())) {
                return ResponseEntity.status(403).body("Access denied");
            }

            scheduleRepository.delete(schedule);
            return ResponseEntity.ok().body("Schedule cancelled successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
