<!-- 원문: https://arize.com/docs/phoenix/learn/run-experiment | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Phoenix 데이터셋 실험 실행하기

같은 쇼핑 요청에 원래 에이전트와 수정한 에이전트를 실행하고 답변과 평가 결과를 기록합니다.

[플레이그라운드](playground-evals.md)에서는 모델 호출 하나에 예산 지침을 시도했습니다. 이제 에이전트가 다른 요청을 처리할 때도 도움이 되는지 확인합니다.

[실험](../datasets-and-experiments/how-to-experiments/running-experiments.md)을 사용하면 저장된 요청에 애플리케이션의 한 버전을 실행하고 답변과 평가 결과를 함께 보관할 수 있습니다. Wonder Toys의 각 버전에 대해 하나씩 실행합니다.

- 원래 [Wonder Toys](https://github.com/Arize-ai/project-rosetta-stone) 에이전트.
- 예산 지침을 추가한 같은 에이전트.

두 버전은 데이터셋의 요청에 대해 새 답변을 생성하고, 같은 예산 심사자가 답변을 확인합니다. 그러면 지침이 어디서 도움이 되었고 어디서 그렇지 않았는지 확인하는 데 필요한 결과가 생깁니다.

[다이어그램: 프롬프트만 다른 두 실험](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/prompt-variant-experiments.html?theme=light&layout=wide&v=1f945907ed411369)

## 시작하기 전에

Python 3.11과 `uv`가 있는 환경에서 복제한 Wonder Toys 저장소(`project-rosetta-stone`)를 사용하세요. 명령을 실행하기 전에 다음을 준비하세요.

- [첫 에이전트 실행 기록하기](capture-first-run.md)의 Phoenix와 Chroma. 둘 다 실행 중이어야 합니다. Chroma는 Wonder Toys가 상품 검색에 사용하는 데이터베이스입니다.
- [실패를 대표 케이스로 바꾸기](build-test-cases.md)의 `wonder-toys-shopping` 데이터셋에 저장된 쇼핑 요청.
- [LLM 심사자 작성하고 검증하기](llm-judge.md)의 루브릭과 [플레이그라운드](playground-evals.md)에서 저장한 지침.

명령은 `no-observability/langchain-py/.env.local`에서 [앞서 설정한 Anthropic API 키](capture-first-run.md)를 읽습니다. 에이전트와 심사자 모두를 위해 모델 API를 호출합니다.

모든 실행은 새 대화를 시작하므로, 이전 메시지 없이도 의미가 통하는 상품 검색 요청을 사용하세요. 이 실습에서는 주문을 구매하거나 취소하는 요청을 제외하세요.

## 1단계: 비교 계획하기

같은 요청으로 두 에이전트 버전을 테스트하기 위해 실험은 다음을 사용합니다.

- **[데이터셋](../datasets-and-experiments/concepts-datasets.md):** 테스트 케이스 모음입니다. 여기서 각 케이스에는 두 버전 모두에 보낼 쇼핑 요청이 들어 있습니다.
- **[태스크](../datasets-and-experiments/how-to-experiments/running-experiments.md#create-a-task):** 케이스 하나에 애플리케이션을 실행하는 함수입니다. 여기서는 Wonder Toys를 호출하고, 에이전트가 도구를 사용하게 하고, 최종 답변을 반환합니다.
- **[평가자](../datasets-and-experiments/how-to-experiments/using-evaluators.md):** 결과에 대한 검사입니다. 여기서는 예산 심사자가 각 추천이 쇼핑객의 한도를 지키는지 확인합니다.

![35, 1, 25달러 미만의 예산을 가진 저장된 쇼핑 요청 세 개와 기대 동작이 표시된 Phoenix wonder-toys-shopping 데이터셋](../../../phoenix/img/assets_images_phoenix-docs-images_learn_run-experiment-inputs-2026-12.webp)

*input 열에는 두 에이전트 버전이 답할 쇼핑 요청이 있습니다. 저장된 output 열은 기대 동작을 설명합니다.*

제공된 [`academy/evaluations/run_experiment.py`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/evaluations/run_experiment.py)가 이 부분들을 연결합니다. 동작 방식을 살펴본 다음 두 버전을 실행합니다.

- **`baseline`:** 에이전트의 원래 프롬프트.
- **`budget-rule`:** 원래 프롬프트에 [`budget-rule.txt`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/evaluations/prompts/budget-rule.txt)의 지침을 더한 것.

프롬프트 변경을 평가할 수 있도록 두 실행에서 모델, 도구, 데이터셋 버전, 예산 심사자를 같게 유지하세요.

## 2단계: 실험이 실행되는 방식 이해하기

[`academy/evaluations/run_experiment.py`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/evaluations/run_experiment.py)를 여세요. 이 스크립트는 [`phoenix/langchain-py`](https://github.com/Arize-ai/project-rosetta-stone/tree/main/phoenix/langchain-py)에 제공된 에이전트를 직접 실행하므로 `no-observability/langchain-py`의 연습용 앱을 편집한 내용은 포함되지 않습니다.

`main`에서 스크립트는 에이전트를 준비하고 데이터셋을 불러옵니다. 이전 수업에서 살펴본 [`budget_judge.py`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/evaluations/budget_judge.py)의 심사자도 다시 사용합니다.

먼저 `main` 안에서 `task` 함수를 찾으세요.

```python
def task(example: dict) -> str:
    messages = _lc_messages(
        [{"role": "user", "content": example["input"]["input"]}],
        "academy-shopper",
    )
    result = agent.invoke({"messages": messages}, config={"recursion_limit": 25})
    final = result["messages"][-1]
    if not isinstance(final, AIMessage) or final.tool_calls:
        raise RuntimeError("Agent stopped without a final answer")
    answer = answer_text(final.content)
    if not answer:
        raise RuntimeError("Agent returned an empty answer")
    return answer
```

이 함수는 상품 검색을 포함해 **전체 에이전트**를 실행하고 최종 답변을 반환합니다.

- `example["input"]`은 데이터셋 예제의 입력 객체입니다. 두 번째 `["input"]`은 그 안에 저장한 쇼핑 요청을 읽습니다.
- `_lc_messages`는 그 요청을 Wonder Toys가 사용하는 메시지 형식으로 변환합니다. 각 호출은 새 메시지로 시작합니다.
- `agent.invoke`는 에이전트와 도구를 실행합니다. `answer_text`는 최종 텍스트를 추출하고, 검사는 끝나지 않았거나 빈 응답을 거부합니다.

다음으로 바로 아래에 있는 `budget_compliance_judge` 함수를 찾으세요. 실행기는 이 평가자를 통해 기존 예산 심사자를 호출합니다.

```python
@create_evaluator(name="budget_compliance_judge", kind="llm", direction="maximize")
def budget_compliance_judge(input: dict, output: str):
    return evaluate_budget(judge, input["input"], output)
```

여기서 `input`은 저장된 쇼핑 요청을, `output`은 **`task`가 반환한 새 답변**을 담습니다. 평가자는 둘 다 예산 심사자에게 보냅니다. 심사자는 루브릭을 사용해 레이블을 선택합니다. 데이터셋의 `expected_behavior` 텍스트는 이 검사에 사용되지 않습니다.

마지막으로 이 함수들 아래에서 `run_experiment(...)` 호출을 찾으세요. 핵심 인수가 워크플로를 연결합니다.

```python title="Core arguments in the existing experiment call"
experiment = run_experiment(
    dataset=dataset,
    task=task,
    evaluators=[budget_compliance_judge],
    client=client,
    experiment_name=f"wonder-toys-{args.variant}",
    repetitions=args.repetitions,
)
```

메타데이터, 타임아웃, 재시도 설정을 포함한 기존 호출을 유지하세요. Phoenix는 케이스와 반복마다 `task`를 호출하고, 각 답변을 `budget_compliance_judge`로 보내고, 결과를 함께 저장합니다. 메타데이터는 어떤 프롬프트, 모델, 루브릭, 패키지 버전이 결과를 만들었는지 기록합니다.

같은 패턴을 다른 애플리케이션에도 적용할 수 있습니다. 답변을 반환하는 태스크를 제공한 다음 그 답변을 확인하는 평가자를 제공하세요. 이제 원래 프롬프트로 이 워크플로를 실행합니다.

## 3단계: 원래 버전 실행하기

먼저 원래 에이전트를 실행합니다. 수정한 버전과 비교할 때 이 답변과 예산 점수를 사용합니다. Wonder Toys 저장소 루트에서 다음을 실행하세요.

```bash
uv run --python 3.11 \
  --with-requirements phoenix/langchain-py/backend/requirements.txt \
  python -m academy.evaluations.run_experiment \
  --variant baseline --repetitions 2 \
  --env-file no-observability/langchain-py/.env.local \
  --phoenix-url http://localhost:6006
```

자신의 설정에 맞는 주소를 사용하세요.

- Phoenix가 다른 주소에서 실행되면 `http://localhost:6006`을 바꾸세요.
- 앱의 `.env.local`을 다른 곳에 설정했다면 그 경로를 `--env-file`에 사용하세요.
- Chroma가 `http://localhost:8000`에 있지 않으면 `--chroma-url YOUR_CHROMA_URL`을 추가하세요.

스크립트는 시작하기 전에 상품 컬렉션을 사용할 수 있는지 확인합니다.

케이스가 3개이고 `--repetitions 2`이면 에이전트가 6번 실행됩니다. 데이터셋에 케이스가 더 많으면 횟수도 늘어납니다. 케이스를 반복하면 에이전트가 일관되게 응답하는지 확인하는 데 도움이 됩니다.

## 4단계: 같은 케이스에 수정한 버전 실행하기

이제 지침을 추가한 에이전트를 실행하세요.

- 첫 번째 명령의 출력에서 **Dataset version:**으로 시작하는 줄을 찾으세요.
- 그 레이블 뒤의 ID를 복사해 아래의 `YOUR_DATASET_VERSION` 자리에 사용하세요.
- 전과 같은 Phoenix와 Chroma 주소로 명령을 실행하세요.

```bash
uv run --python 3.11 \
  --with-requirements phoenix/langchain-py/backend/requirements.txt \
  python -m academy.evaluations.run_experiment \
  --variant budget-rule --repetitions 2 \
  --dataset-version YOUR_DATASET_VERSION \
  --env-file no-observability/langchain-py/.env.local \
  --phoenix-url http://localhost:6006
```

데이터셋 버전을 지정하면 실행 사이에 누군가 데이터셋을 편집하더라도 두 실험이 같은 케이스를 사용합니다.

## 5단계: 기록된 실험 열기

두 명령이 모두 끝나면 Phoenix에서 결과를 여세요.

- 두 명령 중 하나가 출력한 실험 링크를 따르거나 **Datasets & Experiments → wonder-toys-shopping → Experiments**를 여세요.
- `wonder-toys-baseline`과 `wonder-toys-budget-rule`을 찾으세요.
- 둘 다 예상한 실행 횟수를 갖고 있고 명령이 `Task errors: 0; evaluation errors: 0`을 보고하는지 확인하세요.

![budget_compliance_judge 점수, 반복 2회, 실행 6회씩을 가진 wonder-toys-baseline과 wonder-toys-budget-rule 실험을 나열한 Phoenix](../../../phoenix/img/assets_images_phoenix-docs-images_learn_run-experiment-experiments-2026-12.webp)

*두 실험은 같은 데이터셋 버전을 사용합니다. 각 실험에는 에이전트의 답변, 예산 판단, 연결된 트레이스가 들어 있습니다.*

결과를 확인할 때 다음 결과를 구분하세요.

- **실행 오류:** 에이전트나 평가자 호출이 정상적으로 완료되지 않았습니다.
- **`fail`:** 완료된 답변이 예산 요구 사항을 충족하지 않는다고 심사자가 결정했습니다.
- **`needs_review`:** 심사자가 결정할 수 없었으며 답변은 점수 없이 남습니다.

두 버전 모두 같은 데이터셋 버전에 대한 완전한 결과를 갖추었다면 비교할 준비가 된 것입니다. [결과와 에이전트 단계 비교하기](compare-experiments.md)로 계속해 답변과 트레이스를 살펴본 다음, 무엇이 개선되었고 무엇에 아직 주의가 필요한지 결정하세요.
