<!-- 원문: https://arize.com/docs/phoenix/evaluation/server-evals/code-evaluators/pairwise | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 쌍별 평가자

모델 출력과 참조 답변을 LLM 심사자로 블라인드 일대일 비교합니다.

**쌍별 평가자**는 모델의 `output`을 `reference` 답변과 일대일로 맞붙여 승자(또는 무승부)를 반환합니다. 이미 데이터셋 행에 있는, 좋다고 알려진 기준선에 비추어 새 프롬프트나 모델을 벤치마크할 때 사용하세요.

아래 예제는 LLM 심사자에게 더 나은 후보를 고르도록 요청하지만, 심사자가 어느 쪽이 모델 출력이고 어느 쪽이 참조인지 볼 수 없도록 **블라인드** 처리합니다. 제시 순서는 입력에서 도출한 시드를 사용해 예제마다 무작위로 정해지며(따라서 실행을 재현할 수 있습니다), 심사자의 위치 기반 선택은 호출 이후 원래 레이블로 디코딩됩니다. 이는 심사자가 먼저 보는 응답을 체계적으로 선호하는 경향인 LLM 위치 편향을 완화합니다.

```mermaid
flowchart LR
    Out[Output]
    Ref[Reference]

    Shuffle{"Seeded<br/>shuffle"}

    subgraph blinded [What the judge sees]
        direction TB
        C1[Candidate 1]
        C2[Candidate 2]
    end

    Judge[LLM Judge]
    Decode["Decode position<br/>using same seed"]
    Final["Winner:<br/>output · reference · tie"]

    Out --> Shuffle
    Ref --> Shuffle
    Shuffle --> C1
    Shuffle --> C2
    C1 --> Judge
    C2 --> Judge
    Judge -- "picks 1, 2,<br/>or tie" --> Decode
    Decode --> Final
```

심사자는 어느 쪽이 모델 출력이고 어느 쪽이 참조인지 볼 수 없고 "Candidate 1"과 "Candidate 2"만 봅니다. 시드를 사용한 섞기는 예제마다 결정적이므로 같은 입력은 항상 같은 제시 순서를 만듭니다.

## 코드

=== "Python"

    ```python
    import hashlib
    import json
    import os

    from openai import OpenAI

    _MODEL = "gpt-6-luna"
    _client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])

    _SYSTEM_PROMPT = (
        "You are an impartial judge comparing two candidate responses. "
        "Decide which candidate is the better answer. "
        "Reply with strict JSON: "
        '{"winner": "1" | "2" | "tie", "reason": "<one-sentence justification>"}.'
    )

    _USER_TEMPLATE = """Candidate 1:
    {first}

    Candidate 2:
    {second}"""

    def _seeded_flip(*parts):
        """Return True if output and reference should be swapped before showing to the judge.

        Seed is derived deterministically from the inputs so two runs on the same
        example produce the same presentation order — important for reproducibility
        and for caching at the LLM layer.
        """
        digest = hashlib.sha256("|".join(parts).encode("utf-8")).hexdigest()
        return int(digest[:8], 16) % 2 == 1

    def evaluate(output, reference):
        if not output or not reference:
            return {
                "label": "missing",
                "score": 0.0,
                "explanation": "Missing output or reference.",
            }

        flip = _seeded_flip(str(output), str(reference))
        first, second = (reference, output) if flip else (output, reference)

        response = _client.chat.completions.create(
            model=_MODEL,
            temperature=0,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": _SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": _USER_TEMPLATE.format(first=first, second=second),
                },
            ],
        )

        try:
            parsed = json.loads(response.choices[0].message.content)
        except (json.JSONDecodeError, AttributeError, TypeError) as exc:
            return {
                "label": "invalid",
                "score": 0.0,
                "explanation": f"Failed to parse judge response: {exc}",
            }

        winner_position = str(parsed.get("winner", "")).strip()
        reason = str(parsed.get("reason", ""))[:300]

        # Decode position back to output / reference using the flip we applied.
        if winner_position == "tie":
            label = "tie"
        elif winner_position == "1":
            label = "reference" if flip else "output"
        elif winner_position == "2":
            label = "output" if flip else "reference"
        else:
            return {
                "label": "invalid",
                "score": 0.0,
                "explanation": (
                    f"Judge returned unexpected winner {winner_position!r}; "
                    f"expected '1', '2', or 'tie'."
                ),
            }

        score = {"output": 1.0, "reference": -1.0, "tie": 0.0}[label]
        output_position = "2" if flip else "1"
        return {
            "label": label,
            "score": score,
            "explanation": (
                f"Judge chose position {winner_position} "
                f"(output was shown as position {output_position}). {reason}"
            ),
        }
    ```

    **샌드박스 의존성**: 샌드박스 설정의 Dependencies 필드에 한 줄에 패키지 하나씩 붙여 넣으세요.

    ```
    openai
    ```

`flip` 결정은 설명에 기록되므로 트레이스에서 디코딩을 감사할 수 있습니다.

## 입력 매핑

| 매개변수 | 바인딩 대상 |
|-----------|---------|
| `output` | 평가할 모델 출력. 보통 `output`입니다. |
| `reference` | 비교할 경쟁 답변. 일반적으로 예제에 저장된 기준선이나 좋다고 알려진 응답이며, 보통 `reference`입니다. |

## 출력 설정

