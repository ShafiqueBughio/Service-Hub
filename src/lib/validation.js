import * as yup from "yup";

export const loginSchema = yup.object({
  email: yup
    .string()
    .email("Enter a valid email")
    .required("Email is required"),

  password: yup
    .string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

export const signUpSchema = yup.object({
  email: yup
    .string()
    .email("Enter a valid email")
    .required("Email is required"),

  password: yup.string()
    .required("Password is required")
    .min(8, "Password must be at least 8 characters")
    .matches(
      /^(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      "Password must contain at least one special character (@ $ ! % * ? &)"
    ),

  confirmPassword: yup.string()
    .required("Confirm password is required")
    .oneOf([yup.ref("password")], "Passwords do not match"),
});

export const createProfileSchema = yup.object({
  profileImage: yup.mixed().required('Profile image is required'),
  firstName: yup.string().required("First name is required"),
  lastName: yup.string().required("Last name is required"),
  address: yup.string().required("Address is required"),
  city: yup.string().required("City is required"),
  state: yup.string().required("State is required"),
  gender: yup.string().oneOf(['male', 'female', 'other']).required("Please select your gender"),
  email: yup.string().email("Enter a valid email").required("Email is required"),
});

export const contractorStep2Schema = yup.object({
  about: yup.string().required('Please write something about yourself'),

  experiences: yup.array().of(
    yup.object({
      company: yup.string().required('Company is required'),
      jobType: yup.string().required('Job type is required'),
      designation: yup.string().required('Designation is required'),
      startYear: yup
        .number()
        .typeError('Enter a valid year')
        .min(1950, 'Year too old')
        .max(new Date().getFullYear(), 'Cannot be future year')
        .required('Start year is required'),
      endYear: yup
        .number()
        .typeError('Enter a valid year')
        .min(yup.ref('startYear'), 'End year must be after start year')
        .max(new Date().getFullYear() + 1, 'Invalid year')
        .nullable(),
    })
  ).min(1, 'Add at least one experience'),

  serviceAreas: yup
    .array()
    .of(
      yup.object({
        address: yup.string().required('Service area address is required'),
        lat: yup.number().nullable(),
        lng: yup.number().nullable(),
      })
    )
    .min(1, 'Add at least one service area')
    .required('Service area is required'),

  services: yup
    .array()
    .of(yup.string())
    .min(1, 'Add at least one service'),

  portfolioImages: yup
    .array()
    .min(1, 'Please upload at least one portfolio image')
    .required('Portfolio images are required'),
});

const isIdentityFile = (value) =>
  value instanceof File ||
  value instanceof Blob ||
  typeof value === "string" ||
  value?.file instanceof File;

export const identityVerificationSchema = yup.object({
  cnic_front: yup
    .mixed()
    .required("CNIC front is required")
    .test("cnic-front-file", "CNIC front is required", isIdentityFile),
  cnic_back: yup
    .mixed()
    .required("CNIC back is required")
    .test("cnic-back-file", "CNIC back is required", isIdentityFile),
  selfie: yup
    .mixed()
    .required("Live selfie is required")
    .test("selfie-file", "Live selfie is required", isIdentityFile),
});


export const forgotPasswordSchema = yup.object({
  email: yup
    .string()
    .email("Enter a valid email")
    .required("Email is required"),
});

export const resetPasswordSchema = yup.object({
  password: yup.string()
    .required("Password is required")
    .min(8, "Password must be at least 8 characters")
    .matches(
      /^(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      "Password must contain at least one special character (@ $ ! % * ? &)"
    ),
  confirmPassword: yup.string()
    .required("Confirm password is required")
    .oneOf([yup.ref("password")], "Passwords do not match"),
});

export const changePasswordSchema = yup.object({
  old_password: yup.string()
    .required("Existing password is required"),

  password: yup.string()
    .required("New password is required")
    .min(8, "Password must be at least 8 characters")
    .matches(
      /^(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      "Must contain at least one special character (@ $ ! % * ? &)"
    ),

  confirmPassword: yup.string()
    .required("Please confirm your new password")
    .oneOf([yup.ref("password")], "Passwords do not match"),
});

//Set Password Schema
export const setPasswordSchema = yup.object({
  password: yup.string()
    .required("New password is required")
    .min(8, "Password must be at least 8 characters")
    .matches(
      /^(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      "Must contain at least one special character (@ $ ! % * ? &)"
    ),

  confirmPassword: yup.string()
    .required("Please confirm your new password")
    .oneOf([yup.ref("password")], "Passwords do not match"),
});


export const editUserProfileSchema = yup.object({
  first_name:    yup.string().required('First name is required'),
  last_name:     yup.string().required('Last name is required'),
  address:       yup.string().required('Address is required'),
  city:          yup.string().required('City is required'),
  state:         yup.string().required('State is required'),
  contact_phone: yup.string().optional(),
  email:         yup.string().email('Enter a valid email').required('Email is required'),
  gender:        yup.string().oneOf(['MALE', 'FEMALE', 'OTHER']).required('Gender is required'),
});

export const editContractorProfileSchema = yup.object({
  first_name:    yup.string().required('First name is required'),
  last_name:     yup.string().required('Last name is required'),
  address:       yup.string().required('Address is required'),
  city:          yup.string().required('City is required'),
  state:         yup.string().required('State is required'),
  contact_phone: yup.string().optional(),
  email:         yup.string().email('Enter a valid email').required('Email is required'),
  gender:        yup.string().oneOf(['MALE', 'FEMALE', 'OTHER']).required('Gender is required'),
  about:         yup.string().optional(),
  experiences:   yup.array().of(yup.object({
    company:     yup.string().optional(),
    designation: yup.string().optional(),
    job_type:    yup.string().optional(),
    start_year:  yup.string().optional(),
    end_year:    yup.string().optional(),
  })).optional(),
});

export const createJobSchema = yup.object({
  job_type:             yup.string().oneOf(['REGULAR', 'LIVE']).required('Job type is required'),
  title:                yup.string().trim().min(5).max(100).required('Project title is required'),
  description:          yup.string().trim().min(10).required('Description is required'),
  expire_days:          yup.number().oneOf([1, 3, 5, 7], 'Select a valid expiry').required('Expiry is required'),
  min_budget:           yup.number().typeError('Enter a valid number').min(0, 'Must be ≥ 0').required('Min budget is required'),
  max_budget:           yup.number().typeError('Enter a valid number').min(0, 'Must be ≥ 0').required('Max budget is required'),
  timeline:             yup.string().trim().max(500).optional(),
  location: yup
    .object({
      loc: yup.string().required('Location is required'),
      latitude: yup.string().required(),
      longitude: yup.string().required(),
    })
    .nullable()
    .optional(),
  provider_preferences: yup.array().of(yup.string().trim()).optional().default([]),
  attachments : yup.array().optional()
});

export const requestServiceSchema = yup.object({
  title:                yup.string().trim().min(5).max(100).required('Project title is required'),
  description:          yup.string().trim().min(10).required('Description is required'),
  min_budget:           yup.number().typeError('Enter a valid number').min(0, 'Must be ≥ 0').required('Min budget is required'),
  max_budget:           yup.number().typeError('Enter a valid number').min(0, 'Must be ≥ 0').required('Max budget is required'),
  timeline:             yup.string().trim().max(500).optional(),
  expire_days:          yup.number().oneOf([1, 3, 5, 7], 'Select a valid expiry').required('Expiry is required'),
  location: yup
    .object({
      loc: yup.string().required('Location is required'),
      latitude: yup.string().required(),
      longitude: yup.string().required(),
    })
    .nullable()
    .optional(),
  attachments : yup.array().optional()
});

export const reportIssueSchema = yup.object({
  Subject : yup.string().required("Subject is required").max(100,"Subject must be maximum of 100 characters"),

  Description : yup.string().required("Please add some description of the issue"),

  Attachment : yup
    .array()
    .min(1, 'Please upload at least one Attachment')
    .required('Attachment images are required'),
})


export const placeYourBidSchema = yup.object({
  quote_price: yup
    .number()
    .transform((value, originalValue) =>
      originalValue === "" ? undefined : value
    )
    .typeError("Please enter a valid quote price")
    .required("Quote price is required")
    .positive("Quote price must be greater than 0"),

  timeline_estimate: yup
    .string()
    .trim()
    .required("Timeline estimate is required")
    .max(100, "Timeline cannot exceed 100 characters"),

  notes: yup
    .string()
    .max(1000, "Notes cannot exceed 1000 characters")
    .nullable(),

  proposal_documents: yup
    .array()
    .of(yup.mixed())
    .default([]),
});


//reject bid schema 
export const rejectBidSchema = yup.object({
  reason: yup
    .string()
    .required('Please select a reason'),
  custom_reason: yup
    .string()
    .when('reason', {
      is: 'Other',
      then: (s) => s.trim().min(1, 'Please describe the reason').required('Please describe the reason'),
      otherwise: (s) => s.optional(),
    }),
});


export const acceptBidSchema = yup.object({
  final_quote_price: yup
    .number()
    .typeError('Enter a valid price')
    .min(0, 'Price must be ≥ 0')
    .optional()
    .nullable(),
  final_timeline_estimate: yup
    .string()
    .trim()
    .max(255, 'Timeline too long')
    .optional(),
});

export const giveReviewSchema = yup.object({
  rating: yup
    .number()
    .typeError('Please select a rating')
    .min(1, 'Please select at least 1 star')
    .max(5, 'Maximum 5 stars')
    .required('Rating is required'),
  review_text: yup
    .string()
    .trim()
    .max(2000, 'Review too long')
    .optional(),
});


export const cardSchema = yup.object({
  card_number:  yup.string().required('Card number is required'),
  card_holder:  yup.string().required('Card holder name is required'),
  expiry:       yup.string().required('Expiry is required'),
  cvc:          yup.number().required('CVC is required'),
});
