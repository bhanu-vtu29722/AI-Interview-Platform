package com.interview.platform.controller;

import com.interview.platform.dto.DashboardStats;
import com.interview.platform.model.Result;
import com.interview.platform.model.User;
import com.interview.platform.repository.InterviewRepository;
import com.interview.platform.repository.ResultRepository;
import com.interview.platform.repository.UserRepository;
import com.interview.platform.service.InterviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.*;

@RestController
@CrossOrigin(origins = "*")
public class DashboardController {

    @Autowired
    private InterviewService interviewService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private InterviewRepository interviewRepository;

    @Autowired
    private ResultRepository resultRepository;

    @GetMapping("/api/dashboard/stats")
    public ResponseEntity<?> getStudentStats(Principal principal) {
        try {
            if (principal == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            User user = userRepository.findByEmail(principal.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            DashboardStats stats = interviewService.getDashboardStats(user.getUserId());
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Admin endpoints
    @GetMapping("/api/admin/reports")
    public ResponseEntity<?> getStudentReports() {
        try {
            List<Result> allResults = resultRepository.findAll();
            return ResponseEntity.ok(allResults);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/api/admin/analytics")
    public ResponseEntity<?> getPlatformAnalytics() {
        try {
            long totalStudents = userRepository.findAll().stream()
                    .filter(u -> "STUDENT".equals(u.getRole()))
                    .count();
            
            long totalInterviews = interviewRepository.count();
            
            List<Result> allResults = resultRepository.findAll();
            double avgScore = 0.0;
            Map<String, Integer> categoryDistribution = new HashMap<>();

            if (!allResults.isEmpty()) {
                double total = 0;
                for (Result r : allResults) {
                    total += r.getOverallScore();
                    String cat = r.getInterview().getQuestion().getCategory();
                    categoryDistribution.put(cat, categoryDistribution.getOrDefault(cat, 0) + 1);
                }
                avgScore = total / allResults.size();
            }

            Map<String, Object> analytics = new HashMap<>();
            analytics.put("totalStudents", totalStudents);
            analytics.put("totalInterviews", totalInterviews);
            analytics.put("averagePlatformScore", avgScore);
            analytics.put("categoryDistribution", categoryDistribution);
            
            // Return top 10 recent interviews globally
            List<Result> sortedResults = new ArrayList<>(allResults);
            sortedResults.sort((a, b) -> b.getInterview().getInterviewDate().compareTo(a.getInterview().getInterviewDate()));
            analytics.put("recentInterviews", sortedResults.size() > 10 ? sortedResults.subList(0, 10) : sortedResults);

            return ResponseEntity.ok(analytics);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
