import { z } from 'zod';

// =========================================================
// 1. Authentication Schemas
// =========================================================

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid work email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters long'),
});

export const registerSchema = z
  .object({
    first_name: z
      .string()
      .min(1, 'First name is required')
      .max(50, 'First name is too long'),
    last_name: z
      .string()
      .min(1, 'Last name is required')
      .max(50, 'Last name is too long'),
    email: z
      .string()
      .min(1, 'Work email is required')
      .email('Please enter a valid work email address'),
    role: z.enum(['DATA_STEWARD', 'DATA_ENGINEER', 'ADMIN'], {
      errorMap: () => ({ message: 'Please select a valid team role' }),
    }),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[^a-zA-Z0-9]/, 'Password must contain at least one special character'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// =========================================================
// 2. DataHub & Dataset Validation
// =========================================================

/**
 * Validates DataHub Dataset Uniform Resource Names (URNs).
 * Format: urn:li:dataset:(urn:li:dataPlatform:<platform>,<dataset_name>,<env>)
 */
export const datahubUrnRegex = /^urn:li:dataset:\(urn:li:dataPlatform:[a-zA-Z0-9_-]+,[a-zA-Z0-9_.-]+,(PROD|DEV|STAGING)\)$/;

export const validateDataHubUrn = (urn: string): boolean => {
  if (!urn) return false;
  return datahubUrnRegex.test(urn.trim());
};

export const datasetUrnSchema = z
  .string()
  .min(1, 'Target Dataset URN is required')
  .refine(
    (urn) => validateDataHubUrn(urn),
    {
      message: 'Invalid DataHub URN structure. Example: urn:li:dataset:(urn:li:dataPlatform:postgres,orders,PROD)',
    }
  );

// =========================================================
// 3. Incident Trigger & Remediation Schemas
// =========================================================

export const triggerIncidentSchema = z.object({
  target_urn: datasetUrnSchema,
  incident_type: z.enum(['SCHEMA_DRIFT', 'PIPELINE_FAILURE', 'DATA_QUALITY', 'NULL_POINTER'], {
    errorMap: () => ({ message: 'Please select a valid incident classification' }),
  }),
  severity: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'], {
    errorMap: () => ({ message: 'Please select a valid severity level' }),
  }),
  incident_description: z
    .string()
    .min(10, 'Please provide a detailed description (at least 10 characters)')
    .max(2000, 'Description cannot exceed 2000 characters'),
  auto_execute: z.boolean().default(false),
});

export const hitlApprovalSchema = z.object({
  incident_id: z.string().uuid('Invalid incident ID format'),
  is_approved: z.boolean(),
  modified_sql: z
    .string()
    .optional()
    .refine((val) => !val || val.trim().length > 0, {
      message: 'Remediation SQL cannot be empty if provided',
    }),
  feedback_notes: z
    .string()
    .max(500, 'Feedback notes cannot exceed 500 characters')
    .optional(),
});

export const hitlRejectionSchema = z.object({
  incident_id: z.string().uuid('Invalid incident ID format'),
  rejection_reason: z
    .string()
    .min(5, 'Please provide a reason for rejecting the generated fix (min 5 characters)')
    .max(1000, 'Rejection reason cannot exceed 1000 characters'),
});

// =========================================================
// 4. Helper Type Inferences
// =========================================================

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type TriggerIncidentInput = z.infer<typeof triggerIncidentSchema>;
export type HITLApprovalInput = z.infer<typeof hitlApprovalSchema>;
export type HITLRejectionInput = z.infer<typeof hitlRejectionSchema>;