범주형. 함수가 레이블과 함께 자체 숫자 점수를 반환하므로, 함수가 생성하는 값과 일치하도록 다음 레이블-점수 매핑을 설정하세요.

| 레이블 | 점수 | 의미 |
|-------|-------|---------|
| `output` | `1.0` | 모델 출력이 참조를 이깁니다. |
| `reference` | `-1.0` | 참조가 모델 출력을 이깁니다. |
| `tie` | `0.0` | 심사자가 우열을 가리지 못했습니다. |
| `missing` | `0.0` | 입력 중 하나가 비어 있었습니다. |
| `invalid` | `0.0` | 심사자가 형식이 잘못된 출력을 반환했습니다. |

최적화 방향: **maximize**. `output`이 참조 기준선을 이기는 것이 바람직합니다.

## 런타임 요구 사항

| 설정 | 값 |
|---------|-------|
| 샌드박스 | 언어에 맞는 **호스팅** 백엔드. Python: **E2B**, **Daytona — Python**, **Vercel Sandbox — Python** 또는 **Modal**. TypeScript: **Daytona — TypeScript** 또는 **Vercel Sandbox — TypeScript**(로컬 Deno 샌드박스는 `--no-npm`으로 시작되어 `openai` 패키지를 설치할 수 없습니다). |
| 의존성 | Python: `openai`. TypeScript: `openai`(npm). |
| 인터넷 접근 | **필수**. **Allow Internet Access**를 켜세요. 샌드박스가 `api.openai.com`에 접근할 수 있어야 합니다. |
| 환경 변수 | `OPENAI_API_KEY`. [Settings → Secrets](../../../settings/secrets.md)의 키에 대한 **비밀 참조**로 설정하는 것이 좋습니다. |

!!! warning

    각 `evaluate(...)` 호출은 `gpt-6-luna`에 채팅 완성 요청을 **한 번** 보냅니다. 대규모로 실행할 때는 다음을 고려하세요.

    - LLM 왕복과 콜드 스타트 패키지 설치를 여유 있게 감당하도록 샌드박스 설정의 **Timeout**을 늘리세요.
    - 심사자의 토큰당 비용을 주시하세요. 모든 쌍별 프롬프트에는 출력과 참조가 모두 포함되므로 토큰 수가 출력 길이에 따라 늘어납니다.
    - 중요도가 높은 평가에는 아래의 **교환 후 확인** 변형을 참고하세요. 비용은 두 배가 되지만, 무작위 순서로 전체에서 편향이 상쇄되기를 기대하는 대신 모든 예제에서 위치 편향을 제거합니다.

## 변형

### 교환 후 확인(위치 편향 없음)

위의 블라인드 처리는 예제마다 순서를 무작위로 정하므로 기대값에서는 위치 편향이 상쇄되지만, 개별 예제는 여전히 편향될 수 있습니다. 예제별로 편향을 제거하려면 심사자를 두 번(각 순서로 한 번씩) 호출하고 두 호출이 일치할 때만 승자를 반환하세요.

```python
def evaluate(output, reference):
    if not output or not reference:
        return {"label": "missing", "score": 0.0, "explanation": "Missing input."}

    def _ask(first, second):
        response = _client.chat.completions.create(
            model=_MODEL,
            temperature=0,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": _SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": _USER_TEMPLATE.format(first=first, second=second),
                },
            ],
        )
        return json.loads(response.choices[0].message.content).get("winner")

    pick_or = _ask(output, reference)  # "1" = output, "2" = reference, "tie"
    pick_ro = _ask(reference, output)  # "1" = reference, "2" = output, "tie"

    # Translate both picks into output / reference / tie.
    vote_or = {"1": "output", "2": "reference", "tie": "tie"}.get(pick_or, "invalid")
    vote_ro = {"1": "reference", "2": "output", "tie": "tie"}.get(pick_ro, "invalid")

    if vote_or == vote_ro and vote_or in {"output", "reference", "tie"}:
        label = vote_or
    else:
        label = "tie"  # disagreement → call it a tie

    score = {"output": 1.0, "reference": -1.0, "tie": 0.0, "invalid": 0.0}[label]
    return {
        "label": label,
        "score": score,
        "explanation": (
            f"Order output,reference → {pick_or}; "
            f"order reference,output → {pick_ro}; final = {label}."
        ),
    }
```

API 호출 비용이 2배가 되지만 각 예제의 평결은 기반 모델의 위치 편향과 무관해집니다.

### 다른 방향

- **다중 기준 심사**: 심사자에게 여러 축(정확성, 간결성, 형식)으로 채점하도록 요청하고 축별 평결을 결합합니다. 트레이스에 내역이 표시되도록 구조화된 `explanation`을 반환하세요.
- **임베딩 기반 쌍별 비교**: LLM 호출을 OpenAI 임베딩이나 [scikit-learn](scikit-learn.md)을 사용한 `output`과 `reference` 사이의 코사인 유사도로 대체합니다. 더 저렴하고 결정적이지만, 자유 텍스트 답변에서 LLM 심사자처럼 의미적 동등성을 포착하지는 못합니다.

## 다음 단계

- [코드 평가자](../code-evaluators.md): 이 코드로 Phoenix에서 코드 평가자를 만듭니다.
- [데이터셋 평가자](../../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md): 데이터셋에 평가자를 연결해 각 실험을 평가합니다.
