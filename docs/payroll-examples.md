# Payroll Worked Examples (Exact Integer-Paise Specification)

*Governing rules: `HRMS_MVP_Master_Roadmap_v2.0.md` Section 7.5 & Section 15, plus Project Owner decision `OQ-12` (2026-12-29, Option A).*

All monetary values are computed in **integer paise** (`BigInt`) using **symmetric round half up** (`roundHalfUpDiv(n, d)`: increment magnitude when `2 × (|n| mod d) >= d`). No floating-point arithmetic is used anywhere.

`net_pay = gross − total_deductions + reimbursements_added`

---

## Example 1 — Mid-Month Joiner (April 2026, 30 calendar days)

- **Joining date:** `2026-04-16` (`date_of_exit = null`)
- **Scope:** `2026-04-16` to `2026-04-30` → **`days_in_scope = 15`** (`calendar_days = 30`)
- **Attendance inside scope:** `11 × PRESENT`, `2 × WEEKOFF`, `1 × HOLIDAY`, `1 × ABSENT` → **`paid_days = 14.00`**, **`lop_days = 1.00`**
- **Monthly salary structure (paise):**
  - `basic` = `₹ 30,000.00` = `3,000,000`
  - `hra` = `₹ 15,000.00` = `1,500,000`
  - `other_allowances[Special]` = `₹ 5,000.00` = `500,000`
  - Monthly earnings total = `5,000,000` (`₹ 50,000.00`)
  - HR-entered deductions: `pf = 180,000`, `esi = 0`, `pt = 20,000`, `tds = 100,000` → **`total_deductions = 300,000`** (`₹ 3,000.00`)
- **Proration (`paid_days / 30`):**
  - `basic` = `round_half_up(3,000,000 × 14 / 30)` = **`1,400,000`** (`₹ 14,000.00`)
  - `hra` = `round_half_up(1,500,000 × 14 / 30)` = **`700,000`** (`₹ 7,000.00`)
  - `Special` = `round_half_up(500,000 × 14 / 30)` = `round_half_up(233,333.333...)` = **`233,333`** (`₹ 2,333.33`)
- **Totals:**
  - `gross` = `1,400,000 + 700,000 + 233,333` = **`2,333,333`** (`₹ 23,333.33`)
  - `total_deductions` = **`300,000`** (`₹ 3,000.00`)
  - `reimbursements_added` = **`0`**
  - **`net_pay`** = `2,333,333 − 300,000 + 0` = **`2,033,333`** (`₹ 20,333.33`)

---

## Example 2 — Leaver Deactivated After Last Working Day (April 2026, 30 calendar days)

- **Joining date:** `2025-01-01`, **`date_of_exit = 2026-04-20`**, `status = INACTIVE`
- **Rule:** Still **included** in April 2026 run regardless of `status = INACTIVE` or `deleted_at`.
- **Scope:** `2026-04-01` to `2026-04-20` → **`days_in_scope = 20`** (`calendar_days = 30`)
- **Attendance inside scope:** `17 × PRESENT`, `3 × WEEKOFF` → **`paid_days = 20.00`**, **`lop_days = 0.00`**
- **Monthly salary structure (paise):** `basic = 2,500,000`, `hra = 1,000,000`, `other = 500,000` (total `4,000,000`); `pf = 180,000`, `pt = 20,000` (`total_deductions = 200,000`).
- **Proration (`20 / 30`):**
  - `basic` = `round_half_up(2,500,000 × 20 / 30)` = `round_half_up(1,666,666.666...)` = **`1,666,667`**
  - `hra` = `round_half_up(1,000,000 × 20 / 30)` = `round_half_up(666,666.666...)` = **`666,667`**
  - `other` = `round_half_up(500,000 × 20 / 30)` = `round_half_up(333,333.333...)` = **`333,333`**
- **Totals:**
  - `gross` = `1,666,667 + 666,667 + 333,333` = **`2,666,667`** (`₹ 26,666.67`)
  - `total_deductions` = **`200,000`** (`₹ 2,000.00`)
  - **`net_pay`** = **`2,466,667`** (`₹ 24,666.67`)

---

## Example 3 — Half-Day Attendance + Approved Paid Half-Day Leave (March 2026, 31 calendar days)

