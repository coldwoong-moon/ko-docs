<!-- 원문: https://docs.ragas.io/en/stable/howtos/applications/iterate_prompt/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프롬프트를 평가하고 개선하는 방법

이 안내서에서는 Ragas를 사용해 프롬프트를 평가하고 반복적으로 개선하는 방법을 알아봅니다.

## 달성할 내용
- 평가의 오류 분석을 바탕으로 프롬프트를 반복 개선하기
- 프롬프트 중에서 선택하기 위한 명확한 결정 기준 수립하기
- 데이터셋을 위한 재사용 가능한 평가 파이프라인 만들기
- Ragas를 활용해 평가 파이프라인을 만드는 방법 배우기

!!! note "전체 코드"
    - 데이터셋과 스크립트는 저장소의 `examples/iterate_prompt/` 아래에 있습니다
    - 전체 코드는 [GitHub](https://github.com/vibrantlabsai/ragas/tree/main/examples/iterate_prompt)에서 볼 수 있습니다

## 작업 정의
여기서는 고객 지원 티켓 분류 작업을 다룹니다.

- 레이블(다중 레이블): `Billing`, `Account`, `ProductIssue`, `HowTo`, `Feature`, `RefundCancel`
- 우선순위(정확히 하나): `P0`, `P1`, `P2`


## 데이터셋

사용 사례를 위해 합성 데이터셋을 만들었습니다. 각 행에는 `id, text, labels, priority`가 있습니다. 데이터셋의 예제 행은 다음과 같습니다.

| id | text                                                                                                                | labels                 | priority |
|----|---------------------------------------------------------------------------------------------------------------------|------------------------|----------|
| 1  | Upgraded to Plus… bank shows two charges the same day; want the duplicate reversed.                                | Billing;RefundCancel   | P1       |
| 2  | SSO via Okta succeeds then bounces back to /login; colleagues can sign in; state mismatch; blocked from boards.    | Account;ProductIssue   | P0       |
| 3  | Need to export a board to PDF with comments and page numbers for audit; deadline next week.                         | HowTo                  | P2       |

사용 사례에 맞게 데이터셋을 사용자 지정하려면 `datasets/` 디렉터리를 만들고 직접 준비한 CSV 파일을 추가하세요. 다른 백엔드에 연결할 수도 있습니다. 자세한 내용은 [핵심 개념 - 평가 데이터셋](../../concepts/components/eval_dataset.md)을 참고하세요.

데이터셋을 만들 때는 애플리케이션에서 실제 데이터를 샘플링하는 것이 더 좋습니다. 그럴 수 없다면 LLM을 사용해 합성 데이터를 생성할 수 있습니다. 더 정확하고 복잡한 데이터를 생성할 수 있는 gpt-5 high-reasoning 같은 추론 모델을 사용하는 것이 좋습니다. 사용하는 데이터는 반드시 직접 검토하고 확인하세요.

## 데이터셋으로 프롬프트 평가하기

### 프롬프트 실행기

먼저 한 사례에 프롬프트를 실행해 모든 것이 동작하는지 테스트합니다.

??? example "전체 프롬프트 v1 보기"
    ```text
    You categorize a short customer support ticket into (a) one or more labels and (b) a single priority.
    
    Allowed labels (multi-label):
    - Billing: charges, taxes (GST/VAT), invoices, plans, credits.
    - Account: login/SSO, password reset, identity/email/account merges.
    - ProductIssue: malfunction (crash, error code, won't load, data loss, loops, outages).
    - HowTo: usage questions ("where/how do I…", "where to find…").
    - Feature: new capability or improvement request.
    - RefundCancel: cancel/terminate and/or refund requests.
    - AbuseSpam: insults/profanity/spam (not mild frustration).
    
    Priority (exactly one):
    - P0 (High): blocked from core action or money/data at risk.
    - P1 (Normal): degraded/needs timely help, not fully blocked.
    - P2 (Low): minor/info/how-to/feature.
    
    Return exactly in JSON:
    {"labels":[<labels>], "priority":"P0"|"P1"|"P2"}
    ```

```bash
cd examples/iterate_prompt
export OPENAI_API_KEY=your_openai_api_key
uv run run_prompt.py
```

이 명령은 샘플 사례에 프롬프트를 실행하고 결과를 출력합니다.

??? example "샘플 출력"
    ```
    $ uv run run_prompt.py                      

    Test ticket:
    "SSO via Okta succeeds then bounces me back to /login with no session. Colleagues can sign in. I tried clearing cookies; same result. Error in devtools: state mismatch. I'm blocked from our boards."

    Response:
    {"labels":["Account","ProductIssue"], "priority":"P0"}
    ```


### 채점을 위한 지표

일반적으로 복잡한 지표보다 단순한 지표를 사용하는 것이 더 좋습니다. 사용 사례와 관련된 지표를 사용해야 합니다. 지표에 대한 자세한 내용은 [핵심 개념 - 지표](../../concepts/metrics/index.md)에서 확인할 수 있습니다. 여기서는 두 이산 지표 `labels_exact_match`와 `priority_accuracy`를 사용합니다. 둘을 분리해 두면 서로 다른 실패 유형을 분석하고 수정하는 데 도움이 됩니다.

- `priority_accuracy`: 예측한 우선순위가 기대 우선순위와 일치하는지 확인합니다. 긴급도를 올바르게 분류하는 데 중요합니다.
- `labels_exact_match`: 예측한 레이블의 집합이 기대 레이블과 정확히 일치하는지 확인합니다. 태그를 너무 많이 또는 너무 적게 붙이는 것을 피하는 데 중요하며, 사례에 레이블을 붙이는 시스템의 정확도를 측정하는 데 도움이 됩니다.

```python
# examples/iterate_prompt/evals.py
import json
from ragas.metrics.discrete import discrete_metric
from ragas.metrics.result import MetricResult


@discrete_metric(name="labels_exact_match", allowed_values=["correct", "incorrect"])
def labels_exact_match(prediction: str, expected_labels: str):
    try:
        predicted = set(json.loads(prediction).get("labels", []))
        expected = set(expected_labels.split(";")) if expected_labels else set()
        return MetricResult(
            value="correct" if predicted == expected else "incorrect",
            reason=f"Expected={sorted(expected)}; Got={sorted(predicted)}",
        )
    except Exception as e:
        return MetricResult(value="incorrect", reason=f"Parse error: {e}")


@discrete_metric(name="priority_accuracy", allowed_values=["correct", "incorrect"])
def priority_accuracy(prediction: str, expected_priority: str):
    try:
        predicted = json.loads(prediction).get("priority")
        return MetricResult(
            value="correct" if predicted == expected_priority else "incorrect",
            reason=f"Expected={expected_priority}; Got={predicted}",
        )
    except Exception as e:
        return MetricResult(value="incorrect", reason=f"Parse error: {e}")
```

### 실험 함수

실험 함수는 데이터셋에 프롬프트를 실행하는 데 사용합니다. 실험에 대한 자세한 내용은 [핵심 개념 - 실험](../../concepts/experimentation.md)에서 확인할 수 있습니다.

서로 다른 프롬프트로 실험을 실행할 수 있도록 `prompt_file`을 매개변수로 전달하는 점에 주목하세요. 모델, temperature 같은 다른 매개변수를 실험 함수에 전달해 여러 구성으로 실험할 수도 있습니다. 실험할 때는 한 번에 매개변수 하나만 변경하는 것이 좋습니다.

```python
# examples/iterate_prompt/evals.py
import asyncio, json
from ragas import experiment
from run_prompt import run_prompt


@experiment()
async def support_triage_experiment(row, prompt_file: str, experiment_name: str):
    response = await asyncio.to_thread(run_prompt, row["text"], prompt_file=prompt_file)
    try:
        parsed = json.loads(response)
        predicted_labels = ";".join(parsed.get("labels", [])) or ""
        predicted_priority = parsed.get("priority")
    except Exception:
        predicted_labels, predicted_priority = "", None

    return {
        "id": row["id"],
        "text": row["text"],
        "response": response,
        "experiment_name": experiment_name,
        "expected_labels": row["labels"],
        "predicted_labels": predicted_labels,
        "expected_priority": row["priority"],
        "predicted_priority": predicted_priority,
        "labels_score": labels_exact_match.score(
            prediction=response, expected_labels=row["labels"]
        ).value,
        "priority_score": priority_accuracy.score(
            prediction=response, expected_priority=row["priority"]
        ).value,
    }
```

### 데이터셋 로더(CSV)

데이터셋 로더는 데이터셋을 Ragas 데이터셋 객체로 불러오는 데 사용합니다. 데이터셋에 대한 자세한 내용은 [핵심 개념 - 평가 데이터셋](../../concepts/components/eval_dataset.md)에서 확인할 수 있습니다.

```python
# examples/iterate_prompt/evals.py
import os, pandas as pd
from ragas import Dataset


def load_dataset():
    current_dir = os.path.dirname(os.path.abspath(__file__))
    df = pd.read_csv(os.path.join(current_dir, "datasets", "support_triage.csv"))
    dataset = Dataset(name="support_triage", backend="local/csv", root_dir=".")
    for _, row in df.iterrows():
        dataset.append(
            {
                "id": str(row["id"]),
                "text": row["text"],
                "labels": row["labels"],
                "priority": row["priority"],
            }
        )
    return dataset
```

### 현재 프롬프트로 실험 실행하기

```bash
uv run evals.py run --prompt_file promptv1.txt
```

이 명령은 주어진 프롬프트를 데이터셋에 실행하고 결과를 `experiments/` 디렉터리에 저장합니다.

??? example "샘플 출력"
    ```
    $ uv run evals.py run --prompt_file promptv1.txt        
    
    Loading dataset...
    Dataset loaded with 20 samples
    Running evaluation with prompt file: promptv1.txt
    Running experiment: 100%|██████████████████████████████████████████████████████████████████| 20/20 [00:11<00:00,  1.79it/s]
    ✅ promptv1: 20 cases evaluated
    Results saved to: experiments/20250826-041332-promptv1.csv
    promptv1 Labels Accuracy: 80.00%
    promptv1 Priority Accuracy: 75.00%
    ```

## 프롬프트 개선하기

### 결과의 오류 분석하기

선호하는 스프레드시트 편집기에서 `experiments/{timestamp}-promptv1.csv`를 열고 결과를 분석합니다. labels_score나 priority_score가 잘못된 사례를 찾으세요.

promptv1 실험에서 몇 가지 오류 패턴을 식별할 수 있습니다.

#### 우선순위 오류: 과도한 우선순위 부여(P1 → P0)
모델은 P1이어야 할 청구 관련 문제에 일관되게 P0(가장 높은 우선순위)을 부여합니다.

| 사례 | 문제 | 기대값 | 실제값 | 패턴 |
|------|-------|----------|-----|---------|
| ID 19 | 워크스페이스 일시 중지 후 자동 청구 | P1 | P0 | 청구 분쟁을 긴급으로 처리 |
| ID 1 | 같은 날 중복 청구 | P1 | P0 | 청구 분쟁을 긴급으로 처리 |
| ID 5 | 환불 요청이 포함된 취소 | P1 | P0 | 일상적인 취소를 긴급으로 처리 |
| ID 13 | 취소에 대한 후속 문의 | P1 | P0 | 후속 문의를 긴급으로 처리 |

**패턴**: 대부분은 일상적인 업무(P1)인데도 모델은 모든 청구/환불/취소를 긴급(P0)으로 처리합니다.

#### 레이블 오류: 과도한 레이블링과 혼동

| 사례 | 문제 | 기대값 | 실제값 | 패턴 |
|------|-------|----------|-----|---------|
| ID 9 | 미국 사용자의 GST 세금 질문 | `Billing;HowTo` | `Billing;Account` | 정보를 묻는 질문을 계정 작업과 혼동 |
| ID 10 | 계정 소유권 이전 | `Account` | `Account;Billing` | 돈/요금제가 언급되면 Billing을 추가 |
| ID 20 | API 속도 제한 질문 | `ProductIssue;HowTo` | `ProductIssue;Billing;HowTo` | 요금제가 언급되면 Billing을 추가 |
| ID 16 | 오프라인 모드 기능 요청 | `Feature` | `Feature;HowTo` | 기능 요청에 HowTo를 추가 |

**식별된 패턴**:

1. **Billing의 과도한 레이블링**: 주로 청구와 관련된 것이 아닌데도 "Billing"을 추가합니다
2. **HowTo와 Account의 혼동**: 정보를 묻는 질문을 계정 관리 작업으로 잘못 분류합니다
3. **HowTo의 과도한 레이블링**: 사용자가 "어떻게"라고 묻지만 실제로는 "이것을 만들어 줄 수 있나요"를 뜻하는 기능 요청에 "HowTo"를 추가합니다


### 프롬프트 개선하기

오류 분석을 바탕으로 대상을 정해 개선한 `promptv2_fewshot.txt`를 만듭니다. LLM을 사용해 프롬프트를 생성하거나 직접 편집할 수 있습니다. 여기서는 오류 패턴과 원래 프롬프트를 LLM에 전달해 퓨샷 예시가 있는 수정된 프롬프트를 생성했습니다.

#### promptv2_fewshot의 주요 추가 사항:

**1. 비즈니스 영향에 초점을 맞춘 향상된 우선순위 지침:**
```
- P0: Blocked from core functionality OR money/data at risk OR business operations halted
- P1: Degraded experience OR needs timely help BUT has workarounds OR not fully blocked  
- P2: Minor issues OR information requests OR feature requests OR non-urgent how-to
```

**2. 과도한 태깅을 막기 위한 보수적인 다중 레이블링 규칙:**
```
## Multi-label Guidelines
Use single label for PRIMARY issue unless both aspects are equally important:
- Billing + RefundCancel: Always co-label. Cancellation/refund requests must include Billing.  
- Account + ProductIssue: For auth/login malfunctions (loops, "invalid_token", state mismatch, bounce-backs)
- Avoid adding Billing to account-only administration unless there is an explicit billing operation

Avoid over-tagging: Focus on which department should handle this ticket first.
```

**3. 구체적인 시나리오가 있는 상세한 우선순위 지침:**
```
## Priority Guidelines  
- Ignore emotional tone - focus on business impact and available workarounds
- Billing disputes/adjustments (refunds, duplicate charges, incorrect taxes/pricing) = P1 unless causing an operational block
- Login workarounds: If Incognito/another account works, prefer P1; if cannot access at all, P0
- Core business functions failing (webhooks, API, sync) = P0
```

**4. 추론이 포함된 포괄적인 예시:**
올바른 분류를 보여 주기 위해, 명시적인 추론과 함께 여러 시나리오를 다루는 예시 7개를 추가했습니다.

```md
## Examples with Reasoning

Input: "My colleague left and I need to change the team lead role to my email address."
Output: {"labels":["Account"], "priority":"P1"}
Reasoning: Administrative role change; avoid adding Billing unless a concrete billing action is requested.

Input: "Dashboard crashes when I click reports tab, but works fine in mobile app."
Output: {"labels":["ProductIssue"], "priority":"P1"}
Reasoning: Malfunction exists but workaround available (mobile app works); single label since primary issue is product malfunction.
```


!!! tip "데이터셋의 예시를 프롬프트에 직접 추가하지 마세요. 데이터셋에 과적합되어 다른 사례에서 프롬프트가 실패할 수 있습니다."


### 새 프롬프트 평가하기

개선 사항이 담긴 `promptv2_fewshot.txt`를 만든 다음 새 프롬프트로 실험을 실행합니다.

```bash
uv run evals.py run --prompt_file promptv2_fewshot.txt
```

이 명령은 같은 데이터셋에서 개선된 프롬프트를 평가하고 결과를 타임스탬프가 붙은 새 파일에 저장합니다.

??? example "샘플 출력"
    ```
    $ uv run evals.py run --prompt_file promptv2_fewshot.txt
    
    Loading dataset...
    Dataset loaded with 20 samples
    Running evaluation with prompt file: promptv2_fewshot.txt
    Running experiment: 100%|██████████████████████████████████████████████████████████████| 20/20 [00:11<00:00,  1.75it/s]
    ✅ promptv2_fewshot: 20 cases evaluated
    Results saved to: experiments/20250826-231414-promptv2_fewshot.csv
    promptv2_fewshot Labels Accuracy: 90.00%
    promptv2_fewshot Priority Accuracy: 95.00%
    ```

실험은 첫 실행과 같은 구조의 새 CSV 파일을 `experiments/` 디렉터리에 만들므로 직접 비교할 수 있습니다.


### 결과를 분석하고 비교하기

쉽게 비교할 수 있도록 여러 CSV를 받아 결합하는 간단한 유틸리티 함수를 만들어 두었습니다.

```bash
uv run evals.py compare --inputs experiments/20250826-041332-promptv1.csv experiments/20250826-231414-promptv2_fewshot.csv 
```
이 명령은 각 실험의 정확도를 출력하고 결합된 CSV 파일을 `experiments/` 디렉터리에 저장합니다.

??? 샘플 출력
    ```bash
    $ uv run evals.py compare --inputs experiments/20250826-041332-promptv1.csv experiments/20250826-231414-promptv2_fewshot.csv 

    promptv1 Labels Accuracy: 80.00%
    promptv1 Priority Accuracy: 75.00%
    promptv2_fewshot Labels Accuracy: 90.00%
    promptv2_fewshot Priority Accuracy: 95.00%
    Combined comparison saved to: experiments/20250826-231545-comparison.csv
    ```

여기서 promptv2_fewshot이 레이블과 우선순위 모두의 정확도를 높인 것을 볼 수 있습니다. 그러나 일부 사례는 여전히 실패하는 것도 볼 수 있습니다. 오류를 분석해 프롬프트를 더 개선할 수 있습니다.

개선이 정체되거나 정확도가 비즈니스 요구 사항을 충족하면 반복을 멈추세요.

!!! tip "프롬프트 개선만으로 정확도를 높이는 데 한계에 부딪히면 더 나은 모델로 실험해 볼 수 있습니다."

## 이 루프를 자신의 사용 사례에 적용하기
- 사용 사례를 위한 데이터셋, 지표, 실험을 만듭니다
- 평가를 실행하고 오류를 분석합니다
- 오류 분석을 바탕으로 프롬프트를 개선합니다
- 평가를 다시 실행하고 결과를 비교합니다
- 개선이 정체되거나 정확도가 비즈니스 요구 사항을 충족하면 멈춥니다

데이터셋과 평가 루프를 설정해 두면 모델 등 더 많은 매개변수를 테스트하는 데까지 확장할 수 있습니다.

Ragas 프레임워크가 조율, 병렬 실행, 결과 집계를 자동으로 처리하므로, 평가하고 사용 사례에 집중할 수 있습니다!

!!! tip "고급: LLM 심사자 정렬하기"
    평가에 LLM 기반 지표를 사용한다면 신뢰할 수 있는 평가를 보장하기 위해 먼저 심사자를 인간 전문가의 판단에 맞게 정렬하는 것을 고려하세요. [심사자로서의 LLM을 정렬하는 방법](align-llm-as-judge.md)을 참고하세요.
