package com.roboshop.catalogue.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

/**
 * MongoDB configuration.
 * Enables auditing and applies connection settings from application.yml.
 */
@Configuration
@EnableMongoAuditing
public class MongoConfig {
}
