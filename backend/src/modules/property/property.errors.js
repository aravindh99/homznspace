import AppError from '../../shared/appError.js';

export class PropertyNotFoundError extends AppError {
  constructor(propertyId) {
    super(`Property with ID ${propertyId} not found`, 404);
    this.name = 'PropertyNotFoundError';
  }
}

export class PropertyValidationError extends AppError {
  constructor(validationErrors) {
    super('Property validation failed', 400);
    this.name = 'PropertyValidationError';
    this.validationErrors = validationErrors;
  }
}

export class UnauthorizedPropertyAccessError extends AppError {
  constructor(message = 'You do not have permission to access this property') {
    super(message, 403);
    this.name = 'UnauthorizedPropertyAccessError';
  }
}

export class PropertyImageError extends AppError {
  constructor(message = 'Property image operation failed') {
    super(message, 400);
    this.name = 'PropertyImageError';
  }
}

