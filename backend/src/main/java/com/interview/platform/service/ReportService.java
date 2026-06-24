package com.interview.platform.service;

import com.interview.platform.model.Result;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.awt.Color;
import java.time.format.DateTimeFormatter;

@Service
public class ReportService {

    public byte[] generateFeedbackReport(Result result) {
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Document Fonts
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, Color.DARK_GRAY);
            Font subtitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, Color.GRAY);
            Font sectionHeaderFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, new Color(54, 73, 94));
            Font textFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.BLACK);
            Font boldTextFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.BLACK);

            // Title Banner
            Paragraph title = new Paragraph("AI INTERVIEW PERFORMANCE REPORT", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingAfter(5);
            document.add(title);

            Paragraph subtitle = new Paragraph("Intelligent Virtual Interviewer Assessment", subtitleFont);
            subtitle.setAlignment(Element.ALIGN_CENTER);
            subtitle.setSpacingAfter(25);
            document.add(subtitle);

            // Candidate Information Table
            PdfPTable infoTable = new PdfPTable(2);
            infoTable.setWidthPercentage(100);
            infoTable.setSpacingAfter(20);

            infoTable.addCell(createCell("Candidate Name:", boldTextFont, Color.WHITE, false));
            infoTable.addCell(createCell(result.getInterview().getUser().getName(), textFont, Color.WHITE, false));
            infoTable.addCell(createCell("College / Dept:", boldTextFont, Color.WHITE, false));
            infoTable.addCell(createCell(result.getInterview().getUser().getCollege() + " / " + 
                    result.getInterview().getUser().getDepartment(), textFont, Color.WHITE, false));
            infoTable.addCell(createCell("Interview Date:", boldTextFont, Color.WHITE, false));
            infoTable.addCell(createCell(result.getInterview().getInterviewDate()
                    .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")), textFont, Color.WHITE, false));
            infoTable.addCell(createCell("Question Category:", boldTextFont, Color.WHITE, false));
            infoTable.addCell(createCell(result.getInterview().getQuestion().getCategory() + " (" + 
                    result.getInterview().getQuestion().getDifficulty() + ")", textFont, Color.WHITE, false));

            document.add(infoTable);

            // Question Section
            Paragraph qHeader = new Paragraph("Interview Question", sectionHeaderFont);
            qHeader.setSpacingAfter(5);
            document.add(qHeader);
            
            Paragraph qText = new Paragraph("\"" + result.getInterview().getQuestion().getQuestionText() + "\"", 
                    FontFactory.getFont(FontFactory.HELVETICA, 11, Font.ITALIC, new Color(79, 93, 117)));
            qText.setSpacingAfter(20);
            document.add(qText);

            // Performance Scores Section
            Paragraph scoresHeader = new Paragraph("Evaluation Scores", sectionHeaderFont);
            scoresHeader.setSpacingAfter(10);
            document.add(scoresHeader);

            PdfPTable scoreTable = new PdfPTable(3);
            scoreTable.setWidthPercentage(100);
            scoreTable.setSpacingAfter(20);
            scoreTable.setWidths(new float[]{40, 30, 30});

            // Headers
            scoreTable.addCell(createCell("Evaluation Dimension", boldTextFont, new Color(240, 243, 244), true));
            scoreTable.addCell(createCell("Score (Out of 100)", boldTextFont, new Color(240, 243, 244), true));
            scoreTable.addCell(createCell("Assessment Rating", boldTextFont, new Color(240, 243, 244), true));

            // Populate rows
            addScoreRow(scoreTable, "Technical Knowledge", result.getTechnicalScore(), textFont, boldTextFont);
            addScoreRow(scoreTable, "Communication Quality", result.getCommunicationScore(), textFont, boldTextFont);
            addScoreRow(scoreTable, "Confidence Level", result.getConfidenceScore(), textFont, boldTextFont);
            addScoreRow(scoreTable, "Eye Contact Rate", result.getEyeContactScore(), textFont, boldTextFont);
            addScoreRow(scoreTable, "Answer Sentiment", result.getSentimentScore(), textFont, boldTextFont);
            addScoreRow(scoreTable, "Overall Performance", result.getOverallScore(), textFont, boldTextFont);

            document.add(scoreTable);

            // AI Feedback Section
            Paragraph fHeader = new Paragraph("AI Feedback & Recommendations", sectionHeaderFont);
            fHeader.setSpacingAfter(8);
            document.add(fHeader);

            Paragraph feedbackText = new Paragraph(result.getFeedback(), textFont);
            feedbackText.setSpacingAfter(20);
            document.add(feedbackText);

            // Footer / Disclaimer
            document.add(new Paragraph("\n"));
            Paragraph footer = new Paragraph("This report was automatically generated by the AI-Powered Interview Preparation Platform.",
                    FontFactory.getFont(FontFactory.HELVETICA, 8, Color.LIGHT_GRAY));
            footer.setAlignment(Element.ALIGN_CENTER);
            document.add(footer);

            document.close();
        } catch (Exception e) {
            System.err.println("Error generating PDF: " + e.getMessage());
        }

        return out.toByteArray();
    }

    private PdfPCell createCell(String text, Font font, Color bgColor, boolean border) {
        PdfPCell cell = new PdfPCell(new Paragraph(text, font));
        cell.setBackgroundColor(bgColor);
        cell.setPadding(8);
        if (!border) {
            cell.setBorder(Rectangle.NO_BORDER);
        }
        return cell;
    }

    private void addScoreRow(PdfPTable table, String dimension, int score, Font font, Font boldFont) {
        table.addCell(createCell(dimension, font, Color.WHITE, true));
        table.addCell(createCell(String.valueOf(score), boldFont, Color.WHITE, true));

        String rating;
        Color ratingColor;
        if (score >= 80) {
            rating = "EXCELLENT";
            ratingColor = new Color(223, 240, 216); // light green
        } else if (score >= 70) {
            rating = "GOOD";
            ratingColor = new Color(252, 248, 227); // light yellow
        } else {
            rating = "NEEDS IMPROVEMENT";
            ratingColor = new Color(242, 222, 222); // light red
        }
        table.addCell(createCell(rating, boldFont, ratingColor, true));
    }
}
