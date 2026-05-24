package com.phishing.phishingbackend.service;
import com.phishing.phishingbackend.model.ScanHistory;
import com.phishing.phishingbackend.repository.ScanRepository;
import com.phishing.phishingbackend.model.ScanResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class ScanService {

    @Autowired
    private ScanRepository repository;

    // ── PHISHING KEYWORDS ──
    private static final List<String> PHISHING_KEYWORDS = List.of(
            "login", "signin", "verify", "update", "secure", "account",
            "banking", "confirm", "password", "credential", "authenticate",
            "webscr", "ebayisapi", "paypal", "appleid", "microsoft",
            "support", "helpdesk", "urgent", "suspended", "unusual"
    );

    // ── TRUSTED DOMAINS ──
    private static final List<String> TRUSTED_DOMAINS = List.of(
            "google.com", "microsoft.com", "apple.com", "amazon.com",
            "paypal.com", "facebook.com", "instagram.com", "twitter.com",
            "linkedin.com", "github.com", "stackoverflow.com", "youtube.com"
    );

    // ── SUSPICIOUS TLDs ──
    private static final List<String> SUSPICIOUS_TLDS = List.of(
            ".tk", ".ml", ".ga", ".cf", ".gq", ".xyz", ".top",
            ".buzz", ".click", ".link", ".online", ".site", ".icu"
    );

    // ── URL SHORTENERS ──
    private static final List<String> URL_SHORTENERS = List.of(
            "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly",
            "buff.ly", "short.io", "rb.gy", "cutt.ly", "is.gd"
    );

    // ── PATTERNS ──
    private static final Pattern IP_IN_URL =
            Pattern.compile("https?://\\d{1,3}(\\.\\d{1,3}){3}");
    private static final Pattern EXCESSIVE_SUBDOMAINS =
            Pattern.compile("([a-z0-9-]+\\.){4,}");
    private static final Pattern AT_IN_URL =
            Pattern.compile("https?://[^@]+@");
    private static final Pattern HEX_ENCODED =
            Pattern.compile("%[0-9a-fA-F]{2}");
    private static final Pattern PUNYCODE =
            Pattern.compile("xn--");
    private static final Pattern DIGIT_SUBSTITUTION =
            Pattern.compile("(pay[p4][a@][l1]|g[o0]{2}gle|[a@]pp[l1]e|[a@]m[a@]z[o0]n|micros[o0]ft)");
    private static final Pattern FREE_HOST_ABUSE =
            Pattern.compile("(000webhostapp|weebly|wixsite|blogspot|wordpress|github\\.io)");
    private static final Pattern SUSPICIOUS_EMAIL_DOMAIN =
            Pattern.compile("@(gmail|yahoo|hotmail|outlook)\\.(com|net)$");
    private static final Pattern SUSPICIOUS_ATTACHMENT =
            Pattern.compile("\\.(exe|zip|rar|bat|cmd|js|vbs|ps1|iso|msi)$");

    public ScanResult scanInput(String input) {
        String clean = input.trim().toLowerCase();
        List<String> reasons = new ArrayList<>();
        int score = 0;

        if (clean.isEmpty()) {
            return new ScanResult("SAFE", 0, "No input provided.");
        }

        boolean isEmail   = clean.contains("@") && !clean.startsWith("http");
        boolean isTrusted = TRUSTED_DOMAINS.stream().anyMatch(clean::contains);

        // ── URL RULES ──
        if (!isEmail) {

            if (IP_IN_URL.matcher(clean).find()) {
                score += 35;
                reasons.add("IP address used as domain");
            }
            if (AT_IN_URL.matcher(clean).find()) {
                score += 30;
                reasons.add("@ symbol in URL — credential bypass trick");
            }
            if (PUNYCODE.matcher(clean).find()) {
                score += 30;
                reasons.add("Punycode domain — possible homograph attack");
            }
            if (DIGIT_SUBSTITUTION.matcher(clean).find()) {
                score += 25;
                reasons.add("Typosquatting pattern detected");
            }
            if (EXCESSIVE_SUBDOMAINS.matcher(clean).find() && !isTrusted) {
                score += 20;
                reasons.add("Excessive subdomains — possible spoofing");
            }
            if (HEX_ENCODED.matcher(clean).find()) {
                score += 15;
                reasons.add("Hex-encoded characters — obfuscation attempt");
            }
            if (FREE_HOST_ABUSE.matcher(clean).find() && !isTrusted) {
                score += 15;
                reasons.add("Free host commonly abused for phishing");
            }
            if (URL_SHORTENERS.stream().anyMatch(clean::contains)) {
                score += 15;
                reasons.add("URL shortener hides true destination");
            }
            if (SUSPICIOUS_TLDS.stream().anyMatch(clean::endsWith) && !isTrusted) {
                score += 15;
                reasons.add("Suspicious top-level domain");
            }
            if (!isTrusted) {
                int hits = 0;
                for (String kw : PHISHING_KEYWORDS) {
                    if (clean.contains(kw)) {
                        hits++;
                        reasons.add("Phishing keyword found: \"" + kw + "\"");
                        if (hits >= 4) break;
                    }
                }
                score += Math.min(hits * 5, 20);
            }
            if (clean.length() > 100) {
                score += 10;
                reasons.add("Unusually long URL");
            }
            if (!clean.startsWith("https://")) {
                score += 10;
                reasons.add("No HTTPS — unencrypted or suspicious scheme");
            }
            String domain = extractDomain(clean);
            if (domain.chars().filter(c -> c == '-').count() >= 3) {
                score += 10;
                reasons.add("Multiple hyphens in domain");
            }
        }

        // ── EMAIL RULES ──
        if (isEmail) {

            if (SUSPICIOUS_EMAIL_DOMAIN.matcher(clean).find()) {
                score += 20;
                reasons.add("Free email provider — not typical for official mail");
            }
            if (SUSPICIOUS_ATTACHMENT.matcher(clean).find()) {
                score += 25;
                reasons.add("Suspicious attachment extension");
            }
            int hits = 0;
            for (String kw : PHISHING_KEYWORDS) {
                if (clean.contains(kw)) {
                    hits++;
                    reasons.add("Phishing keyword in email: \"" + kw + "\"");
                    if (hits >= 4) break;
                }
            }
            score += Math.min(hits * 5, 20);

            String localPart = clean.split("@")[0];
            long digits = localPart.chars().filter(Character::isDigit).count();
            if (localPart.length() > 0 && (double) digits / localPart.length() > 0.5) {
                score += 10;
                reasons.add("Email local part is mostly digits");
            }
            if (SUSPICIOUS_TLDS.stream().anyMatch(clean::contains)) {
                score += 15;
                reasons.add("Suspicious TLD in email domain");
            }
        }

        // Cap at 100
        score = Math.min(score, 100);

        // Determine status
        String status, message;
        if (score >= 60) {
            status  = "DANGEROUS";
            message = "High phishing risk! Reasons: " + String.join("; ", reasons) + ".";
        } else if (score >= 30) {
            status  = "SUSPICIOUS";
            message = "Moderate risk — treat with caution. Reasons: " + String.join("; ", reasons) + ".";
        } else {
            status  = "SAFE";
            message = reasons.isEmpty()
                    ? "No phishing indicators found. Looks clean."
                    : "Low risk. Minor flags: " + String.join("; ", reasons) + ".";
        }

        // Save to DB
        ScanHistory history = new ScanHistory();
        history.setInputText(input);
        history.setRiskPercentage(score);
        history.setStatus(status);
        history.setScanDate(LocalDateTime.now());
        repository.save(history);

        return new ScanResult(status, score, message);
    }

    private String extractDomain(String url) {
        try {
            return url.replaceFirst("https?://", "").split("/")[0].split("\\?")[0];
        } catch (Exception e) {
            return url;
        }
    }
}