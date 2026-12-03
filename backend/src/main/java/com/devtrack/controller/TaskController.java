package com.devtrack.controller;

import com.devtrack.model.*;
import com.devtrack.repository.*;
import com.devtrack.service.ActivityService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
public class TaskController {
    private final TaskRepository tasks;
    private final ProjectRepository projects;
    private final UserRepository users;
    private final ActivityService activity;

    public TaskController(TaskRepository tasks, ProjectRepository projects, UserRepository users, ActivityService activity) {
        this.tasks = tasks; this.projects = projects; this.users = users; this.activity = activity;
    }
    public record TaskRequest(@NotBlank String title, String description, String status, String priority, LocalDate dueDate) {}
    public record TaskView(Long id, String title, String description, String status, String priority,
                           LocalDate dueDate, Long projectId) {}
    private TaskView view(TaskItem t) {
        return new TaskView(t.getId(), t.getTitle(), t.getDescription(), t.getStatus(), t.getPriority(), t.getDueDate(), t.getProject().getId());
    }
    @GetMapping("/api/projects/{projectId}/tasks")
    public ResponseEntity<?> all(@PathVariable Long projectId, java.security.Principal principal) {
        if (projects.findByIdAndOwnerEmail(projectId, principal.getName()).isEmpty()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(tasks.findAllByProjectIdAndProjectOwnerEmailOrderByCreatedAtDesc(projectId, principal.getName()).stream().map(this::view).toList());
    }
    @PostMapping("/api/projects/{projectId}/tasks")
    public ResponseEntity<?> create(@PathVariable Long projectId, @Valid @RequestBody TaskRequest req, java.security.Principal principal) {
        var project = projects.findByIdAndOwnerEmail(projectId, principal.getName());
        if (project.isEmpty()) return ResponseEntity.notFound().build();
        TaskItem t = new TaskItem(); t.setTitle(req.title()); t.setDescription(req.description());
        t.setStatus(req.status() == null ? "TODO" : req.status());
        t.setPriority(req.priority() == null ? "MEDIUM" : req.priority());
        t.setDueDate(req.dueDate()); t.setProject(project.get()); t = tasks.save(t);
        activity.log("Created task: " + t.getTitle(), users.findByEmail(principal.getName()).orElseThrow());
        return ResponseEntity.status(HttpStatus.CREATED).body(view(t));
    }
    @PutMapping("/api/tasks/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @Valid @RequestBody TaskRequest req, java.security.Principal principal) {
        return tasks.findByIdAndProjectOwnerEmail(id, principal.getName()).<ResponseEntity<?>>map(t -> {
            t.setTitle(req.title()); t.setDescription(req.description());
            if (req.status() != null) t.setStatus(req.status());
            if (req.priority() != null) t.setPriority(req.priority());
            t.setDueDate(req.dueDate()); return ResponseEntity.ok(view(tasks.save(t)));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
    @DeleteMapping("/api/tasks/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id, java.security.Principal principal) {
        return tasks.findByIdAndProjectOwnerEmail(id, principal.getName()).<ResponseEntity<?>>map(t -> {
            tasks.delete(t); return ResponseEntity.noContent().build();
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
