package com.interview.platform.dto;

import com.interview.platform.model.Result;
import java.util.List;
import java.util.Map;

public class DashboardStats {
    private Long totalInterviews;
    private Double averageScore;
    private Double averageTechnicalScore;
    private Double averageCommunicationScore;
    private Double averageConfidenceScore;
    private Double averageEyeContactScore;
    private Double averageSentimentScore;
    
    private List<Result> recentResults;
    private Map<String, Double> categoryAverages;
    private List<String> strongAreas;
    private List<String> weakAreas;

    public DashboardStats() {}

    public DashboardStats(Long totalInterviews, Double averageScore, Double averageTechnicalScore, 
                          Double averageCommunicationScore, Double averageConfidenceScore, 
                          Double averageEyeContactScore, Double averageSentimentScore, 
                          List<Result> recentResults, Map<String, Double> categoryAverages, 
                          List<String> strongAreas, List<String> weakAreas) {
        this.totalInterviews = totalInterviews;
        this.averageScore = averageScore;
        this.averageTechnicalScore = averageTechnicalScore;
        this.averageCommunicationScore = averageCommunicationScore;
        this.averageConfidenceScore = averageConfidenceScore;
        this.averageEyeContactScore = averageEyeContactScore;
        this.averageSentimentScore = averageSentimentScore;
        this.recentResults = recentResults;
        this.categoryAverages = categoryAverages;
        this.strongAreas = strongAreas;
        this.weakAreas = weakAreas;
    }

    // Getters and Setters
    public Long getTotalInterviews() {
        return totalInterviews;
    }

    public void setTotalInterviews(Long totalInterviews) {
        this.totalInterviews = totalInterviews;
    }

    public Double getAverageScore() {
        return averageScore;
    }

    public void setAverageScore(Double averageScore) {
        this.averageScore = averageScore;
    }

    public Double getAverageTechnicalScore() {
        return averageTechnicalScore;
    }

    public void setAverageTechnicalScore(Double averageTechnicalScore) {
        this.averageTechnicalScore = averageTechnicalScore;
    }

    public Double getAverageCommunicationScore() {
        return averageCommunicationScore;
    }

    public void setAverageCommunicationScore(Double averageCommunicationScore) {
        this.averageCommunicationScore = averageCommunicationScore;
    }

    public Double getAverageConfidenceScore() {
        return averageConfidenceScore;
    }

    public void setAverageConfidenceScore(Double averageConfidenceScore) {
        this.averageConfidenceScore = averageConfidenceScore;
    }

    public Double getAverageEyeContactScore() {
        return averageEyeContactScore;
    }

    public void setAverageEyeContactScore(Double averageEyeContactScore) {
        this.averageEyeContactScore = averageEyeContactScore;
    }

    public Double getAverageSentimentScore() {
        return averageSentimentScore;
    }

    public void setAverageSentimentScore(Double averageSentimentScore) {
        this.averageSentimentScore = averageSentimentScore;
    }

    public List<Result> getRecentResults() {
        return recentResults;
    }

    public void setRecentResults(List<Result> recentResults) {
        this.recentResults = recentResults;
    }

    public Map<String, Double> getCategoryAverages() {
        return categoryAverages;
    }

    public void setCategoryAverages(Map<String, Double> categoryAverages) {
        this.categoryAverages = categoryAverages;
    }

    public List<String> getStrongAreas() {
        return strongAreas;
    }

    public void setStrongAreas(List<String> strongAreas) {
        this.strongAreas = strongAreas;
    }

    public List<String> getWeakAreas() {
        return weakAreas;
    }

    public void setWeakAreas(List<String> weakAreas) {
        this.weakAreas = weakAreas;
    }
}
