package com.dileep.focus_board.repository;

import com.dileep.focus_board.model.Task;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;

public interface TaskRepository extends MongoRepository<Task, String> {

    List<Task> findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String q, String q2);
    
}
