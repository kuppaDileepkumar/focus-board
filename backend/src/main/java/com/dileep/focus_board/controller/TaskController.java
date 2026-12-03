package com.dileep.focus_board.controller;

import com.dileep.focus_board.model.Task;
import com.dileep.focus_board.repository.TaskRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:3000",
    "https://focus-board-py6t.vercel.app"
}) // Allows Vite & CRA frontends
public class TaskController {

    private final TaskRepository taskRepository;

    public TaskController(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    // GET all tasks (used by useTasksApi loadTasks)
    @GetMapping
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }
     @GetMapping("/search")
     public List<Task> searchTasks(@RequestParam String q) {
        return taskRepository.findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(q, q);
}

    // GET single task by ID
    @GetMapping("/{id}")
    public ResponseEntity<Task> getTaskById(@PathVariable String id) {
        return taskRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // POST create a new task (used by useTasksApi createTask)
    @PostMapping
    public Task createTask(@RequestBody Task task) {
        if (task.getCategory() == null || task.getCategory().isBlank()) {
            task.setCategory("General");
        }
        if (task.getStatus() == null || task.getStatus().isBlank()) {
            task.setStatus("Not started");
        }
        if (task.getPriority() == null || task.getPriority().isBlank()) {
            task.setPriority("Medium");
        }
        return taskRepository.save(task);
    }

    // PUT update an existing task (used by useTasksApi updateTask & onComplete toggle)
    @PutMapping("/{id}")
    public ResponseEntity<Task> updateTask(@PathVariable String id, @RequestBody Task updatedTask) {
        return taskRepository.findById(id)
                .map(task -> {
                    task.setTitle(updatedTask.getTitle());
                    task.setDescription(updatedTask.getDescription());
                    task.setCategory(updatedTask.getCategory());
                    task.setStatus(updatedTask.getStatus());
                    task.setPriority(updatedTask.getPriority());
                    task.setDueDate(updatedTask.getDueDate());
                    return ResponseEntity.ok(taskRepository.save(task));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE a task (used by useTasksApi deleteTask)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable String id) {
        if (!taskRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        taskRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
