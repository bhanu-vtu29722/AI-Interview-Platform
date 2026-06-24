package com.interview.platform.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "interviews")
public class Interview {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long interviewId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @Column(nullable = false)
    private String videoPath;

    @Column(nullable = false)
    private LocalDateTime interviewDate;

    private String placementTestId; // Optional grouping ID for Mock Placement Tests

    // Constructors
    public Interview() {}

    public Interview(Long interviewId, User user, Question question, String videoPath, 
                     LocalDateTime interviewDate, String placementTestId) {
        this.interviewId = interviewId;
        this.user = user;
        this.question = question;
        this.videoPath = videoPath;
        this.interviewDate = interviewDate;
        this.placementTestId = placementTestId;
    }

    // Getters and Setters
    public Long getInterviewId() {
        return interviewId;
    }

    public void setInterviewId(Long interviewId) {
        this.interviewId = interviewId;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Question getQuestion() {
        return question;
    }

    public void setQuestion(Question question) {
        this.question = question;
    }

    public String getVideoPath() {
        return videoPath;
    }

    public void setVideoPath(String videoPath) {
        this.videoPath = videoPath;
    }

    public LocalDateTime getInterviewDate() {
        return interviewDate;
    }

    public void setInterviewDate(LocalDateTime interviewDate) {
        this.interviewDate = interviewDate;
    }

    public String getPlacementTestId() {
        return placementTestId;
    }

    public void setPlacementTestId(String placementTestId) {
        this.placementTestId = placementTestId;
    }
}
