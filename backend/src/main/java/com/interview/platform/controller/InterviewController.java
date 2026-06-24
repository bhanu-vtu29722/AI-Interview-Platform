package com.interview.platform.controller;

import com.interview.platform.model.Result;
import com.interview.platform.model.User;
import com.interview.platform.repository.UserRepository;
import com.interview.platform.service.InterviewService;
import com.interview.platform.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/interviews")
@CrossOrigin(origins = "*")
public class InterviewController {

    @Autowired
    private InterviewService interviewService;

    @Autowired
    private ReportService reportService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/submit")
    public ResponseEntity<?> submitInterview(
            @RequestParam("questionId") Long questionId,
            @RequestParam("video_file") MultipartFile videoFile,
            @RequestParam(value = "placementTestId", required = false) String placementTestId,
            @RequestParam(value = "transcribed_text", required = false) String transcription,
            Principal principal) {
        try {
            if (principal == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            User user = userRepository.findByEmail(principal.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            
            Result result = interviewService.submitInterview(user.getUserId(), questionId, videoFile, placementTestId, transcription);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error processing interview: " + e.getMessage());
        }
    }

    @GetMapping("/placement/{placementTestId}")
    public ResponseEntity<?> getPlacementResults(@PathVariable String placementTestId) {
        try {
            List<Result> results = interviewService.getResultsByPlacementTest(placementTestId);
            return ResponseEntity.ok(results);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/history")
    public ResponseEntity<?> getHistory(Principal principal) {
        try {
            if (principal == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            User user = userRepository.findByEmail(principal.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            List<Result> results = interviewService.getResultsByUser(user.getUserId());
            return ResponseEntity.ok(results);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/results/{interviewId}")
    public ResponseEntity<?> getResults(@PathVariable Long interviewId) {
        try {
            Result result = interviewService.getResultByInterview(interviewId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/report/{interviewId}")
    public ResponseEntity<?> downloadReport(@PathVariable Long interviewId) {
        try {
            Result result = interviewService.getResultByInterview(interviewId);
            byte[] pdfBytes = reportService.generateFeedbackReport(result);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "interview_report_" + interviewId + ".pdf");
            headers.setContentLength(pdfBytes.length);

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfBytes);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error generating report: " + e.getMessage());
        }
    }
}
