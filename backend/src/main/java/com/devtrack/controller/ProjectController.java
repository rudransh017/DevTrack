package com.devtrack.controller;

import com.devtrack.model.*;
import com.devtrack.repository.*;
import com.devtrack.service.ActivityService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {
    private final ProjectRepository projects;
    private final UserRepository users;
    private final TaskRepository tasks;
    private final ActivityService activity;

    public ProjectController(ProjectRepository projects, UserRepository users,
                             TaskRepository tasks, ActivityService activity) {
        this.projects = projects; this.users = users; this.tasks = tasks; this.activity = activity;
    }
    public record ProjectRequest(@NotBlank String name, String description, LocalDate deadline, String status) {}
    public record ProjectView(Long id, String name, String description, LocalDate deadline,
                              String status, long taskCount, long completedCount) {}
    private ProjectView view(Project p) {
        var list = tasks.findAllByProjectIdAndProjectOwnerEmailOrderByCreatedAtDesc(p.getId(), p.getOwner().getEmail());
        return new ProjectView(p.getId(), p.getName(), p.getDescription(), p.getDeadline(), p.getStatus(),
            list.size(), list.stream().filter(t -> "DONE".equals(t.getStatus())).count());
    }
    @GetMapping
    public List<ProjectView> all(java.security.Principal principal) {
        return projects.findAllByOwnerEmailOrderByCreatedAtDesc(principal.getName()).stream().map(this::view).toList();
    }
    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody ProjectRequest req, java.security.Principal principal) {
        AppUser owner = users.findByEmail(principal.getName()).orElseThrow();
        Project p = new Project(); p.setName(req.name()); p.setDescription(req.description());
        p.setDeadline(req.deadline()); p.setStatus(req.status() == null ? "ACTIVE" : req.status()); p.setOwner(owner);
        p = projects.save(p); activity.log("Created project: " + p.getName(), owner);
        return ResponseEntity.status(HttpStatus.CREATED).body(view(p));
    }
    @GetMapping("/{id}")
    public ResponseEntity<?> get(@PathVariable Long id, java.security.Principal principal) {
        return projects.findByIdAndOwnerEmail(id, principal.getName())
            .<ResponseEntity<?>>map(p -> ResponseEntity.ok(view(p)))
            .orElseGet(() -> ResponseEntity.notFound().build());
    }
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @Valid @RequestBody ProjectRequest req,
                                    java.security.Principal principal) {
        return projects.findByIdAndOwnerEmail(id, principal.getName()).<ResponseEntity<?>>map(p -> {
            p.setName(req.name()); p.setDescription(req.description()); p.setDeadline(req.deadline());
            if (req.status() != null) p.setStatus(req.status());
            return ResponseEntity.ok(view(projects.save(p)));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id, java.security.Principal principal) {
        return projects.findByIdAndOwnerEmail(id, principal.getName()).<ResponseEntity<?>>map(p -> {
            projects.delete(p); activity.log("Deleted project: " + p.getName(),
                users.findByEmail(principal.getName()).orElseThrow());
            return ResponseEntity.noContent().build();
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
