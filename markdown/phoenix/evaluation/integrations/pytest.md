<!-- 원문: https://arize.com/docs/phoenix/evaluation/integrations/pytest | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# pytest로 CI에서 평가하기

Phoenix pytest 플러그인은 pytest 테스트를 Phoenix에 기록합니다. 각 테스트 실행은 실험이며, 실패한 테스트는 CI 작업을 실패시킵니다.

TypeScript는 [Vitest와 Jest](vitest-jest.md)를 참고하세요. 태스크마다 k번 시도하는 샌드박스 태스크에서 에이전트의 작업을 테스트하려면 [Harbor](harbor-ci.md)를 참고하세요. 데이터셋의 모든 예제에 하나의 작업과 같은 평가자를 실행하려면 [`run_experiment`](../../datasets-and-experiments/how-to-experiments/running-experiments.md)를 사용하세요. 여러 방식을 비교하려면 [CI에서 평가하기](overview.md)를 참고하세요.

## 요구 사항

- `pytest` 추가 기능이 포함된 `arize-phoenix-client`
- Phoenix 서버 15.0.0 이상

```bash
pip install "arize-phoenix-client[pytest]"
```

pytest가 플러그인을 자동으로 불러옵니다. `arize-phoenix-evals`의 평가자를 사용하려면 `arize-phoenix-client[pytest,evals]`를 설치하세요.

## 테스트 작성하기

테스트를 `@pytest.mark.phoenix`로 표시합니다. 플러그인은 표시된 테스트만 기록합니다.

```python title="tests/evals/test_support_agent.py"
import pytest
from phoenix.client.pytest import log_evaluation, log_output

def answer_customer(message: str) -> str:
    # Replace with a call to your support agent.
    answers = {
        "I was charged twice for order 48213.": (
            "I refunded the duplicate charge of $64.99 for order 48213. "
            "It reaches your card in 5 to 10 business days."
        ),
        "Where is order 51907? It was due on Tuesday.": (
            "Order 51907 is two days late. UPS now expects to deliver it on Thursday, "
            "tracking number 1Z84X2E60395."
        ),
        "My headphones broke 45 days after delivery. Can I get a refund?": (
            "Under our refund policy, returns close 30 days after delivery, "
            "so this order can't be refunded."
        ),
        "How do I cancel my Plus membership before it renews?": (
            "Go to Account > Membership and select Cancel membership. "
            "You keep Plus until the end of the billing period."
        ),
    }
    return answers[message]

@pytest.mark.phoenix(dataset="support-agent-regression")
@pytest.mark.parametrize(
    "message,must_include",
    [
        ("I was charged twice for order 48213.", "refunded"),
        ("Where is order 51907? It was due on Tuesday.", "Thursday"),
        ("My headphones broke 45 days after delivery. Can I get a refund?", "warranty"),
        ("How do I cancel my Plus membership before it renews?", "Cancel membership"),
    ],
    ids=["duplicate-charge", "late-delivery", "refund-after-30-days", "cancel-membership"],
)
def test_answer(message: str, must_include: str) -> None:
    answer = answer_customer(message)
    log_output({"answer": answer})
    log_evaluation(name="response-length", score=len(answer.split()))
    assert must_include in answer
```

| pytest | Phoenix |
| --- | --- |
| 데이터셋 이름이 같은 표시된 테스트 | 데이터셋 |
| 각 테스트 사례 | 데이터셋 예제. 테스트 매개변수가 입력입니다. |
| 각 테스트 실행 | 데이터셋에 대한 실험 |
| `log_output()` | 실행의 출력 |
| 테스트 결과 | `pass` 주석: 점수 1과 레이블 `pass`, 또는 점수 0과 레이블 `fail`. 실패한 테스트는 오류도 저장합니다. |
| `log_evaluation()`, `evaluate()`, 마커 평가자 | 평가의 이름을 가진 주석 |

테스트 ID는 이후 실행에서 예제를 식별합니다. 사례를 편집할 때 새 예제가 추가되는 대신 해당 예제가 업데이트되도록 `ids`를 설정하세요. 건너뛴 테스트는 기록되지 않습니다.

## 테스트 실행하기

Phoenix 서버의 URL을 설정합니다. 인증이 켜져 있으면 API 키를 설정합니다.

```bash
export PHOENIX_ENDPOINT=http://localhost:6006
export PHOENIX_API_KEY=<your-api-key>
pytest tests/evals
```

pytest 출력은 `Phoenix: recorded 4 run(s) across 1 experiment(s).` 같은 줄로 끝납니다. 실패한 테스트의 보고서에는 Phoenix에 있는 해당 트레이스의 ID가 포함됩니다.

