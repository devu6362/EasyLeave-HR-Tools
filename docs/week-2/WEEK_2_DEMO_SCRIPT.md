# Week 2 Demonstration Script — EasyLeave HR Tools

**Milestone:** Week 2 — Leave Types Configurable + Balance Calculated Correctly  
**Duration:** ~5–6 minutes  
**URL:** `http://127.0.0.1:5173/` (Local Demo Mode when MySQL is offline)

> **Honesty Note:** Clearly tell the evaluator at the start whether the demo is running in **Local Demo Mode** (`localStorage`) or connected to a live MySQL 8 database.

---

## Walkthrough Steps

### 1. Role-Based Access Check (`0:00 – 0:45`)
- Ensure the top-bar role switcher is set to **Employee** (*Aarav Sharma*).
- Click **HR Administration** → **Leave Types**.
- Show the amber **HR Admin Authorization Required** banner and confirm **Add / Edit / Deactivate** buttons are disabled.

### 2. Add a New Leave Type (`0:45 – 1:45`)
- Switch top-bar role to **HR Admin** (*Meera Deshmukh*).
- In the **Add Leave Type** form, enter:
  - Name: `Bereavement Leave`
  - Code: `BL`
  - Annual Quota: `5`
  - Carry Forward: `0`
  - Description: `Paid compassionate leave for immediate family loss.`
- Click **Save Leave Type**.
- Confirm the new card appears immediately with **Active** and **Paid** badges and a success toast fires.

### 3. Edit & Validation Check (`1:45 – 2:45`)
- Click **Edit** on `Bereavement Leave`, change **Annual Quota** to `6` and **Carry Forward** to `1`, and click **Update Leave Type**.
- Confirm card updates to `6d/yr` and `1d` carry-forward.
- Enter Name `Invalid Leave`, Code `IVL`, Annual Quota `-4` and submit.
- Confirm the inline red validation error appears: `Annual quota must be a non-negative number (0 or higher).`

### 4. Activate / Deactivate & Employee Dropdown (`2:45 – 3:45`)
- Click **Deactivate** on `Bereavement Leave`.
- Switch to **Employee** → **Leave Management** and open the **Leave Type** dropdown — confirm `Bereavement Leave` is hidden.
- Switch back to **HR Admin** → **Leave Types** → click **Activate** on `Bereavement Leave`.
- Return to **Employee** → **Leave Management** — confirm `Bereavement Leave (6 days available)` now appears in the dropdown!

### 5. Balance Before Approval (`3:45 – 4:15`)
- Open **Employee Dashboard** as *Aarav Sharma*.
- Note `Annual Leave`: **Quota `16`**, **Used `6`**, **Available `10`**, even though `LR-1042` (`3` days) is currently **Pending** (proving pending requests do not reduce available balance).

### 6. Approval Deduction & Rejection Safety (`4:15 – 5:15`)
- Switch to **Manager** (*Priya Nair*) → **Manager Dashboard**.
- **Approve** `LR-1042` (*Aarav Sharma*, Annual Leave, `3d`).
- **Reject** `LR-1044` (*Rohan Kulkarni*, Sick Leave, `1d`) with a brief review comment.
- Open the **Reviewed** tab and confirm *Rohan Kulkarni*'s Sick Leave balance remained unchanged (`SL: 4d` out of `6d`).

### 7. Persistence After Page Refresh (`5:15 – 5:45`)
- Switch back to **Employee** (*Aarav Sharma*) → **Employee Dashboard**.
- Press **F5 / Refresh**.
- Confirm `Annual Leave` still shows **Used `9 days`**, **`7 left`**, **Quota `16 days`**!
- Briefly open **Progress Dashboard** → **Week 2** tab to show the updated honest task statuses.
