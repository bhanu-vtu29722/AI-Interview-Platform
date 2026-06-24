package com.interview.platform.model;

import jakarta.persistence.*;

@Entity
@Table(name = "questions")
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long questionId;

    @Column(nullable = false)
    private String category; // "Java", "Python", "DBMS", "SQL", "OS", "CN", "DS", "Algo", "HR"

    @Column(nullable = false)
    private String difficulty; // "Easy", "Medium", "Hard"

    @Column(nullable = false, length = 1000)
    private String questionText;

    @Column(length = 1000)
    private String expectedKeywords; // Comma-separated keywords

    @Column(name = "user_id", nullable = true)
    private Long userId;

    // Constructors
    public Question() {}

    public Question(Long questionId, String category, String difficulty, String questionText, String expectedKeywords) {
        this.questionId = questionId;
        this.category = category;
        this.difficulty = difficulty;
        this.questionText = questionText;
        this.expectedKeywords = expectedKeywords;
    }

    // Getters and Setters
    public Long getQuestionId() {
        return questionId;
    }

    public void setQuestionId(Long questionId) {
        this.questionId = questionId;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
    }

    public String getExpectedKeywords() {
        return expectedKeywords;
    }

    public void setExpectedKeywords(String expectedKeywords) {
        this.expectedKeywords = expectedKeywords;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }
}
