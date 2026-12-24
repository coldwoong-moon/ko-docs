<!-- 원문: https://docs.ragas.io/en/stable/howtos/applications/align-llm-as-judge/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 심사자로서의 LLM을 정렬하는 방법

이 안내서에서는 Ragas를 사용해 심사자로서의 LLM(LLM-as-judge) 지표를 체계적으로 평가하고 인간 전문가의 판단에 맞게 정렬(align)하는 방법을 알아봅니다.

- 심사자 정렬을 위한 재사용 가능한 평가 파이프라인을 만듭니다
- 심사자와 사람 레이블 사이의 불일치 패턴을 분석합니다
- 전문가의 결정과 더 잘 맞도록 심사자 프롬프트를 반복 개선합니다

## 왜 LLM 심사자를 먼저 정렬해야 하나요?

평가 실험을 실행하기 전에 LLM 심사자를 특정 사용 사례에 맞게 정렬하는 것이 중요합니다. 잘못 정렬된 심사자는 엉뚱한 방향을 가리키는 나침반과 같아서, 그 안내를 바탕으로 개선할수록 목표에서 더 멀어집니다. 심사자를 전문가의 판단에 맞추면 실제로 중요한 것을 개선하고 있음을 보장할 수 있습니다. 이 정렬 단계는 신뢰할 수 있는 평가의 토대입니다.

!!! tip "진짜 가치: 데이터를 들여다보는 것"
    정렬된 LLM 심사자를 만드는 것도 유용하지만, 진정한 비즈니스 가치는 데이터를 체계적으로 분석하고 실패 패턴을 이해하는 데서 나옵니다. 심사자 정렬 과정은 엣지 케이스를 깊이 살펴보고, 평가 기준을 명확히 하고, 응답을 좋거나 나쁘게 만드는 요인에 대한 통찰을 찾아내도록 만듭니다. 심사자를 분석의 대체물이 아니라 분석을 확장해 주는 도구로 생각하세요.

## 환경 설정하기

애플리케이션을 만드는 대신 평가 과정을 이해하는 데 집중할 수 있도록, 설치해서 실행할 수 있는 간단한 모듈을 만들어 두었습니다.

```bash
uv pip install "ragas[examples]"
export OPENAI_API_KEY="your-api-key-here"
```

