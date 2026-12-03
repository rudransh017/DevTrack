package com.devtrack.repository;
import com.devtrack.model.TaskItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface TaskRepository extends JpaRepository<TaskItem, Long> {
    List<TaskItem> findAllByProjectIdAndProjectOwnerEmailOrderByCreatedAtDesc(Long projectId, String email);
    Optional<TaskItem> findByIdAndProjectOwnerEmail(Long id, String email);
    long countByProjectOwnerEmail(String email);
    long countByProjectOwnerEmailAndStatus(String email, String status);
}
