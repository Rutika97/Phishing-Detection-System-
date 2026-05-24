package com.phishing.phishingbackend.model;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity
@Table(name = "history")
public class ScanHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "history_seq_gen")
    @SequenceGenerator(name = "history_seq_gen", sequenceName = "history_seq", allocationSize = 1)
    private Long id;

    @Column(name = "input_text")
    private String inputText;

    @Column(name = "risk_percentage")
    private int riskPercentage;

    @Column(name = "status")
    private String status;

    @Column(name = "scan_date")
    private LocalDateTime scanDate;

    public Long getId() {
        return id;
    }

    public String getInputText() {
        return inputText;
    }

    public void setInputText(String inputText) {
        this.inputText = inputText;
    }

    public int getRiskPercentage() {
        return riskPercentage;
    }

    public void setRiskPercentage(int riskPercentage) {
        this.riskPercentage = riskPercentage;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getScanDate() {
        return scanDate;
    }

    public void setScanDate(LocalDateTime scanDate) {
        this.scanDate = scanDate;
    }
}




