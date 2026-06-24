package com.interview.platform.repository;

import com.interview.platform.model.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    List<Schedule> findByUser_UserIdOrderByScheduledTimeAsc(Long userId);
}
