package com.devtrack.service;

import com.devtrack.model.*;
import com.devtrack.repository.ActivityRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ActivityService {
    private final ActivityRepository activities;
    public ActivityService(ActivityRepository activities) { this.activities = activities; }
    public void log(String message, AppUser user) { activities.save(new ActivityLog(message, user)); }
    public List<ActivityLog> recent(String email) { return activities.findTop20ByUserEmailOrderByCreatedAtDesc(email); }
}
