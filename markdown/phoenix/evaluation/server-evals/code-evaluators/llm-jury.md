<!-- 원문: https://arize.com/docs/phoenix/evaluation/server-evals/code-evaluators/llm-jury | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# LLM 배심원단

단일 모델의 편향을 줄이기 위해 여러 LLM을 심사자로 삼아 의견을 묻고 가중 평균으로 평결을 결합합니다.

**LLM 배심원단**은 같은 판단을 일반적으로 서로 다른 제공자의 여러 LLM에 맡기고 평결을 결합합니다. 각 배심원에게는 신뢰 가중치가 있고, 최종 점수는 배심원별 점수의 가중 평균이며, 배심원별 레이블(그리고 오류)이 `explanation`에 들어가므로 누가 어떻게 투표했는지 감사할 수 있습니다.

아래 예제는 **참조가 없는** 방식입니다. 배심원은 비교할 정답 레이블 없이 질문만을 기준으로 답변을 채점합니다. 프로덕션 트레이스, 개방형 생성, 또는 "올바른" 답변이 데이터셋에 저장할 수 있는 고정된 문자열이 아닌 모든 작업처럼 레이블이 지정된 데이터가 없을 때 알맞은 패턴입니다.

!!! info

    **참조 없음과 참조 기반.** 평가자가 출력을 예제와 함께 저장된 좋다고 알려진 답변과 비교하면 *참조 기반*입니다. 그 레이블이 데이터셋을 **골든 데이터셋**으로 만들며, [JSON 거리](json-distance.md)나 [쌍별 평가자](pairwise.md) 같은 지표가 이에 의존합니다. *참조가 없는* 평가자는 이 비교를 건너뛰고 입력만을 기준으로(또는 루브릭 기준에 따라) 출력을 판단하며, 골든 답변이 없을 때는 이 방법을 써야 합니다. 이 예제를 참조 기반으로 바꾸려면 `output`을 `reference`와 비교하도록 프롬프트를 변경하고 입력 매핑 패널에서 `reference` 매개변수를 바인딩하세요.

다음과 같은 경우 LLM 배심원단을 사용하세요.

- 한 심사자의 편향이나 자기 선호가 점수를 왜곡하고 있어 더 견고한 평결을 원합니다.
- 출력의 중요도가 높아 더 신뢰할 수 있는 점수를 위해 모델을 N번 호출하는 추가 비용을 들일 가치가 있습니다.
- 심사 모델을 서로 벤치마크합니다. 배심원별 내역이 데이터셋 전체의 일치율을 보여 줍니다.

이 구현은 `arize-phoenix-evals` / `@arizeai/phoenix-evals`를 사용해 모든 제공자를 통일된 `ClassificationEvaluator` 인터페이스 뒤에 두므로 배심원을 한 줄로 추가할 수 있습니다.

```mermaid
flowchart LR
    Inputs["input<br/>output"]
    subgraph jury [Jury]
        direction TB
        J1["Juror A<br/>weight 1.0"]
        J2["Juror B<br/>weight 1.0"]
        J3["Juror C<br/>weight 0.8"]
    end
    Combine["Weighted<br/>average"]
    Final["Final score<br/>+ per-juror trace"]

    Inputs --> J1
    Inputs --> J2
    Inputs --> J3
    J1 -- "label × weight" --> Combine
    J2 -- "label × weight" --> Combine
    J3 -- "label × weight" --> Combine
    Combine --> Final
```

모든 배심원이 같은 프롬프트를 봅니다. 평결과 가중치가 하나의 점수로 결합되고, 배심원별 레이블(그리고 오류)이 설명에 들어갑니다.

## 코드

=== "Python"

    ```python
    from phoenix.evals import LLM, ClassificationEvaluator

    _PROMPT = (
        "Does the answer correctly and completely address the question?\n\n"
        "Question: {input}\n\nAnswer: {output}"
    )
    _CHOICES = {"correct": 1.0, "partially_correct": 0.5, "incorrect": 0.0}

    # Each juror: (LLM, weight). Weights reflect how much you trust each model.
    _JURORS = [
        (LLM(provider="openai", model="gpt-6-luna"), 1.0),
        (LLM(provider="anthropic", model="claude-haiku-4-5"), 1.0),
        (LLM(provider="google", model="gemini-2.5-flash"), 0.8),
    ]

    _EVALUATORS = [
        (
            ClassificationEvaluator(
                name=f"jury_{llm.provider}",
                llm=llm,
                prompt_template=_PROMPT,
                choices=_CHOICES,
            ),
            weight,
        )
        for llm, weight in _JURORS
    ]

    def evaluate(output, input):
        if not output or not input:
            return {
                "label": "missing",
                "score": 0.0,
                "explanation": "Missing input or output.",
            }

        inputs = {"input": str(input), "output": str(output)}
        weighted_sum = 0.0
        weight_total = 0.0
        parts = []

        for evaluator, weight in _EVALUATORS:
            try:
                result = evaluator.evaluate(inputs)[0]
            except Exception as exc:
                parts.append(f"{evaluator.name}=error:{exc.__class__.__name__}")
                continue

            score = result.score if result.score is not None else 0.0
            weighted_sum += weight * score
            weight_total += weight
            parts.append(
                f"{evaluator.name}({result.label or '?'})={score:.2f}×{weight:.1f}"
            )

        if weight_total == 0.0:
            return {
                "label": "invalid",
                "score": 0.0,
                "explanation": "All jurors errored. " + "; ".join(parts),
            }

        final_score = weighted_sum / weight_total
        return {
            "score": final_score,
            "explanation": f"Jury={final_score:.4f}; " + ", ".join(parts),
        }
    ```

    **샌드박스 의존성**: 샌드박스 설정의 Dependencies 필드에 한 줄에 패키지 하나씩 붙여 넣으세요.

    ```
    arize-phoenix-evals
    openai
    anthropic
    google-genai
    ```

