<!-- 원문: https://arize.com/docs/phoenix/evaluation/server-evals/code-evaluators/composite | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 복합 평가자

여러 하위 점수를 축별 내역이 있는 하나의 가중 평균 점수로 혼합합니다.

**복합 평가자**는 같은 예제에 여러 하위 확인을 실행하고 점수를 하나의 숫자로 결합합니다. "품질"이 정확성, 형식, 간결성, 인용 같은 여러 측면에 달려 있고, 실행을 비교할 단일 값과 이를 디버깅할 내역을 원할 때 사용하세요.

아래 예제는 다음을 섞습니다.

- `arize-phoenix-evals` `ClassificationEvaluator`로 만든, 정확성에 대한 **LLM 판단**.
- 형식에 대한 **결정적 코드 확인**. 답변 끝의 인용 태그를 찾는 정규식입니다.

점수는 가중 평균입니다. 모든 하위 점수와 LLM의 추론이 `explanation`에 들어가므로 최종 숫자가 어떻게 만들어졌는지 감사할 수 있습니다.

```mermaid
flowchart LR
    Inputs["output<br/>reference"]

    subgraph axes [Sub-evaluators]
        direction TB
        E1["Correctness<br/>LLM judge"]
        E2["Format<br/>regex check"]
    end

    Combine["Weighted average<br/>0.7 × correctness<br/>+ 0.3 × format"]
    Final["Composite score<br/>+ per-axis breakdown"]

    Inputs --> E1
    Inputs --> E2
    E1 -- "0.0 – 1.0" --> Combine
    E2 -- "0 or 1" --> Combine
    Combine --> Final
```

각 축은 독립적으로 실행되며(일부는 LLM이 심사하고 일부는 순수 코드일 수 있습니다), 점수는 실행의 순위를 매길 수 있는 하나의 숫자로 혼합됩니다.

## 코드

=== "Python"

    ```python
    import re

    from phoenix.evals import LLM, ClassificationEvaluator

    _llm = LLM(provider="openai", model="gpt-6-luna")

    _correctness = ClassificationEvaluator(
        name="correctness",
        llm=_llm,
        prompt_template=(
            "Is the answer factually correct given the reference?\n\n"
            "Reference: {reference}\n\nAnswer: {output}"
        ),
        choices={"correct": 1.0, "partially_correct": 0.5, "incorrect": 0.0},
    )

    # Format check: the answer should end with a citation tag like [src:1].
    _CITATION = re.compile(r"\[src:\d+\]\s*$")

    WEIGHTS = {"correctness": 0.7, "format": 0.3}

    def evaluate(output, reference):
        if not output or not reference:
            return {
                "label": "missing",
                "score": 0.0,
                "explanation": "Missing output or reference.",
            }

        text = str(output)

        # Sub-score 1: LLM-judged correctness (one API call).
        correctness = _correctness.evaluate(
            {"output": text, "reference": str(reference)}
        )[0]
        correctness_score = correctness.score if correctness.score is not None else 0.0

        # Sub-score 2: deterministic format check (no API call).
        format_score = 1.0 if _CITATION.search(text) else 0.0

        sub_scores = {"correctness": correctness_score, "format": format_score}
        total_weight = sum(WEIGHTS.values())
        combined = sum(WEIGHTS[k] * sub_scores[k] for k in WEIGHTS) / total_weight

        breakdown = ", ".join(
            f"{k}={sub_scores[k]:.2f}×{WEIGHTS[k]:.2f}" for k in WEIGHTS
        )
        return {
            "score": combined,
            "explanation": (
                f"Composite={combined:.4f}; {breakdown}. "
                f"Correctness reason: {correctness.explanation or 'n/a'}"
            ),
        }
    ```

    **샌드박스 의존성**: 샌드박스 설정의 Dependencies 필드에 한 줄에 패키지 하나씩 붙여 넣으세요.

    ```
    arize-phoenix-evals
    openai
    ```

## 입력 매핑

| 매개변수 | 바인딩 대상 |
|-----------|---------|
| `output` | 채점할 모델 출력. 보통 `output`입니다. |
| `reference` | 정답. 보통 `reference`입니다. |

하위 점수를 더 추가하면(예: 원래 `input`이 필요한 간결성 확인) 여기에 새 매개변수로 노출하세요.

## 출력 설정

`0.0`부터 `1.0`까지 범위의 연속형 점수(각 하위 평가자에 설정한 선택지 점수와 일치). 최적화 방향: **maximize**.

## 런타임 요구 사항

| 설정 | 값 |
|---------|-------|
| 샌드박스 | 언어에 맞는 **호스팅** 백엔드. Python: **E2B**, **Daytona — Python**, **Vercel Sandbox — Python** 또는 **Modal**. TypeScript: **Daytona — TypeScript** 또는 **Vercel Sandbox — TypeScript**(로컬 Deno 샌드박스는 `--no-npm`이므로 npm 패키지를 설치할 수 없습니다). |
| 의존성 | Python: `arize-phoenix-evals`, `openai`. TypeScript: `@arizeai/phoenix-evals`, `@ai-sdk/openai`, `ai`. |
| 인터넷 접근 | **필수**. LLM 하위 점수가 `api.openai.com`을 호출합니다. |
| 환경 변수 | `OPENAI_API_KEY`. [Settings → Secrets](../../../settings/secrets.md)의 키에 대한 **비밀 참조**로 설정하세요. |

!!! warning

    `arize-phoenix-evals`는 `pydantic`과 사용하는 LLM 제공자 SDK를 가져옵니다. 호스팅 샌드박스에서 콜드 설치하면 20~60초가 걸릴 수 있습니다. 그에 맞게 설정의 **Timeout**을 늘리고, 제공자가 환경을 웜 캐시할 수 있도록 여러 실행에서 같은 설정을 재사용하세요.

## 변형

### 가중치 조정하기 또는 축 추가하기

조정할 것은 `WEIGHTS` 딕셔너리뿐입니다. 거의 순수한 정확성 신호를 얻으려면 정확성을 `1.0`에 가깝게 올리고, 세 번째 축(예: `tone`, `length`, `safety`)을 추가하려면 새 `ClassificationEvaluator`를 덧붙이고 딕셔너리에 항목을 하나 더 추가하세요. LLM이 심사하는 새 하위 점수마다 예제당 API 호출이 하나씩 늘어나므로, 축을 너무 많이 쌓을 때는 지연 시간과 비용을 따져 보세요.

### 코드로만 이루어진 복합 평가자(LLM 없음)

모든 하위 확인이 결정적이면 `phoenix.evals`를 완전히 빼세요. 평가자는 의존성, 네트워크, API 키 없이 프로세스 내 WebAssembly 또는 Deno 샌드박스에서 실행됩니다. "인용 태그가 있음", "마침표로 끝남", "500토큰 미만" 같은 저렴한 다중 규칙 확인에 유용합니다.

### LLM으로만 이루어진 복합 평가자(코드 규칙 없음)

형식 정규식을 `conciseness`, `tone` 또는 관심 있는 다른 축에 대한 두 번째 `ClassificationEvaluator`로 바꾸세요. 모든 하위 점수가 심사자 호출이 되므로 지연 시간과 비용은 축의 수에 비례해 늘어납니다.

## 다음 단계

- [코드 평가자](../code-evaluators.md): 이 코드로 Phoenix에서 코드 평가자를 만듭니다.
- [데이터셋 평가자](../../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md): 데이터셋에 평가자를 연결해 각 실험을 평가합니다.
