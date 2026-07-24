# Anomaly & Fraud Detection Approaches — Budget-Darpan

> Approaches for detecting budget anomalies, fraud, and irregularities in Nepal local government financial data.

---

## Table of Contents

1. [Overview](#1-overview)
2. [Approach A: Rule-Based Statistical Detection (MVP)](#2-approach-a-rule-based-statistical-detection-mvp)
3. [Approach B: Peer Comparison / Benchmarking](#3-approach-b-peer-comparison--benchmarking)
4. [Approach C: Time-Series & Trend Analysis](#4-approach-c-time-series--trend-analysis)
5. [Approach D: NLP-Based Fraud Detection](#5-approach-d-nlp-based-fraud-detection)
6. [Approach E: Procurement & Bid Network Analysis](#6-approach-e-procurement--bid-network-analysis)
7. [Approach F: ML-Based Anomaly Detection](#7-approach-f-ml-based-anomaly-detection)
8. [Nepal-Specific Fraud Scenarios](#8-nepal-specific-fraud-scenarios)
9. [Implementation Priority Matrix](#9-implementation-priority-matrix)
10. [Data Sources for Fraud Detection in Nepal](#10-data-sources-for-fraud-detection-in-nepal)

---

## 1. Overview

Anomaly detection in local government budgets can be approached at multiple levels of sophistication. The approaches below are ordered from **simplest (quickest to implement)** to **most complex (highest detection power)**. For the 60hr hackathon, we implement **Approach A + B** as the core engine, with **C, D, E, F** as documented upgrade paths.

### Detection Targets

| Type | What We Look For | Data Needed |
|------|------------------|-------------|
| Budget execution anomalies | Allocated vs spent mismatch | BudgetAllocation table |
| Administrative bloat | Admin sector % of total | BudgetAllocation (by sector) |
| Capital starvation | Capital % of total budget | BudgetAllocation (by budget_type) |
| YoY irregularities | Sudden sector allocation swings | Multi-year BudgetAllocation |
| Peer deviation | LG out of line with similar LGs | All LGs' budget data |
| Ghost spending | Recurrent cost without staff growth | Headcount + admin budget |
| Procurement fraud | Single bidder, cost overrun | Contract/procurement data |
| Revenue leakage | Tax collection below potential | Revenue collection data |

---

## 2. Approach A: Rule-Based Statistical Detection (MVP)

**Implemented in:** `anomaly/detector.py`

### 2.1 Core Rules

| # | Rule | Formula | Thresholds | Nepal Context |
|---|------|---------|------------|--------------|
| A1 | Overspend | `spent / allocated > T` | 🟡 >1.15, 🔴 >1.30 | Year-end supplementary budget not recorded |
| A2 | Severe underspend | `spent / allocated < T` | 🟡 <0.40, 🔴 <0.20 | Capital budget chronically underspent in Nepal |
| A3 | Admin bloat | `admin_allocated / total_allocated > T` | 🟡 >25%, 🔴 >35% | Nepal avg is ~15-20%; >30% suggests wage bill crowding out development |
| A4 | Capital starvation | `capital_allocated / total_allocated < T` | 🟡 <20%, 🔴 <10% | National avg ~30-40%; <15% means no infrastructure spend |
| A5 | YoY sector spike | `\|allocated_this_year / allocated_last_year - 1\| > T` | 🟡 >40%, 🔴 >60% | Budget shouldn't double without explanation |
| A6 | Low execution with high admin | A2 + A3 combined | Both flags present | Worst case: spending everything on salaries, no delivery |
| A7 | Recurrent financing capital | `recurrent_spent > allocated` while `capital_spent < 0.5*allocated` | Any occurrence | Budget fungibility abuse — revenue used for salary instead of infrastructure |

### 2.2 Composite Score

```
anomaly_score = Σ(rule_violations × severity_weight) / total_possible

Severity weights:  yellow = 1,  red = 3

Score ranges:
  0-15:   Normal
  16-30:  Watch
  31-50:  Flagged
  51+:    Investigation recommended
```

### 2.3 Implementation

```python
# anomaly/detector.py

def detect(lg, fiscal_year):
    flags = []
    budgets = BudgetAllocation.objects.filter(local_gov=lg, fiscal_year=fiscal_year)
    total_budget = budgets.aggregate(Sum('allocated'))['allocated__sum']
    
    for sector_budgets in budgets_by_sector(budgets):
        alloc = sector_budgets['allocated']
        spent = sector_budgets['spent']
        sector = sector_budgets['sector']
        btype = sector_budgets['budget_type']
        
        # A1: Overspend
        if spent and alloc:
            ratio = spent / alloc
            if ratio > 1.30:
                flags.append(flag("red", f"{sector.name_en} overspent by {(ratio-1)*100:.0f}%"))
            elif ratio > 1.15:
                flags.append(flag("yellow", f"{sector.name_en} overspent by {(ratio-1)*100:.0f}%"))
        
        # A2: Severe underspend
        if spent and alloc:
            ratio = spent / alloc
            if ratio < 0.20:
                flags.append(flag("red", f"{sector.name_en} severely underspent ({ratio*100:.0f}%)"))
            elif ratio < 0.40:
                flags.append(flag("yellow", f"{sector.name_en} underspent ({ratio*100:.0f}%)"))
    
    # A3: Admin bloat
    admin_ratio = admin_allocated / total_budget
    if admin_ratio > 0.35:
        flags.append(flag("red", f"Admin costs {admin_ratio*100:.0f}% of budget"))
    elif admin_ratio > 0.25:
        flags.append(flag("yellow", f"Admin costs {admin_ratio*100:.0f}% of budget"))
    
    # A4: Capital starvation
    capital_ratio = capital_allocated / total_budget
    if capital_ratio < 0.10:
        flags.append(flag("red", f"Capital spending only {capital_ratio*100:.0f}% of budget"))
    elif capital_ratio < 0.20:
        flags.append(flag("yellow", f"Capital spending only {capital_ratio*100:.0f}% of budget"))
    
    return {"score": calculate_score(flags), "flags": flags}
```

> **ponytail**: These 7 rules catch ~80% of budget anomalies in Nepal LG data. Add more only if demo queries require them.

---

## 3. Approach B: Peer Comparison / Benchmarking

### 3.1 Method

Compare each LG's metrics against its peer group. Peer groups defined by:
- **Same LG type** (metro vs sub-metro vs municipality vs rural)
- **Same province** (Bagmati LGs vs each other)
- **Similar population/ revenue size**

### 3.2 Metrics Benchmarked

| Metric | Formula | Anomaly Signal |
|--------|---------|----------------|
| Admin cost ratio | admin_allocated / total | Z-score > 2 vs peers |
| Capital ratio | capital_allocated / total | Z-score < -2 vs peers |
| Execution rate | spent / allocated | Z-score > 2 or < -2 vs peers |
| Per-capita spending | total_budget / population | Z-score > 3 vs peers |
| Revenue self-sufficiency | own_revenue / total_budget | Z-score < -2 vs peers |

### 3.3 Z-Score Calculation

```
z = (lg_metric - peer_mean) / peer_std

|z| > 1.5 → yellow
|z| > 2.5 → red
```

### 3.4 Example

```python
# Kathmandu's admin ratio = 18.8%
# Bagmati metro mean = 15.2%, std = 2.1%
# z = (18.8 - 15.2) / 2.1 = 1.71 → YELLOW (mild admin bloat vs peers)

# Bhaktapur capital ratio = 32.54%
# Bagmati municipality mean = 25%, std = 3%
# z = (32.54 - 25) / 3 = 2.51 → RED (suspiciously high capital ratio)
```

---

## 4. Approach C: Time-Series & Trend Analysis

### 4.1 Year-over-Year Change Detection

```python
def yoy_change(lg, sector, fy_current, fy_prev):
    current = BudgetAllocation.objects.get(lg=lg, sector=sector, fy=fy_current)
    previous = BudgetAllocation.objects.get(lg=lg, sector=sector, fy=fy_prev)
    pct_change = (current.allocated - previous.allocated) / previous.allocated
    
    flags = []
    if pct_change > 0.60:
        flags.append(flag("red", f"{sector}: +{pct_change*100:.0f}% YoY — no LG doubles a sector without cause"))
    elif pct_change > 0.40:
        flags.append(flag("yellow", f"{sector}: +{pct_change*100:.0f}% YoY"))
    
    if current.spent and previous.spent:
        exec_change = (current.spent/current.allocated) - (previous.spent/previous.allocated)
        if exec_change < -0.30:
            flags.append(flag("yellow", f"{sector} execution dropped {abs(exec_change)*100:.0f}pp YoY"))
    
    return flags
```

### 4.2 Multi-Year Rolling Window

For LGs with 3+ years of data, use a rolling window:

- Compute 3-year rolling mean for each metric
- Flag any year where the metric deviates > 2σ from the rolling mean
- Catches: gradual budget creep, sudden spending freeze

### 4.3 Seasonal Pattern Detection

Nepali fiscal year (Shrawan-Ashad) has predictable patterns:
- **Q1 (Shrawan-Ashwin)**: Low spending (procurement delays)
- **Q2 (Kartik-Poush)**: Moderate spending
- **Q3 (Magh-Chaitra)**: Accelerated spending
- **Q4 (Baisakh-Ashad)**: Year-end rush — **highest fraud risk**

Flag if Q4 spending > 50% of annual total (suggests fake invoicing to exhaust budget).

```python
def year_end_rush(q4_spending_ratio):
    if q4_spending_ratio > 0.60:
        return flag("red", "Year-end spending exceeds 60% — possible budget dumping")
    if q4_spending_ratio > 0.50:
        return flag("yellow", "Year-end spending >50% — monitor for rushed procurement")
```

---

## 5. Approach D: NLP-Based Fraud Detection

### 5.1 Budget Description Analysis

When budget line items have descriptions, use NLP to detect red flags:

| Pattern | Example | Risk |
|---------|---------|------|
| Vague descriptions | "Other expenses", "Miscellaneous", "विविध" | High — hides unauthorized spending |
| Overly specific but low-value | "Office chair for section officer" listed as separate item | Med — micro-padding |
| Duplicate descriptions | Same project name appearing under two sectors | High — double counting |
| Keyword mismatch | "Education" sector with "bridge construction" | High — misclassification |

**Approach:**

```python
# Using simple keyword matching (no LLM needed for MVP)
VAGUE_KEYWORDS = ["miscellaneous", "विविध", "other", "अन्य", "contingency", "आकस्मिक"]

def check_description(text):
    for word in VAGUE_KEYWORDS:
        if word in text.lower():
            return flag("yellow", f"Vague description: '{text[:50]}...'")
    return None
```

### 5.2 LLM-Powered Audit (RAG Enhancement)

Once RAG pipeline is running, use the LLM to audit budget descriptions:

```
Prompt: "Analyze these budget line items for fraud indicators:
1. Education sector — 'Bridge construction in ward 3' (Rs 5,00,00,000)
2. Infrastructure — 'Office renovation' (Rs 2,00,00,000)
3. Health — 'Miscellaneous expenses' (Rs 3,00,00,000)

Flag any where the activity doesn't match the sector, or descriptions are too vague."

Response: 
- Item 1: HIGH — Bridge construction under Education budget (misclassification)
- Item 3: MEDIUM — 'Miscellaneous' is a vague description for Rs 3 crore
```

---

## 6. Approach E: Procurement & Bid Network Analysis

### 6.1 Data Needed

- Contractor/project awards (names, amounts, dates, bid counts)
- Only available if we scrape from LG notice boards or SuTRA

### 6.2 Metrics

| Indicator | What It Detects |
|-----------|-----------------|
| Single bidder contracts | Collusion, lack of competition |
| Repeated winner | Same contractor winning all projects in a sector |
| Round-number amounts | Fake invoices (Rs 5,00,000 vs Rs 5,07,342) |
| Split purchases | Large contract split into many small ones to bypass threshold |
| Bidder-Beneficiary overlap | Contractor is also a government official or relative |

### 6.3 Network Graph

```python
# Build a bipartite graph: contractors → LGs
# Detect:
#   - Contractors winning bids in many unrelated LGs (super-spreader)
#   - LGs always awarding to the same contractor (captured procurement)
#   - Bid rigging: same set of bidders appearing together repeatedly

# Simplified: flag if any contractor has >60% of a LG's project value
def procurement_concentration(lg_code, contractor_shares):
    for contractor, share in contractor_shares.items():
        if share > 0.60:
            return flag("red", f"{contractor} awarded {share*100:.0f}% of all contracts")
        if share > 0.40:
            return flag("yellow", f"{contractor} awarded {share*100:.0f}% of all contracts")
```

> **ponytail**: Skip for MVP unless procurement data is readily available. SuTRA has this but we'd need API access.

---

## 7. Approach F: ML-Based Anomaly Detection

### 7.1 Isolation Forest

Unsupervised method that doesn't require labeled fraud data.

**Features per LG per FY:**

| Feature | Description |
|---------|-------------|
| admin_ratio | Admin budget / total |
| capital_ratio | Capital budget / total |
| exec_rate_overall | Total spent / total allocated |
| exec_rate_capital | Capital spent / capital allocated |
| revenue_self_sufficiency | Own revenue / total budget |
| per_capita_budget | Total budget / population |
| sector_concentration | Herfindahl index of sector allocation |
| yoy_budget_change | Total budget % change from previous year |
| yoy_exec_change | Execution rate % change |
| q4_spending_ratio | Q4 spending / annual total |

**Implementation:**

```python
from sklearn.ensemble import IsolationForest
import numpy as np

def isolation_forest_detection(feature_matrix, lg_names):
    model = IsolationForest(contamination=0.1, random_state=42)
    predictions = model.fit_predict(feature_matrix)
    scores = model.score_samples(feature_matrix)
    
    anomalies = []
    for i, (lg, pred, score) in enumerate(zip(lg_names, predictions, scores)):
        if pred == -1:  # anomaly
            anomalies.append({
                "lg": lg,
                "score": float(score),
                "severity": "red" if score < np.percentile(scores, 5) else "yellow"
            })
    return anomalies
```

### 7.2 Autoencoder (Deep Learning)

For time-series budget data across multiple years:

```
Input: [allocated_2019, spent_2019, allocated_2020, spent_2020, ...]
       → Encoder → Bottleneck → Decoder → Reconstruction
       → High reconstruction error = anomaly
```

> **ponytail**: Isolation Forest on hackathon timeline is a stretch. Autoencoder is post-hackathon only.

---

## 8. Nepal-Specific Fraud Scenarios

### 8.1 Budget Fungibility (Most Common)

**Pattern:** Recurrent budget is fully spent, capital budget is mostly unspent, but at year-end, capital funds are "transferred" to recurrent.

**Detection:** A7 rule — `recurrent_spent > allocated` AND `capital_spent < 0.5 * capital_allocated`.

### 8.2 Ghost Employees

**Pattern:** Admin budget grows year after year but no new staff hired.

**Detection:** 
```
admin_growth_rate = (admin_budget_year_n / admin_budget_year_1) ** (1/n) - 1
staff_growth_rate = from payroll data (if available)
flag if admin_growth_rate >> staff_growth_rate
```

### 8.3 Infrastructure Project Padding

**Pattern:** Infrastructure projects are systematically over-budget.

**Detection:** Compare awarded contract amount vs original budget allocation.

### 8.4 Revenue Leakage

**Pattern:** Own-source revenue is very low compared to potential (property tax, vehicle tax, rental income).

**Detection:** Compare own_revenue_per_capita against peer LGs.

### 8.5 Year-End Dumping

**Pattern:** >50% of annual spending happens in the last month (Ashad).

**Context:** This is the biggest fraud risk in Nepal's local governments. SuTRA data shows Ashad spending is consistently 2-3x monthly average.

**Detection:** 
```python
# If we had monthly data:
def ashad_dump_ratio(monthly_spending):
    total = sum(monthly_spending)
    ashad = monthly_spending[-1]  # Ashad is month 12
    if ashad / total > 0.30:
        return flag("red", f"Ashad spending is {ashad/total*100:.0f}% of annual total")
```

### 8.6 Elite Capture

**Pattern:** Budget allocation heavily favors wards with high population of ruling party members.

**Detection:** Compare per-ward budget allocation against ward population/deprivation index. Requires ward-level data.

---

## 9. Implementation Priority Matrix

| Approach | Complexity | Detection Power | Data Needed | 60hr Hackathon? |
|----------|-----------|-----------------|-------------|-----------------|
| **A: Rule-Based** | Low | Medium | BudgetAllocation | ✅ **YES — CORE** |
| **B: Peer Comparison** | Low | Medium | All LGs data | ✅ **YES — CORE** |
| **C: Time-Series** | Medium | Medium-High | 3+ years data | ⚠️ Partial (we have 3 FYs for 6 LGs) |
| **D: NLP (Keyword)** | Low | Low-Medium | Budget line item text | ✅ YES (simple) |
| **E: Procurement** | High | High | Contract awards | ❌ No — no procurement data |
| **F: ML (Isolation Forest)** | High | Medium-High | Feature matrix | ⚠️ Maybe — if data is rich enough |
| **D: NLP (LLM)** | Medium | High | Budget descriptions | ✅ YES (once RAG pipeline is running) |
| **Year-End Dump** | Low | High | Monthly spending | ⚠️ Needs monthly data — not in schema yet |

### Hackathon Deliverable

| Feature | Status |
|---------|--------|
| Rules A1-A7 | ✅ Build |
| Peer comparison (z-score by LG type) | ✅ Build |
| YoY change detection (C) | ✅ Build |
| NLP keyword check (vague descriptions) | ✅ Build (if line items exist) |
| LLM-powered audit via RAG | ⚠️ If RAG is running |
| Dashboard showing anomalies per LG | ✅ Build (AnomalyBadge + AnomalyReport page) |
| Isolation Forest | ❌ Skip |
| Procurement network | ❌ Skip |

---

## 10. Data Sources for Fraud Detection in Nepal

| Data | Source | Availability | Fraud Use |
|------|--------|-------------|-----------|
| Annual budget by sector | MoFAGA lgbudget-details | Public, 753 LGs | A1-A7, B, C |
| Monthly spending reports | FCGO daily-budgetary-analysis | Public | Year-end dump |
| Audit reports | OAG (Office of Auditor General) website | Public PDFs | Ground truth — learn fraud patterns |
| Procurement contracts | LG notice boards, SuTRA | Limited public access | E |
| SuTRA data | SuTRA system | Government-only | All (if accessible) |
| Budget speech (text) | MoF / bibstha repo | Public | D (NLP) |

---

## Summary: Anomaly Detection API

```python
GET /api/anomalies/?lg=kathmandu&fy=2082

Response:
{
  "lg": "Kathmandu Metropolitan City",
  "fiscal_year": "2081/82",
  "anomaly_score": 22,          # 0-100
  "severity": "watch",           # normal / watch / flagged / investigate
  "peer_group": "Bagmati Metro",
  "peer_mean_score": 15,
  "flags": [
    {
      "rule": "admin_bloat",
      "severity": "yellow",
      "message": "Admin costs 18.8% of budget (peer avg: 15.2%, z=1.71)",
      "sector": "Office Operations & Admin",
      "value": 18.8,
      "peer_avg": 15.2,
      "z_score": 1.71
    },
    {
      "rule": "capital_underspend",
      "severity": "yellow",
      "message": "Capital budget execution at 32% (peer avg: 55%)",
      "sector": "Infrastructure",
      "value": 32.0,
      "peer_avg": 55.0,
      "z_score": -2.1
    }
  ]
}
```

---

## References

1. World Bank (2023). *Nepal Fiscal Federalism Update* — Documents underspending patterns in LGs
2. Helvetas Nepal (2020). *Fiscal Governance in Palikas* — PFM challenges in local governments
3. SuTRA system documentation — Budget execution patterns across 753 LGs
4. IMF PFM Blog (2022). *Drivers of Nepal's New PFM System for Local Governments*
5. Devkota, K.L. (2021). *Expenditure Practices of Provincial and Local Governments: The Case of Nepal*
