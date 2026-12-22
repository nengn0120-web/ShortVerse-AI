package com.shortverse;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.shortverse.mapper")
public class ShortVerseApplication {

    public static void main(String[] args) {
        SpringApplication.run(ShortVerseApplication.class, args);
    }
}
