# Error Handling Guide - CropTrace360

## Common Errors and Solutions

### 1. Login Error: "Invalid credentials" (401)

**Error Message:**
```
Invalid email or password
```

**Cause:**
- Incorrect email address
- Incorrect password
- Account not yet created
- Account pending approval

**Solutions:**
1. **Double-check your credentials**
   - Verify email is spelled correctly
   - Check for extra spaces
   - Ensure Caps Lock is off

2. **Check your account status**
   - Click the Settings icon (⚙️) in the login page
   - View System Diagnostics to see all registered users
   - Verify your email appears in the user list
   - Check if your status is "active" or "pending"

3. **If you just registered:**
   - Wait for admin approval
   - Contact your system administrator
   - Admin must approve your registration before you can log in

4. **Password issues:**
   - If you forgot your password, contact your administrator
   - Passwords are case-sensitive
   - Make sure you're using the correct password

---

### 2. Warehouse Creation Error: "Email already registered" (400)

**Error Message:**
```
Email already registered
This email address is already registered. Please use a different email.
```

**Cause:**
- The email address you're trying to use for a new warehouse is already in use
- Could be used by another warehouse you created
- Could be used by another user in the system

**Solutions:**

#### Option 1: Use a Different Email Address
Each warehouse MUST have a unique email address. Try:
- `warehouse1@yourcompany.com`
- `warehouse-north@yourcompany.com`
- `central-warehouse@yourcompany.com`

#### Option 2: Check Your Existing Warehouses
1. Go to Warehouse Manager Dashboard
2. Click "My Warehouses" tab
3. Review your existing warehouses
4. Check if you already created this warehouse
5. If the warehouse exists, you don't need to create it again

#### Option 3: Check for Typos
- Make sure you didn't accidentally use the same email twice
- The system shows a red warning if the email is already used by your warehouses

**Prevention:**
- The form now shows a warning ⚠️ if you enter an email already used by your warehouses
- Always check the "My Warehouses" tab before creating a new warehouse
- Keep track of warehouse emails (e.g., use a naming convention)

---

## Error Prevention Tips

### For Warehouse Managers

✅ **Best Practices:**
1. **Before creating a warehouse:**
   - Click "Refresh" on the "My Warehouses" tab
   - Review your existing warehouses
   - Plan unique email addresses for each warehouse

2. **Email naming conventions:**
   ```
   warehouse-[location]@company.com
   wh-[city]-[number]@company.com
   [name]-warehouse@company.com
   ```

3. **Required fields:**
   - All fields marked with * are required
   - Email must be valid format (user@domain.com)
   - Password must be at least 8 characters
   - Capacity must be a positive number

### For All Users

✅ **Login Best Practices:**
1. Save your password securely
2. Use "Remember Me" for trusted devices
3. If you have login issues, check System Diagnostics first
4. Contact admin if account status is "pending"

✅ **Account Security:**
1. Never share your credentials
2. Use strong passwords (8+ characters)
3. Change password if compromised
4. Log out when using shared computers

---

## System Diagnostics

### How to Access Diagnostics

1. Go to the login page
2. Click the Settings icon (⚙️) in the top-right corner
3. View:
   - Total registered users
   - All user emails and roles
   - Account statuses
   - System health checks

### What to Check

- ✅ **Your email appears in the user list**
- ✅ **Your status is "active" (not "pending")**
- ✅ **Your role is correct**
- ✅ **No duplicate emails**

---

## Error Messages Reference

| Error Code | Message | Meaning | Action |
|------------|---------|---------|--------|
| 401 | Invalid credentials | Wrong email/password | Check credentials or account status |
| 400 | Email already registered | Duplicate email in system | Use different email address |
| 400 | Warehouse name already exists | Duplicate warehouse name | Use different warehouse name |
| 403 | Account inactive | Account not approved | Wait for admin approval |
| 500 | Server error | System issue | Contact administrator |

---

## Visual Error Indicators

### In the Warehouse Creation Form

🔴 **Red Border on Email Field:**
- Means the email is already used by one of your warehouses
- You cannot submit the form with a duplicate email
- Change the email to a unique address

⚠️ **Warning Message:**
```
This email is already used by one of your warehouses
```

ℹ️ **Blue Information Box:**
- Shows how many warehouses you currently have
- Reminds you that each warehouse needs a unique email

---

## Getting Help

### Self-Service Options
1. Check this error guide
2. Use System Diagnostics
3. Review "My Warehouses" tab
4. Check field validation messages

### Contact Support
If errors persist:
1. Note the exact error message
2. Take a screenshot if possible
3. Contact your system administrator
4. Provide your email and role

---

## Recent Improvements

### Warehouse Creation (Latest Update)

✅ **Better error messages** - Clear descriptions and suggestions  
✅ **Duplicate email detection** - Shows warning before submission  
✅ **Visual indicators** - Red borders for invalid fields  
✅ **Helpful information boxes** - Reminders about requirements  
✅ **Improved error handling** - Specific error messages for different issues  

### Login System

✅ **Enhanced error feedback** - Better guidance for login issues  
✅ **System diagnostics** - Quick access to troubleshooting tools  
✅ **Helpful suggestions** - Action buttons in error messages  
✅ **Status checking** - Easy way to verify account status  

---

## Quick Troubleshooting Checklist

### Login Issues
- [ ] Email spelled correctly (no spaces)
- [ ] Password is correct (case-sensitive)
- [ ] Caps Lock is off
- [ ] Account status is "active" (check Diagnostics)
- [ ] Admin has approved registration
- [ ] Using correct role/email combination

### Warehouse Creation Issues
- [ ] Email is unique (not already used)
- [ ] All required fields filled
- [ ] Email format is valid
- [ ] Password is 8+ characters
- [ ] Capacity is a positive number
- [ ] Warehouse name is unique for your account
- [ ] Not creating duplicate warehouse

---

## Contact Information

**For Technical Support:**
- Check System Diagnostics first
- Contact your system administrator
- Provide error message and screenshots

**For Account Issues:**
- Contact admin for approval
- Verify registration was submitted
- Check spam folder for notifications

---

*Last Updated: November 2024*
*Version: 2.0*
