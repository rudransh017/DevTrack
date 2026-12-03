package com.devtrack.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "activity_logs")
public class ActivityLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String message;
    private LocalDateTime createdAt = LocalDateTime.now();
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private AppUser user;

    protected ActivityLog() {}
    public ActivityLog(String message, AppUser user) { this.message = message; this.user = user; }
    public Long getId() { return id; }
    public String getMessage() { return message; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public AppUser getUser() { return user; }
}
