package com.interview.platform.repository;

import com.interview.platform.model.Interview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, Long> {
    List<Interview> findByUser_UserId(Long userId);
    List<Interview> findByUser_UserIdOrderByInterviewDateDesc(Long userId);
}
