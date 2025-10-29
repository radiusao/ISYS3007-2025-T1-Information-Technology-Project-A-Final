import { describe, it, expect } from '@jest/globals';
import * as mapMarkerValidation from '../mapMarkerValidation.js';
import * as tenantValidation from '../tenantValidation.js';
import * as eventValidation from '../eventValidation.js';
import * as userValidation from '../userValidation.js';

describe('Validation Schemas', () => {
  describe('MapMarker Validation', () => {
    it('should validate valid map marker creation data', () => {
      const validData = {
        tenantId: '550e8400-e29b-41d4-a716-446655440000',
        icon: 'marker-icon',
        latitude: -28.635784,
        longitude: 153.553559,
        tooltipDirection: 'bottom',
        active: true
      };

      const { error, value } = mapMarkerValidation.createMapMarkerSchema.body.validate(validData);
      expect(error).toBeUndefined();
      expect(value).toMatchObject(validData);
    });

    it('should reject invalid coordinates', () => {
      const invalidData = {
        tenantId: '550e8400-e29b-41d4-a716-446655440000',
        latitude: 91, // Invalid: > 90
        longitude: 181 // Invalid: > 180
      };

      const { error } = mapMarkerValidation.createMapMarkerSchema.body.validate(invalidData);
      expect(error).toBeDefined();
      expect(error.details).toHaveLength(2);
    });

    it('should reject XSS attempts in icon field', () => {
      const xssData = {
        tenantId: '550e8400-e29b-41d4-a716-446655440000',
        icon: '<script>alert("XSS")</script>'
      };

      const { error } = mapMarkerValidation.createMapMarkerSchema.body.validate(xssData);
      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('pattern');
    });
  });

  describe('User Validation', () => {
    it('should validate strong passwords', () => {
      const validData = {
        username: 'testuser123',
        password: 'StrongP@ssw0rd!',
        name: 'Test User',
        email: 'test@example.com'
      };

      const { error, value } = userValidation.registerUserSchema.body.validate(validData);
      expect(error).toBeUndefined();
      expect(value.email).toBe('test@example.com'); // Should be lowercase
    });

    it('should reject weak passwords', () => {
      const weakPasswordData = {
        username: 'testuser123',
        password: 'weakpass', // No uppercase, numbers, or special chars
        name: 'Test User',
        email: 'test@example.com'
      };

      const { error } = userValidation.registerUserSchema.body.validate(weakPasswordData);
      expect(error).toBeDefined();
      expect(error.details[0].path).toContain('password');
    });

    it('should validate password confirmation', () => {
      const mismatchData = {
        currentPassword: 'OldP@ssw0rd!',
        newPassword: 'NewP@ssw0rd!',
        confirmPassword: 'DifferentP@ssw0rd!'
      };

      const { error } = userValidation.changePasswordSchema.body.validate(mismatchData);
      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('Passwords do not match');
    });
  });

  describe('Event Validation', () => {
    it('should validate event with all required fields', () => {
      const validEvent = {
        title: 'Summer Festival',
        date: '2024-07-15',
        hourStart: '10:00',
        hourEnd: '18:00',
        emoji: '🎉',
        img: 'https://example.com/image.jpg',
        url: 'summer-festival-2024',
        category: 'Festival',
        description: 'A fun summer festival for all ages',
        price: '$25'
      };

      const { error, value } = eventValidation.createEventSchema.body.validate(validEvent);
      expect(error).toBeUndefined();
      expect(value.ticketsAvailable).toBe(true); // Default value
    });

    it('should reject invalid time format', () => {
      const invalidTime = {
        title: 'Event',
        date: '2024-07-15',
        hourStart: '25:00', // Invalid hour
        hourEnd: '18:00',
        emoji: '🎉',
        img: 'https://example.com/image.jpg',
        url: 'event',
        category: 'Festival',
        description: 'Description',
        price: '$25'
      };

      const { error } = eventValidation.createEventSchema.body.validate(invalidTime);
      expect(error).toBeDefined();
      expect(error.details[0].path).toContain('hourStart');
    });
  });

  describe('Sanitization', () => {
    it('should strip unknown fields', () => {
      const dataWithExtra = {
        tenantName: 'Test Tenant',
        tenantLogo: 'https://example.com/logo.png',
        category: 'Restaurant',
        location: 'Main Street',
        website: 'https://example.com',
        description: 'A test tenant',
        backgroundImage: 'https://example.com/bg.jpg',
        url: 'test-tenant',
        // Extra fields that should be stripped
        maliciousField: '<script>alert("XSS")</script>',
        unknownField: 'should be removed'
      };

      const { error, value } = tenantValidation.createTenantSchema.body.validate(dataWithExtra);
      expect(error).toBeUndefined();
      expect(value.maliciousField).toBeUndefined();
      expect(value.unknownField).toBeUndefined();
    });
  });

  describe('SQL Injection Prevention', () => {
    it('should reject SQL injection attempts in search queries', () => {
      const sqlInjection = {
        search: "'; DROP TABLE users; --"
      };

      const { error } = tenantValidation.filterTenantsSchema.query.validate(sqlInjection);
      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('pattern');
    });
  });

  describe('Path Traversal Prevention', () => {
    it('should reject path traversal attempts', () => {
      const pathTraversal = {
        url: '../../../etc/passwd'
      };

      const { error } = eventValidation.getEventByUrlSchema.params.validate(pathTraversal);
      expect(error).toBeDefined();
    });
  });
}); 