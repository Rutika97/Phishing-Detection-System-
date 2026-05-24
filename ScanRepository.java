
package com.phishing.phishingbackend.repository;

import com.phishing.phishingbackend.model.ScanHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface ScanRepository extends JpaRepository<ScanHistory, Long> {

    // ── COUNT BY STATUS (used by AnalyticsController) ──
    int countByStatus(String status);

    // ── RISK COUNTS (used by AnalyticsController) ──
    @Query("SELECT COUNT(s) FROM ScanHistory s WHERE s.riskPercentage <= 30")
    int countLowRisk();

    @Query("SELECT COUNT(s) FROM ScanHistory s WHERE s.riskPercentage > 30 AND s.riskPercentage <= 70")
    int countMediumRisk();

    @Query("SELECT COUNT(s) FROM ScanHistory s WHERE s.riskPercentage > 70")
    int countHighRisk();
}