기록하지 않고 테스트를 실행하려면 `PHOENIX_TEST_TRACKING=false`로 설정하세요.

## CI에서 실행하기

테스트가 실패하면 pytest는 코드 1로 종료되고 CI 작업이 실패합니다. 주석은 테스트를 실패시키지 않습니다. 낮은 점수에서 테스트를 실패시키려면 [평가자](#evaluators)를 참고하세요. Phoenix로의 업로드가 실패하면 플러그인은 경고를 기록하고 테스트 결과는 바뀌지 않습니다.

```yaml title=".github/workflows/evals.yml"
name: evals
on: pull_request
concurrency: evals

jobs:
  evals:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install "arize-phoenix-client[pytest]"
      - run: pytest tests/evals
        env:
          PHOENIX_ENDPOINT: ${{ secrets.PHOENIX_ENDPOINT }}
          PHOENIX_API_KEY: ${{ secrets.PHOENIX_API_KEY }}
```

플러그인은 실험의 메타데이터에 Git 커밋을 `git_sha`로 추가합니다.

!!! warning

    동시에 실행되면서 같은 데이터셋에 쓰는 두 작업은 서로의 예제를 제거할 수 있습니다. 한 번에 작업 하나만 실행하세요. 워크플로의 `concurrency` 줄이 이 역할을 합니다. 브랜치마다 자체 데이터셋을 주려면 `PHOENIX_TEST_DATASET`을 설정하세요(예: `support-agent-regression-${GITHUB_HEAD_REF}`). 이 변수는 모든 테스트를 하나의 데이터셋에 넣습니다.

## Phoenix의 결과

각 테스트 실행은 데이터셋의 **Experiments** 탭에 실험을 추가합니다. 실험에서 `evals["pass"].score == 0` 필터는 실패한 테스트만 표시합니다. 각 테스트 사례에는 주석, 출력 또는 오류, 입력이 표시됩니다.

![실험에서 실패한 refund-after-30-days 테스트 사례의 세부 정보. 레이블이 fail인 pass 주석, 어서션 오류, 테스트의 입력이 있습니다](../../../../phoenix/img/assets_images_phoenix-docs-images_evaluation_integrations_pytest-failed-run.webp)

## 평가자

| 메서드 | 용도 |
| --- | --- |
| `log_evaluation(name, score, label, explanation)` | 테스트가 계산한 값을 기록합니다. 모든 인수는 키워드 인수입니다. |
| `evaluate(evaluator, **inputs)` | 테스트에서 평가자를 실행합니다. 결과를 반환하므로 결과에 대해 어서션할 수 있습니다. 평가자가 오류를 발생시키면 테스트가 실패합니다. |
| `@pytest.mark.phoenix(evaluators=[...])` | 각 테스트 사례 이후에 평가자를 실행합니다. 각 평가자는 매개변수 이름에 따라 `output`, `input`, `trace_id`와 테스트 매개변수를 받습니다. 평가자가 오류를 발생시키면 Phoenix가 오류를 기록하고 테스트 결과는 바뀌지 않습니다. |

평가자는 숫자, 불리언, 레이블 또는 `{"name": "cites-policy", "score": 1.0}` 같은 딕셔너리를 반환하는 함수입니다. `arize-phoenix-evals`의 평가자도 동작합니다. `run_experiment`용 평가자는 여기에서 변경 없이 동작합니다. 실행은 주석 이름마다 마지막에 기록된 값 하나를 유지합니다.

어서션만 테스트를 실패시킵니다. 낮은 점수에서 테스트를 실패시키려면 `evaluate()`의 결과에 대해 어서션하세요. 다음 테스트를 `tests/evals/test_support_agent.py`에 추가하세요.

```python
from phoenix.client.pytest import evaluate

def cites_policy(output, policy):
    return {"name": "cites-policy", "score": float(policy in output["answer"])}

@pytest.mark.phoenix(dataset="support-agent-regression")
@pytest.mark.parametrize(
    "message,policy",
    [("My headphones broke 45 days after delivery. Can I get a refund?", "refund policy")],
    ids=["refund-after-30-days"],
)
def test_cites_policy(message: str, policy: str) -> None:
    answer = answer_customer(message)
    log_output({"answer": answer})
    result = evaluate(cites_policy, output={"answer": answer}, policy=policy)
    assert result["score"] == 1.0
```

LLM 심사자로 평가하려면 [분류기](../how-to-evals/custom-llm-evaluators.md)를 `evaluate()`에 전달합니다. 어서션이 없으면 낮은 점수는 기록되지만 CI를 실패시키지 않습니다. 심사자에는 제공자의 API 키가 필요하며, 여기서는 `ANTHROPIC_API_KEY`입니다. 다음 테스트를 같은 파일에 추가하세요.

```python
from phoenix.evals import LLM, create_classifier

correctness = create_classifier(
    name="correctness",
    llm=LLM(provider="anthropic", model="claude-sonnet-4-5"),
    prompt_template=(
        "Customer: {{message}}\nSupport agent: {{answer}}\n"
        'Reply "correct" if the agent resolves the request accurately, otherwise "incorrect".'
    ),
    choices={"correct": 1.0, "incorrect": 0.0},
)

@pytest.mark.phoenix(dataset="support-agent-regression")
@pytest.mark.parametrize(
    "message", ["Where is order 51907? It was due on Tuesday."], ids=["late-delivery"]
)
def test_correctness(message: str) -> None:
    answer = answer_customer(message)
    log_output({"answer": answer})
    evaluate(correctness, message=message, answer=answer)
```

Phoenix는 각 평가를 테스트의 트레이스와 별도로 추적합니다. 주석의 트레이스를 열려면 트레이스 아이콘을 선택하세요.

## 옵션

### 마커 인수

| 인수 | 설명 | 기본값 |
| --- | --- | --- |
| `dataset` | 데이터셋 이름. | `.py`를 뺀 테스트 파일 경로(예: `tests/evals/test_support_agent`) |
| `dataset_description` | 데이터셋의 설명. | |
| `experiment_description` | 각 실험의 설명. | |
| `experiment_metadata` | 모델과 매개변수 같은 각 실험의 메타데이터. 다른 커밋을 기록하려면 `git_sha`를 설정하세요. | `git_sha`, 현재 Git 커밋 |
| `evaluators` | 각 테스트 사례 이후에 실행할 평가자. | |
| `repetitions` | 각 테스트 사례를 실행할 횟수. 각 반복은 pytest 항목이자 실험의 실행입니다. | `1` |

같은 데이터셋에 쓰는 테스트는 서로 다른 설명이나 메타데이터를 설정하면 안 됩니다. 그렇게 하면 pytest가 오류와 함께 중지됩니다.

### 환경 변수

| 변수 | 설명 | 기본값 |
| --- | --- | --- |
| `PHOENIX_ENDPOINT` | Phoenix 서버의 URL. | `http://127.0.0.1:6006` |
| `PHOENIX_API_KEY` | 인증이 켜져 있는 경우의 API 키. | |
| `PHOENIX_TEST_TRACKING` | `false`, `0`, `off`, `no`는 기록하지 않고 테스트를 실행합니다. | 기록 켜짐 |
| `PHOENIX_TEST_DATASET` | 모든 테스트의 데이터셋 이름. | |
| `PHOENIX_TEST_REPETITIONS` | `repetitions`를 설정하지 않은 테스트의 반복 횟수. | `1` |

`PHOENIX_TEST_` 변수의 값이 잘못되면 pytest가 오류와 함께 중지됩니다. 다른 연결 변수는 [환경 변수](https://arize.com/docs/phoenix/sdk-api-reference#environment-variables)를 참고하세요.

데이터셋 이름은 다음 중 가장 먼저 설정된 것에서 가져옵니다. `PHOENIX_TEST_DATASET`, `pytest.ini`의 `phoenix_dataset` 옵션, `dataset` 마커 인수, 파일 경로 순입니다.

### 데이터셋 업데이트

| 실행 | 데이터셋에 미치는 영향 |
| --- | --- |
| 전체 실행: 디렉터리 또는 경로 없음 | 수집된 테스트와 일치하는 새 데이터셋 버전. 삭제된 테스트의 예제는 포함되지 않습니다. |
| 부분 실행: `-k`, `-m`, `--lf`, 파일 또는 테스트 ID | 새 예제와 변경된 예제가 추가됩니다. 나머지 예제는 유지됩니다. |

`pytest-xdist`(`pytest -n`)를 사용하면 실행이 실험 하나를 기록합니다.

## 다음 단계

- [프로젝트 평가자 모니터링하기](../project-evaluators/monitor.md): 실제 트래픽에 대한 평가자의 상태와 결과를 다룹니다.
- [Vitest와 Jest로 CI에서 평가하기](vitest-jest.md): TypeScript로 작성한 같은 테스트입니다.
- [Harbor로 CI에서 에이전트 평가하기](harbor-ci.md): pass@1과 pass@k로 게이트를 두는 샌드박스 에이전트 태스크입니다.
