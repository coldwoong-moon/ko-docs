<!-- 원문: https://arize.com/docs/phoenix/evaluation/server-evals/code-evaluators | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 코드 평가자

코드 평가자는 Phoenix가 샌드박스에서 실행하는 Python 또는 TypeScript 함수입니다. [프로젝트](../project-evaluators/add-a-project-evaluator.md)나 [데이터셋](../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md)에 연결하세요. 대신 자체 코드에서 평가하려면 [SDK 코드 평가자](../how-to-evals/code-evaluators.md)를 사용하세요.

## 요구 사항

평가자의 언어에 맞는 [샌드박스](../../settings/sandboxes.md).

## 코드 평가자 만들기

프로젝트의 **Evaluators** 탭(**New code evaluator**)이나 데이터셋의 **Evaluators** 탭(**Create new code evaluator**)에서 코드 평가자를 추가합니다.

![support-questions 데이터셋에 있는 same-order-number의 코드 평가자 양식. Python, default-monty-python 샌드박스, Input Mapping 아래의 output과 reference 매개변수, 그리고 누락된 주문 번호와 함께 match 또는 mismatch를 반환하는 테스트 결과가 있습니다](../../../../phoenix/img/assets_images_phoenix-docs-images_evaluation_server-evals_code-evaluator-form-2026-12.webp)

| 필드 | 설명 |
| --- | --- |
| **Name** | 소문자, 숫자, `-`, `_`. 문자나 숫자로 시작하고 끝납니다. Phoenix는 이 이름으로 결과를 저장합니다. |
| 언어 | **Python** 또는 **TypeScript**. |
| 샌드박스 | 코드를 실행하는 샌드박스. [샌드박스](#sandboxes)를 참고하세요. |
| 코드 | `evaluate` 함수. 정확한 일치나 정규식 같은 일반적인 확인용 코드에서 시작하려면 **Templates**를 선택합니다. |
| **Input Mapping** | 각 매개변수의 값. [입력 매핑](input-mapping.md)을 참고하세요. |

평가자를 만들기 전에 양식의 오른쪽에서 테스트할 수 있습니다.

## evaluate 함수

함수의 이름은 `evaluate`여야 합니다. 함수의 매개변수는 평가자의 입력입니다.

- 이름이 `input`, `output`, `metadata`인 매개변수는 같은 이름의 필드를 읽습니다. 데이터셋 평가자에는 데이터셋 예제의 출력인 `reference`도 있습니다.
- 다른 모든 매개변수는 **Input Mapping** 아래에서 매핑합니다.
- TypeScript에서 함수는 객체 하나를 받습니다. 객체의 키가 입력입니다.

예를 들어 이 데이터셋 평가자는 지원 에이전트의 답변을 확인합니다. `support-questions` 데이터셋의 각 예제에는 예상 답변이 있습니다. 답변이 예상 답변의 모든 주문 번호를 언급하면 평가자가 통과합니다.

=== "Python"

    ```python
    import re
    ORDER = r"#(\d{5})"

    def evaluate(output, reference):
        reply = output["messages"][0]["content"]
        expected = set(re.findall(ORDER, reference["expected_answer"]))
        missing = expected - set(re.findall(ORDER, reply))
        if not missing:
            return {"label": "match", "score": 1.0}
        note = "Missing " + ", ".join(sorted(missing))
        return {"label": "mismatch", "score": 0.0, "explanation": note}
    ```

| 반환 값 | 결과 |
| --- | --- |
| 숫자 | 점수. |
| 문자열 | 레이블. |
| `true` 또는 `false` | `True` 또는 `False` 레이블. |
| `label`, `score`, `explanation`이 있는 객체 | 각 키는 선택 사항입니다. 다른 키는 오류입니다. |

## 주석 설정

이 설정은 함수가 점수를 반환할 때만 적용됩니다.

| 설정 | 설명 |
| --- | --- |
| **Optimization direction** | **Maximize (higher is better)**, **Minimize (lower is better)** 또는 **None**. 기본값은 **None**입니다. |
| **Score threshold (optional)** | UI에서 좋은 결과와 나쁜 결과를 구분하는 점수. 최적화 방향이 필요합니다. |
| **Minimum score (optional)**과 **Maximum score (optional)** | 함수가 반환할 것으로 예상되는 가장 낮은 점수와 가장 높은 점수. |

## 샌드박스

| 샌드박스 | 언어 | 실행 위치 |
| --- | --- | --- |
| Monty | Python | Phoenix 안 |
| WebAssembly | Python | Phoenix 안 |
| Deno | TypeScript | Phoenix 안 |
| E2B | Python | 제공자 |
| Daytona | Python, TypeScript | 제공자 |
| Vercel | Python, TypeScript | 제공자 |
| Modal | Python | 제공자 |
| Docker Sandboxes | Python, TypeScript | 제공자 |

Phoenix 안에서 실행되는 샌드박스의 코드는 환경 변수를 읽거나, 네트워크를 사용하거나, 패키지를 설치할 수 없습니다. 제공자에서 실행되는 샌드박스는 세 가지를 모두 지원합니다. 샌드박스를 설정하려면 [샌드박스](../../settings/sandboxes.md)를 참고하세요. 샌드박스를 비교하려면 [샌드박스 백엔드](https://arize.com/docs/phoenix/self-hosting/features/sandbox-runtimes)를 참고하세요.

코드 프로젝트 평가자의 샌드박스가 꺼지거나 삭제되면 평가자에 **Blocked**가 표시됩니다.

## 버전

변경한 코드를 저장할 때마다 Phoenix가 새 버전을 저장합니다. 평가자의 **Versions** 탭에 버전이 나열됩니다. 이름, 설명, 샌드박스, 주석 설정, 입력 매핑은 버전에 포함되지 않습니다.

코드에 대한 편집은 해당 평가자를 사용하는 모든 프로젝트와 데이터셋에 적용됩니다. 프로젝트 평가자의 경우 대기열에 있는 평가에도 편집이 적용됩니다.

## 예제

- **[JSON 거리](code-evaluators/json-distance.md)**

    출력과 골든 데이터셋 참조 사이에 서로 다른 필드의 수를 셉니다. 로컬 샌드박스.

- **[정규식 일치](code-evaluators/regex-match.md)**

    출력이 정규식과 일치하면 통과합니다. 로컬 샌드박스.

- **[임베딩 거리](code-evaluators/embedding-distance.md)**

    OpenAI 임베딩에 대한 코사인 유사도. `openai`, 네트워크, `OPENAI_API_KEY`가 필요합니다.

- **[scikit-learn](code-evaluators/scikit-learn.md)**

    `HashingVectorizer`와 코사인을 사용한 토큰 중첩 유사도. 오프라인.

- **[쌍별 평가자](code-evaluators/pairwise.md)**

    순서를 무작위로 바꾸어 `output`과 `reference`를 LLM 심사자로 블라인드 일대일 비교합니다.

- **[복합 평가자](code-evaluators/composite.md)**

    하위 점수(LLM + 코드 규칙)를 축별 내역이 있는 하나의 가중 평균으로 혼합합니다.

- **[LLM 배심원단](code-evaluators/llm-jury.md)**

    여러 LLM(OpenAI, Anthropic, Google)에 의견을 묻고 가중 평균으로 평결을 결합합니다.

## 다음 단계

- [입력 매핑](input-mapping.md): 각 함수 매개변수의 값을 설정합니다.
- [샌드박스](../../settings/sandboxes.md): 코드 평가자가 사용하는 샌드박스 제공자와 설정을 다룹니다.