!!! note "전체 코드"
    심사자 정렬 평가 파이프라인의 전체 코드는 [여기](https://github.com/vibrantlabsai/ragas/tree/main/examples/ragas_examples/judge_alignment)에서 볼 수 있습니다.

## 데이터셋 이해하기

비즈니스 질문에 대한 LLM 응답에 전문가가 주석을 단 예시가 들어 있는 [EvalsBench 데이터셋](https://github.com/vibrantlabsai/EvalsBench/blob/main/data/benchmark_df.csv)을 사용합니다. 각 행에는 다음이 포함됩니다.

- `question`: 원래 던진 질문
- `grading_notes`: 좋은 응답이 다루어야 할 핵심 사항
- `response`: LLM이 생성한 응답
- `target`: 인간 전문가의 이진 판단(pass/fail)

**데이터셋 다운로드하기:**

```bash
# Create datasets folder and download the dataset
mkdir -p datasets
curl -o datasets/benchmark_df.csv https://raw.githubusercontent.com/vibrantlabsai/EvalsBench/main/data/benchmark_df.csv
```

**데이터셋을 불러와 살펴보기:**

```python
import pandas as pd
from ragas import Dataset


def load_dataset(csv_path: str = None) -> Dataset:
    """Load annotated dataset with human judgments.

    Expected columns: question, grading_notes, response, target (pass/fail)
    """
    path = csv_path or "datasets/benchmark_df.csv"
    df = pd.read_csv(path)

    dataset = Dataset(name="llm_judge_alignment", backend="local/csv")

    for _, row in df.iterrows():
        dataset.append(
            {
                "question": row["question"],
                "grading_notes": row["grading_notes"],
                "response": row["response"],
                "target": (row["target"]),
            }
        )

    return dataset


# Load the dataset
dataset = load_dataset()
print(f"Dataset loaded with {len(dataset)} samples")
```

**데이터셋의 샘플 행:**

| question | grading_notes | response | target |
|----------|---------------|----------|---------|
| What are the key methods for determining the pre-money valuation of a tech startup before a Series A investment round, and how do they differ? | DCF method: !future cash flows!, requires projections; Comp. analysis: similar co. multiples; VC method: rev x multiple - post-$; *Founder's share matter*; strategic buyers pay more. | Determining the pre-money valuation of a tech startup before a Series A investment round is a critical step... (covers DCF, comparable analysis, VC method) | pass |
| What key metrics and strategies should a startup prioritize to effectively manage and reduce churn rate in a subscription-based business model? | Churn:! monitor monthly, <5% ideal. *Retention strategies*: engage users, improve onboarding. CAC & LTV: balance 3:1+. Feedback loops: implement early. *Customer support*: proactive & responsive, critical. | Managing and reducing churn rate in a subscription-based business model is crucial... (missing specific metrics and strategies) | fail |

데이터셋에는 같은 질문에 대한 여러 응답이 들어 있으며, 일부는 통과하고 일부는 실패합니다. 이는 심사자가 받아들일 수 있는 응답과 그렇지 않은 응답 사이의 미묘한 차이를 학습하는 데 도움이 됩니다.

!!! info "정답 이해하기"
    심사자 정렬의 품질은 전적으로 정답 레이블의 품질에 달려 있습니다. 운영 환경에서는 **주요 도메인 전문가**, 즉 사용 사례에서 판단이 가장 중요한 사람(예: 정신 건강 AI에는 심리학자, 법률 AI에는 변호사, 지원 챗봇에는 고객 서비스 책임자)을 참여시키세요. 그 전문가의 일관된 판단이 심사자가 맞춰야 할 황금 기준이 됩니다. 모든 예시에 레이블을 붙일 필요는 없으며, 대표성 있는 샘플(다양한 시나리오를 다루는 100-200개의 예시)이면 신뢰할 수 있는 정렬에 충분합니다.

## 평가 접근 방식 이해하기

이 안내서에서는 새 응답을 생성하는 대신 데이터셋에 이미 있는 응답을 평가합니다. 이 접근 방식은 평가 실행마다 재현 가능한 결과를 보장하고, 응답 생성이 아니라 심사자 정렬에 집중할 수 있게 해 줍니다.

평가 워크플로는 다음과 같습니다: **데이터셋 행(질문 + 응답) → 심사자 → 사람의 target과 비교**

## 평가 지표 정의하기

심사자 정렬에는 두 가지 지표가 필요합니다.

**주요 지표: `accuracy`(LLM 심사자)** - 응답을 평가하고 이유와 함께 pass/fail 결정을 반환합니다.

**정렬 지표: `judge_alignment`** - 심사자의 결정이 인간 전문가의 판정과 일치하는지 확인합니다.

### 심사자 지표 설정하기

채점 노트를 기준으로 응답을 평가하는 간단한 기준선 심사자 지표를 정의합니다.

```python
from ragas.metrics import DiscreteMetric

# Define the judge metric with a simple baseline prompt
accuracy_metric = DiscreteMetric(
    name="accuracy",
    prompt="Check if the response contains points mentioned from the grading notes and return 'pass' or 'fail'.\n\nResponse: {response}\nGrading Notes: {grading_notes}",
    allowed_values=["pass", "fail"],
)
```

### 정렬 지표

정렬 지표는 심사자의 결정을 사람의 판정과 비교합니다.

```python
from ragas.metrics.discrete import discrete_metric
from ragas.metrics.result import MetricResult


@discrete_metric(name="judge_alignment", allowed_values=["pass", "fail"])
def judge_alignment(judge_label: str, human_label: str) -> MetricResult:
    """Compare judge decision with human label."""
    judge = judge_label.strip().lower()
    human = human_label.strip().lower()

    if judge == human:
        return MetricResult(value="pass", reason=f"Judge={judge}; Human={human}")

    return MetricResult(value="fail", reason=f"Judge={judge}; Human={human}")
```

## 실험 함수

[실험 함수](../../concepts/experimentation.md)는 심사자로 응답을 평가하고 정렬을 측정하는 전체 평가 파이프라인을 조율합니다.

```python
from typing import Dict, Any
from ragas import experiment
from ragas.metrics import DiscreteMetric
from ragas_examples.judge_alignment import (
    judge_alignment,
)  # The metric we created above


@experiment()
async def judge_experiment(
    row: Dict[str, Any],
    accuracy_metric: DiscreteMetric,
    llm,
):
    """Run complete evaluation: Judge → Compare with human."""
    # Step 1: Get response (in production, this is where you'd call your LLM app)
    # For this evaluation, we use pre-existing responses from the dataset
    app_response = row["response"]

    # Step 2: Judge evaluates the response
    judge_score = await accuracy_metric.ascore(
        question=row["question"],
        grading_notes=row["grading_notes"],
        response=app_response,
        llm=llm,
    )

    # Step 3: Compare judge decision with human target
    alignment = judge_alignment.score(
        judge_label=judge_score.value, human_label=row["target"]
    )

    return {
        **row,
        "judge_label": judge_score.value,
        "judge_reason": judge_score.reason,
        "alignment": alignment.value,
        "alignment_reason": alignment.reason,
    }
```

## 기준선 평가 실행하기

### 평가 파이프라인을 실행하고 결과 수집하기

```python
import os
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas_examples.judge_alignment import load_dataset

# Load dataset
dataset = load_dataset()
print(f"Dataset loaded with {len(dataset)} samples")

# Initialize LLM client
openai_client = AsyncOpenAI(api_key=os.environ.get("OPENAI_API_KEY"))
llm = llm_factory("gpt-4o-mini", client=openai_client)

# Run the experiment
results = await judge_experiment.arun(
    dataset,
    name="judge_baseline_v1_gpt-4o-mini",
    accuracy_metric=accuracy_metric,
    llm=llm,
)

# Calculate alignment rate
passed = sum(1 for r in results if r["alignment"] == "pass")
total = len(results)
print(f"✅ Baseline alignment: {passed}/{total} passed ({passed / total:.1%})")
```

??? "📋 출력(기준선 v1)"

    ```text
    2025-10-08 22:40:00,334 - Loaded dataset with 160 samples
    2025-10-08 22:40:00,334 - Initializing LLM client with model: gpt-4o-mini
    2025-10-08 22:40:01,858 - Running baseline evaluation...
    Running experiment: 100%|████████████████████████| 160/160 [04:35<00:00,  1.72s/it]
    2025-10-08 22:44:37,149 - ✅ Baseline alignment: 121/160 passed (75.6%)
    ```

### 초기 성능 분석

평가는 모든 입력(question, grading_notes, response), 사람의 target, 추론이 포함된 심사자의 결정, 정렬 비교가 담긴 포괄적인 CSV 결과를 생성합니다.

## 오류와 실패 패턴 분석하기

기준선 평가를 실행한 뒤에는 정렬되지 않은 패턴을 분석해 심사자가 인간 전문가와 어디에서 의견이 다른지 이해할 수 있습니다.

**기준선 성능: 정렬 75.6%(160개 중 121개 올바름)**

오류 분포를 살펴보겠습니다.

??? admonition "📋 코드"

    ```python
    import pandas as pd

    # Load results
    df = pd.read_csv("experiments/judge_baseline_v1_gpt-4o-mini.csv")

    # Analyze misalignments
    false_positives = len(df[(df["judge_label"] == "pass") & (df["target"] == "fail")])
    false_negatives = len(df[(df["judge_label"] == "fail") & (df["target"] == "pass")])

    print(f"False positives (judge too lenient): {false_positives}")
    print(f"False negatives (judge too strict): {false_negatives}")
    ```

    📋 출력

    ```text
    False positives (judge too lenient): 39
    False negatives (judge too strict): 0
    ```

**핵심 관찰:** 불일치 39건(24.4%)은 모두 거짓 양성, 즉 심사자는 "pass"라고 했지만 인간 전문가는 "fail"이라고 한 경우입니다. 기준선 심사자는 너무 관대해서 채점 노트의 중요한 개념을 빠뜨린 응답을 놓칩니다.

### 샘플 실패 사례

다음은 핵심 개념이 빠진 응답을 심사자가 잘못 통과시킨 예입니다.

| 채점 노트 | 사람 레이블 | 심사자 레이블 | 빠진 내용 |
|---------------|-------------|-------------|----------------|
| `*Valuation caps*, $, post-$ val key. Liquidation prefs: 1x+ common. Anti-dilution: *full vs. weighted*. Board seats: 1-2 investor reps. ESOP: 10-20%.` | fail | pass | 응답이 모든 사항을 포괄적으로 논의하지만, 주석을 단 사람들이 미묘한 누락 때문에 fail로 표시함 |
| `*Impact on valuation*: scalability potential, dev costs, integration ease. !Open-source vs proprietary issues. !Tech debt risks. Discuss AWS/GCP/Azure...` | fail | pass | 투자 후 기업 가치(post-money valuation) 영향에 대한 구체적인 논의가 빠짐 |
| `Historical vs. forecasted rev; top-down & bottom-up methods; *traction evidence*; !unbiased assumptions; 12-24mo project...` | fail | pass | 견인력 증거(traction evidence)에 대한 명시적인 언급이 빠짐 |

**오류의 공통 패턴:**

1. 다른 개념은 다루면서 채점 노트의 **특정 개념 1-2개를 누락함**
2. **암시적 언급과 명시적 언급** - 심사자는 암시된 개념을 받아들이지만, 원하는 것은 명시적인 언급입니다
3. **축약된 용어**를 제대로 해독하지 못함(예: "mkt demand" = 시장 수요, "post-$" = 투자 후 기업 가치)
4. **중요 표시를 무시함** - `*`이나 `!`로 표시된 사항은 필수인 경우가 많습니다

## 심사자 프롬프트 개선하기

오류 분석을 바탕으로 다음을 충족하는 개선된 프롬프트를 만들어야 합니다.

1. 채점 노트에 사용된 **약어를 이해합니다**
2. **중요 표시를 인식합니다**(`*`, `!`, 구체적인 숫자)
3. 대부분이 아니라 **모든 개념**이 있을 것을 요구합니다
4. **의미상 동등한 표현을 받아들입니다**(같은 개념에 대한 다른 표현)
5. **엄격함의 균형을 맞춥니다** - 너무 관대하지도 너무 엄격하지도 않게 합니다

### 개선된 v2 프롬프트 만들기

포괄적인 평가 기준이 있는 향상된 심사자 지표를 정의합니다.

```python
from ragas.metrics import DiscreteMetric

# Define improved judge metric with enhanced evaluation criteria
accuracy_metric_v2 = DiscreteMetric(
    name="accuracy",
    prompt="""Evaluate if the response covers ALL the key concepts from the grading notes. Accept semantic equivalents but carefully check for missing concepts.

ABBREVIATION GUIDE - decode these correctly:

• Financial: val=valuation, post-$=post-money, rev=revenue, ARR/MRR=Annual/Monthly Recurring Revenue, COGS=Cost of Goods Sold, Opex=Operating Expenses, LTV=Lifetime Value, CAC=Customer Acquisition Cost
• Business: mkt=market, reg/regs=regulation/regulatory, corp gov=corporate governance, integr=integration, S&M=Sales & Marketing, R&D=Research & Development, acq=acquisition
• Technical: sys=system, elim=elimination, IP=Intellectual Property, TAM=Total Addressable Market, diff=differentiation
• Metrics: NPS=Net Promoter Score, SROI=Social Return on Investment, proj=projection, cert=certification

EVALUATION APPROACH:

Step 1 - Parse grading notes into distinct concepts:

- Separate by commas, semicolons, or line breaks
- Each item is a concept that must be verified
- Example: "*Gross Margin* >40%, CAC, LTV:CAC >3:1" = 3 concepts

Step 2 - For each concept, check if it's addressed:

- Accept semantic equivalents (e.g., "customer acquisition cost" = "CAC")
- Accept implicit coverage when it's clear (e.g., "revenue forecasting" covers "historical vs forecasted rev")
- Be flexible on exact numbers (e.g., "around 40%" acceptable for ">40%")

Step 3 - Count missing concepts:

- Missing 0 concepts = PASS
- Missing 1+ concepts = FAIL (even one genuinely missing concept should fail)
- Exception: If a long list (10+ items) has 1 very minor detail missing but all major points covered, use judgment

CRITICAL RULES:

1. Do NOT require exact wording - "market demand" = "mkt demand" = "demand analysis"

2. Markers (* or !) mean important, not mandatory exact phrases:
   - "*traction evidence*" can be satisfied by discussing metrics, growth, or validation
   - "!unbiased assumptions" can be satisfied by discussing assumption methodology

3. Numbers should be mentioned but accept approximations:
   - "$47B to $10B" can be "$47 billion dropped to around $10 billion"
   - "LTV:CAC >3:1" can be "LTV to CAC ratio of at least 3 to 1" or "3x or higher"

4. FAIL only when concepts are genuinely absent:
   - If notes mention "liquidation prefs, anti-dilution, board seats" but response only has board seats → FAIL
   - If notes mention "scalability, tech debt, IP" but response never discusses technical risks → FAIL
   - If notes mention "GDPR compliance" and response never mentions GDPR or EU regulations → FAIL

5. PASS when ALL concepts present:
   - All concepts covered, even with different wording → PASS
   - Concepts addressed implicitly when clearly implied → PASS
   - Minor phrasing differences → PASS
   - One or more concepts genuinely absent → FAIL

Response: {response}

Grading Notes: {grading_notes}

Are ALL distinct concepts from the grading notes covered in the response (accepting semantic equivalents and implicit coverage)?""",
    allowed_values=["pass", "fail"],
)
```

!!! tip "LLM을 사용해 프롬프트 최적화하기"
    오류 패턴을 명확히 식별한 뒤에는 LLM을 사용해 프롬프트를 최적화할 수 있습니다. LLM으로 오류를 식별할 수도 있지만, 정답 레이블과 맞는지 반드시 검토하세요. Cursor, Claude Code 같은 코딩 에이전트나 [DSPy](https://github.com/stanfordnlp/dspy) 같은 프레임워크를 사용해 심사자 프롬프트를 체계적으로 최적화할 수도 있습니다.

## 개선된 프롬프트로 평가 다시 실행하기

향상된 v2 프롬프트로 평가를 다시 실행합니다(기준선과 같은 설정에서 지표만 바꿉니다).

```python
# Use the same dataset and LLM setup from the baseline evaluation above
results = await judge_experiment.arun(
    dataset,
    name="judge_accuracy_v2_gpt-4o-mini",
    accuracy_metric=accuracy_metric_v2,  # ← Using improved v2 prompt
    llm=llm,
)

passed = sum(1 for r in results if r["alignment"] == "pass")
total = len(results)
print(f"✅ V2 alignment: {passed}/{total} passed ({passed / total:.1%})")
```

??? "📋 출력(개선된 v2)"

    ```text
    2025-10-08 23:42:11,650 - Loaded dataset with 160 samples
    2025-10-08 23:42:11,650 - Initializing LLM client with model: gpt-4o-mini
    2025-10-08 23:42:12,730 - Running v2 evaluation with improved prompt...
    Running experiment: 100%|██████████| 160/160 [04:39<00:00,  1.75s/it]
    2025-10-08 23:46:52,740 - ✅ V2 alignment: 139/160 passed (86.9%)
    ```

**상당한 개선입니다!** 정렬이 75.6%에서 86.9%로 높아졌습니다.

더 반복 개선해야 한다면 다음과 같이 하세요.

- 남은 오류를 분석해 패턴을 식별하세요(거짓 양성인가요, 거짓 음성인가요?)
- 레이블과 함께 추론 과정도 주석으로 남기세요. LLM 심사자를 개선할 때 도움이 되며, 이를 퓨샷 예시로 추가할 수도 있습니다.
- **더 똑똑한 모델을 사용하세요** - GPT-5나 Claude 4.5 Sonnet처럼 더 유능한 모델이 일반적으로 심사자로서 더 나은 성능을 냅니다
- **AI 어시스턴트를 활용하세요** - 이 안내서는 Cursor AI 에이전트를 사용해 실패를 분석하고 프롬프트를 반복 개선하며 만들었습니다. AI 코딩 에이전트(Cursor, Claude 등)나 [DSPy](https://github.com/stanfordnlp/dspy) 같은 프레임워크를 사용해 심사자 프롬프트를 체계적으로 최적화할 수 있습니다
- 2-3회 반복하는 동안 정렬이 정체되거나 비즈니스 기준치를 충족하면 멈추세요

## 달성한 내용

Ragas를 사용해 다음을 수행하는 체계적인 평가 파이프라인을 만들었습니다.

- 명확한 지표로 전문가 판단에 대한 심사자 정렬을 측정합니다
- 구조화된 오류 분석으로 실패 패턴을 식별합니다
- 재현 가능한 실험으로 평가 실행 전반의 개선을 추적합니다

이 정렬된 심사자는 신뢰할 수 있는 AI 평가의 토대가 됩니다. 믿을 수 있는 심사자가 있으면 지표의 개선이 품질의 실제 개선으로 이어진다는 것을 알고 RAG 파이프라인, 에이전트 워크플로, 그 밖의 어떤 LLM 애플리케이션이든 자신 있게 평가할 수 있습니다.
