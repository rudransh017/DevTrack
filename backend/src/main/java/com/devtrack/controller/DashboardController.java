package com.devtrack.controller;

import com.devtrack.repository.*;
import com.devtrack.service.ActivityService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class DashboardController {
    private final ProjectRepository projects;
    private final TaskRepository tasks;
    private final ActivityService activity;
    public DashboardController(ProjectRepository projects, TaskRepository tasks, ActivityService activity) {
        this.projects = projects; this.tasks = tasks; this.activity = activity;
    }
    @GetMapping("/dashboard")
    public Map<String, Long> dashboard(java.security.Principal principal) {
        String email = principal.getName();
        return Map.of("projects", (long) projects.findAllByOwnerEmailOrderByCreatedAtDesc(email).size(),
            "tasks", tasks.countByProjectOwnerEmail(email),
            "completed", tasks.countByProjectOwnerEmailAndStatus(email, "DONE"),
            "inProgress", tasks.countByProjectOwnerEmailAndStatus(email, "IN_PROGRESS"));
    }
    @GetMapping("/activity")
    public Object recent(java.security.Principal principal) {
        return activity.recent(principal.getName()).stream()
            .map(a -> Map.of("id", a.getId(), "message", a.getMessage(), "createdAt", a.getCreatedAt())).toList();
    }
}