- Full month employee (`days_in_scope = 31`, `calendar_days = 31`).
- On `2026-03-10`: attendance is `HALF_DAY` (`0.50`) AND employee has approved `CASUAL` (paid) `HALF_DAY` leave (`+0.50`) → combined day fraction = **`1.00`** (capped at `1.00`).
- On `2026-03-11`: attendance is `HALF_DAY` (`0.50`) with NO leave → **`0.50`**.
- Remaining 29 days are full paid (`PRESENT`/`WEEKOFF`/`HOLIDAY`).
- **`paid_days = 30.50`**, **`lop_days = 0.50`**.
- Salary: `basic = 3,100,000`, `hra = 0`, `deductions = 0`.
- `basic` = `round_half_up(3,100,000 × 3050 / 3100)` = **`3,050,000`** (`₹ 30,500.00`).
- **`net_pay = 3,050,000`** (`₹ 30,500.00`).

---

## Example 4 — Unpaid Leave (`LOP`) (March 2026, 31 calendar days)

- Full month employee (`days_in_scope = 31`, `calendar_days = 31`).
- `27 × PRESENT/WEEKOFF/HOLIDAY` + `4 × LEAVE (LOP, is_paid = false)`.
- **`paid_days = 27.00`**, **`lop_days = 4.00`**.
- Salary: `basic = 3,100,000`, `hra = 1,550,000`, `pf = 180,000`, `pt = 20,000`.
- `basic` = `round_half_up(3,100,000 × 27 / 31)` = **`2,700,000`**
- `hra` = `round_half_up(1,550,000 × 27 / 31)` = **`1,350,000`**
- `gross` = **`4,050,000`** (`₹ 40,500.00`)
- `total_deductions` = **`200,000`** (`₹ 2,000.00`)
- **`net_pay`** = **`3,850,000`** (`₹ 38,500.00`).

---

## Example 5 — Post-Lock `PAID_DAYS` Carry-Forward Adjustment (`OQ-12` Option A)

- **Source run:** April 2026 (`LOCKED`), `source calendar_days = 30`, source `salary_snapshot` monthly earnings = `basic 3,000,000 + hra 1,500,000 + special 500,000 = 5,000,000` (`₹ 50,000.00`).
- **Correction discovered after April lock:** `+1.00` paid day (`paid_days_delta = +1.00`). Employee also got a raise in May 2026 to `₹ 60,000.00` (`6,000,000`), `calendar_days = 31`.
- **Option A valuation (source snapshot, NOT May salary):**
  - `amount` = `round_half_up((5,000,000 × 100) / (30 × 100))` = `round_half_up(166,666.666...)` = **`+166,667`** (`₹ 1,666.67`).
- **May 2026 target run (full month, `paid_days = 31.00` unchanged!):**
  - May prorated earnings = `6,000,000`
  - Post-lock `PAID_DAYS` adjustment = **`+166,667`**
  - `adjustments_total` = **`+166,667`**
  - `gross` = `6,000,000 + 166,667` = **`6,166,667`** (`₹ 61,666.67`)
  - Deductions = `200,000`
  - **`net_pay`** = `6,166,667 − 200,000` = **`5,966,667`** (`₹ 59,666.67`).
- Negative example (`paid_days_delta = -0.50` from same April snapshot):
  - `amount` = `round_half_up((5,000,000 × -50) / (30 × 100))` = `round_half_up(-83,333.333...)` = **`-83,333`** (`-₹ 833.33`).
  - Reduces target `gross` by `83,333` paise; target `paid_days` remains `31.00`.

---

## Example 6 — Reimbursement Attached at Payroll Lock

- `add_reimbursement_to_payroll = true`.
- Employee has `gross = 4,050,000`, `total_deductions = 200,000`, and one `APPROVED` reimbursement claim with `total_approved = 125,000` (`₹ 1,250.00`), `payroll_item_id = NULL`.
- At lock: claim attaches to `payroll_item_id`, `reimbursements_added = 125,000`.
- **`net_pay`** = `4,050,000 − 200,000 + 125,000` = **`3,975,000`** (`₹ 39,750.00`).
- Payout sheet amount = `3,975,000` paise (`39750.00`). Manual mark-paid on the claim returns `409 CONFLICT`. Marking the payroll item `PAID` marks the claim `PAID`.
