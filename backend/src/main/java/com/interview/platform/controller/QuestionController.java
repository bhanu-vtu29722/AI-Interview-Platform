package com.interview.platform.controller;

import com.interview.platform.model.Question;
import com.interview.platform.service.QuestionService;
import com.interview.platform.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class QuestionController {

    @Autowired
    private QuestionService questionService;

    @Autowired
    private UserRepository userRepository;

    @Value("${ai.service.url}")
    private String aiServiceUrl;

    // Public / Student endpoints
    @GetMapping("/api/questions")
    public ResponseEntity<List<Question>> getAllQuestions(Principal principal) {
        Long userId = null;
        if (principal != null) {
            try {
                com.interview.platform.model.User user = userRepository.findByEmail(principal.getName()).orElse(null);
                if (user != null) {
                    userId = user.getUserId();
                }
            } catch (Exception e) {}
        }
        return ResponseEntity.ok(questionService.getAllQuestionsForUser(userId));
    }

    @GetMapping("/api/questions/category/{category}")
    public ResponseEntity<List<Question>> getQuestionsByCategory(@PathVariable String category, Principal principal) {
        Long userId = null;
        if (principal != null) {
            try {
                com.interview.platform.model.User user = userRepository.findByEmail(principal.getName()).orElse(null);
                if (user != null) {
                    userId = user.getUserId();
                }
            } catch (Exception e) {}
        }
        return ResponseEntity.ok(questionService.getQuestionsByCategoryForUser(category, userId));
    }

    @GetMapping("/api/questions/{id}")
    public ResponseEntity<Question> getQuestionById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(questionService.getQuestionById(id));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/api/questions/custom-generate")
    public ResponseEntity<?> generateCustomQuestions(@RequestBody java.util.Map<String, String> request, Principal principal) {
        try {
            if (principal == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            com.interview.platform.model.User user = userRepository.findByEmail(principal.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            String jobRole = request.get("jobRole");
            String resumeText = request.get("resumeText");

            // Setup request payload for Python service
            java.util.Map<String, String> pythonPayload = new java.util.HashMap<>();
            pythonPayload.put("job_role", jobRole);
            pythonPayload.put("resume_text", resumeText);

            org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate();
            String pythonUrl = aiServiceUrl + "/generate-custom-questions";

            // Make HTTP request to Python service
            ResponseEntity<List> response = restTemplate.postForEntity(pythonUrl, pythonPayload, List.class);
            List<?> customQuestions = response.getBody();

            java.util.List<Question> savedQuestions = new java.util.ArrayList<>();
            if (customQuestions != null) {
                for (Object item : customQuestions) {
                    java.util.Map<?, ?> qMap = (java.util.Map<?, ?>) item;
                    Question q = new Question();
                    // Set category to "Custom - jobRole"
                    q.setCategory("Custom - " + jobRole);
                    q.setDifficulty((String) qMap.get("difficulty"));
                    q.setQuestionText((String) qMap.get("questionText"));
                    q.setExpectedKeywords((String) qMap.get("expectedKeywords"));
                    q.setUserId(user.getUserId());
                    
                    savedQuestions.add(questionService.saveQuestion(q));
                }
            }

            return ResponseEntity.ok(savedQuestions);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error generating custom questions: " + e.getMessage());
        }
    }

    @PostMapping("/api/questions/generate-random")
    public ResponseEntity<?> generateRandomQuestion(@RequestParam String category, Principal principal) {
        try {
            if (principal == null) {
                return ResponseEntity.status(401).body("User not authenticated");
            }
            com.interview.platform.model.User user = userRepository.findByEmail(principal.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            java.util.Map<String, String> pythonPayload = new java.util.HashMap<>();
            pythonPayload.put("category", category);

            org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate();
            String pythonUrl = aiServiceUrl + "/generate-random-question";

            ResponseEntity<java.util.Map> response = restTemplate.postForEntity(pythonUrl, pythonPayload, java.util.Map.class);
            java.util.Map<?, ?> qMap = response.getBody();

            if (qMap == null) {
                return ResponseEntity.badRequest().body("Failed to get question from AI service");
            }

            Question q = new Question();
            q.setCategory("Custom - " + category);
            q.setDifficulty((String) qMap.get("difficulty"));
            q.setQuestionText((String) qMap.get("questionText"));
            q.setExpectedKeywords((String) qMap.get("expectedKeywords"));
            q.setUserId(user.getUserId());

            Question saved = questionService.saveQuestion(q);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error generating random question: " + e.getMessage());
        }
    }

    // Admin endpoints (mapped under /api/admin/ to enforce Admin role in SecurityConfig)
    @PostMapping("/api/admin/questions")
    public ResponseEntity<?> addQuestion(@RequestBody Question question) {
        try {
            Question saved = questionService.saveQuestion(question);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/api/admin/questions/{id}")
    public ResponseEntity<?> updateQuestion(@PathVariable Long id, @RequestBody Question question) {
        try {
            Question existing = questionService.getQuestionById(id);
            existing.setCategory(question.getCategory());
            existing.setDifficulty(question.getDifficulty());
            existing.setQuestionText(question.getQuestionText());
            existing.setExpectedKeywords(question.getExpectedKeywords());
            Question updated = questionService.saveQuestion(existing);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/api/admin/questions/{id}")
    public ResponseEntity<?> deleteQuestion(@PathVariable Long id) {
        try {
            questionService.deleteQuestion(id);
            return ResponseEntity.ok().body("Question deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