## 입력 매핑

| 매개변수 | 바인딩 대상 |
|-----------|---------|
| `input` | 모델이 답하도록 요청받은 질문(또는 프롬프트/작업). 보통 `input`입니다. |
| `output` | 채점할 모델 출력. 보통 `output`입니다. |

`reference`는 필요하지 않습니다. 이것은 참조가 없는 판단입니다. 레이블이 지정된 데이터가 있고 이를 사용하려면 함수 시그니처에 `reference` 매개변수를 추가하고, 이를 반영하도록 프롬프트를 업데이트하고, 입력 매핑 패널에서 바인딩하세요.

## 출력 설정

`0.0`부터 `1.0`까지 범위의 연속형 점수(설정한 선택지 점수의 가중 평균과 일치). 최적화 방향: **maximize**.

## 런타임 요구 사항

| 설정 | 값 |
|---------|-------|
| 샌드박스 | 언어에 맞는 **호스팅** 백엔드. Python: **E2B**, **Daytona — Python**, **Vercel Sandbox — Python** 또는 **Modal**. TypeScript: **Daytona — TypeScript** 또는 **Vercel Sandbox — TypeScript**(로컬 Deno 샌드박스는 `--no-npm`이므로 npm 패키지를 설치할 수 없습니다). |
| 의존성 | Python: `arize-phoenix-evals`, `openai`, `anthropic`, `google-genai`. TypeScript: `@arizeai/phoenix-evals`, `ai`, `@ai-sdk/openai`, `@ai-sdk/anthropic`, `@ai-sdk/google`. |
| 인터넷 접근 | **필수**. 샌드박스가 `api.openai.com`, `api.anthropic.com`, `generativelanguage.googleapis.com`에 접근할 수 있어야 합니다. |
| 환경 변수 | `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`. 각각을 [Settings → Secrets](../../../settings/secrets.md)의 키에 대한 **비밀 참조**로 설정하세요. 해당 제공자의 키를 프로비저닝하지 않으려면 그 배심원을 완전히 빼세요. |

!!! warning

    배심원단은 배심원마다 한 번씩 **예제당 API를 N번 호출**하며, 콜드 스타트에서 모든 제공자 SDK의 전체 설치 비용을 치릅니다. `arize-phoenix-evals`만으로도 `pydantic`을 가져오고, 각 제공자 SDK가 10~40 MB를 더합니다. N번의 왕복과 설치를 여유 있게 감당하도록 샌드박스 설정의 **Timeout**을 늘리고, 제공자가 웜 캐시할 수 있도록 여러 실행에서 같은 설정을 재사용하세요.

    위의 모델 ID(`gpt-6-luna`, `claude-haiku-4-5`, `gemini-2.5-flash`)는 작성 시점의 합리적인 기본값입니다. 제공자 문서의 최신 안정 ID로 교체하세요.

## 변형

### 가중 다수결(범주형 배심원단)

숫자 점수의 평균을 구하는 대신 레이블별 표를 세고 가중치로 이긴 레이블을 반환합니다. 다운스트림 소비자가 연속형 점수보다 이산적인 평결(`correct` / `incorrect`)을 원할 때 사용하세요. 아래 스케치는 점수 평균 블록을 대체하며, 배심원별 수집 루프는 그대로 유지됩니다.

```python
votes: dict[str, float] = {}
for label, weight in juror_results:  # collected the same way as above
    votes[label] = votes.get(label, 0.0) + weight
winner = max(votes, key=votes.get) if votes else "invalid"
return {
    "label": winner,
    "score": _CHOICES.get(winner, 0.0),
    "explanation": f"Votes: {votes}",
}
```

### 일치 필터(신뢰도 높은 부분 집합)

학습 데이터를 필터링할 때는 **모든** 배심원이 일치할 때만 0이 아닌 점수를 반환하고, 그렇지 않으면 예제를 제외합니다. 점수는 `0` 또는 `1`이 되고 레이블은 `agreement` / `disagreement`가 됩니다.

## 더 읽을거리

- [Who can we trust? LLM-as-a-jury for Comparative Assessment](https://arxiv.org/abs/2602.16610): Qian 외. 쌍별 비교에서 항목 순위와 심사자의 신뢰도를 *함께* 추론해, 신뢰 수준이 다른 배심원을 똑같이 가중하지 않고 집계할 수 있게 하는 BT-sigma를 제안합니다. 위 예제에서 배심원별 가중치를 조정할 때 유용한 배경 자료입니다.
- [12 Angry AI Agents: Evaluating Multi-Agent LLM Decision-Making Through Cinematic Jury Deliberation](https://arxiv.org/abs/2605.01986): Ersoz. 모의 배심원 평의에서 앵커링이 LLM의 지배적인 실패 유형임을 발견했으며, 배심원이 서로의 평결을 보게 하지 않고 **독립적으로 병렬** 실행하는 이 페이지의 설계 선택을 뒷받침합니다.

## 다음 단계

- [코드 평가자](../code-evaluators.md): 이 코드로 Phoenix에서 코드 평가자를 만듭니다.
- [데이터셋 평가자](../../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md): 데이터셋에 평가자를 연결해 각 실험을 평가합니다.
