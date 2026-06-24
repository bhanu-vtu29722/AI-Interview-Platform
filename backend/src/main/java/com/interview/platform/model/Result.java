package com.interview.platform.model;

import jakarta.persistence.*;

@Entity
@Table(name = "results")
public class Result {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long resultId;

    @OneToOne(fetch = FetchType.EAGER, cascade = CascadeType.ALL)
    @JoinColumn(name = "interview_id", nullable = false)
    private Interview interview;

    @Column(nullable = false)
    private Integer technicalScore;

    @Column(nullable = false)
    private Integer communicationScore;

    @Column(nullable = false)
    private Integer confidenceScore;

    @Column(nullable = false)
    private Integer eyeContactScore;

    @Column(nullable = false)
    private Integer sentimentScore;

    @Column(nullable = false)
    private Integer overallScore;

    @Column(length = 2000)
    private String feedback;

    @Column(length = 4000)
    private String transcription;

    // Constructors
    public Result() {}

    public Result(Long resultId, Interview interview, Integer technicalScore, Integer communicationScore, 
                  Integer confidenceScore, Integer eyeContactScore, Integer sentimentScore, Integer overallScore, 
                  String feedback, String transcription) {
        this.resultId = resultId;
        this.interview = interview;
        this.technicalScore = technicalScore;
        this.communicationScore = communicationScore;
        this.confidenceScore = confidenceScore;
        this.eyeContactScore = eyeContactScore;
        this.sentimentScore = sentimentScore;
        this.overallScore = overallScore;
        this.feedback = feedback;
        this.transcription = transcription;
    }

    // Getters and Setters
    public Long getResultId() {
        return resultId;
    }

    public void setResultId(Long resultId) {
        this.resultId = resultId;
    }

    public Interview getInterview() {
        return interview;
    }

    public void setInterview(Interview interview) {
        this.interview = interview;
    }

    public Integer getTechnicalScore() {
        return technicalScore;
    }

    public void setTechnicalScore(Integer technicalScore) {
        this.technicalScore = technicalScore;
    }

    public Integer getCommunicationScore() {
        return communicationScore;
    }

    public void setCommunicationScore(Integer communicationScore) {
        this.communicationScore = communicationScore;
    }

    public Integer getConfidenceScore() {
        return confidenceScore;
    }

    public void setConfidenceScore(Integer confidenceScore) {
        this.confidenceScore = confidenceScore;
    }

    public Integer getEyeContactScore() {
        return eyeContactScore;
    }

    public void setEyeContactScore(Integer eyeContactScore) {
        this.eyeContactScore = eyeContactScore;
    }

    public Integer getSentimentScore() {
        return sentimentScore;
    }

    public void setSentimentScore(Integer sentimentScore) {
        this.sentimentScore = sentimentScore;
    }

    public Integer getOverallScore() {
        return overallScore;
    }

    public void setOverallScore(Integer overallScore) {
        this.overallScore = overallScore;
    }

    public String getFeedback() {
        return feedback;
    }

    public void setFeedback(String feedback) {
        this.feedback = feedback;
    }

    public String getTranscription() {
        return transcription;
    }

    public void setTranscription(String transcription) {
        this.transcription = transcription;
    }
}
