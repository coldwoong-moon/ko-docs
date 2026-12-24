<!-- 원문: https://arize.com/docs/phoenix/learn/ci-checks | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# CI에 중요한 검사 추가하기

코드가 변경될 때 평가 테스트나 반복되는 Harbor 에이전트 시도를 실행하고, 어떤 결과가 CI를 실패시킬지 선택하고, 기록된 실행을 Phoenix에서 살펴봅니다.

[릴리스 결정](ship-decision.md)은 검토한 버전을 설명합니다. 이후의 변경이 오늘 통과한 동작을 망가뜨릴 수 있습니다. 지속적 통합(**CI**)은 코드가 변경될 때 테스트를 실행하므로 검토하는 동안 이런 회귀를 잡아낼 수 있습니다.

두 가지 방법 중 하나로 변경마다 [Wonder Toys](https://github.com/Arize-ai/project-rosetta-stone) 구매 검사를 실행합니다. pytest 방식은 [앞선 수업의 코드 검사](code-checks.md)를 평가 테스트로 실행합니다. Harbor 방식은 [구매 태스크](harbor-agent-tests.md)를 매번 새 샌드박스에서 세 번 실행합니다. 두 방식 모두 결과를 Phoenix 실험으로 기록합니다.

## 시작하기 전에

복제한 Wonder Toys 저장소(`project-rosetta-stone`), `uv`, 실행 중인 [Phoenix 인스턴스](capture-first-run.md#step-1-start-phoenix)를 사용하세요.

- **pytest 방식:** Python 3.11. 테스트는 모델 API를 호출하지 않습니다.
- **Harbor 방식:** Python 3.12, Docker, [앞서 설정한 Anthropic API 키](capture-first-run.md). 에이전트는 시도마다 모델 API를 호출합니다. 먼저 [Harbor로 샌드박스에서 실행할 수 있는 에이전트 테스트하기](harbor-agent-tests.md)를 마치세요.

## 1단계: CI가 강제할 요구 사항 선택하기

릴리스 결정에서 변경 뒤에도 계속 동작해야 하는 요구 사항으로 시작하세요.

- **애플리케이션 결과:** 저장된 상품 ID와 수량이 확인된 장바구니와 일치합니다. 코드 평가자로 비교하세요.
- **답변 품질:** 추천이 쇼핑객의 예산을 지킵니다. [LLM 심사자 작성하고 검증하기](llm-judge.md)의 검증된 LLM 심사자를 사용하세요.

둘 다 검사가 될 수 있습니다. 검사는 어떤 결과를 허용할지 명시해야 합니다. 점수를 기록하는 것만으로는 CI가 실패하지 않습니다.

실습 예에서는 저장된 주문 요구 사항을 사용하세요. 그런 다음 CI가 이를 어떻게 실행할지 선택하세요.

| | pytest 방식 | Harbor 방식 |
| --- | --- | --- |
| **실행 대상** | 새 프로세스에서 직접 호출하는 구매 도구 | 새 샌드박스에서 쇼핑객의 요청을 처리하는 전체 에이전트 |
| **확인 대상** | 코드 평가자로 저장된 주문 확인 | 태스크의 검증기로 저장된 주문 확인 |
| **반복** | 한 번 | 시도 3번 |
| **CI가 실패하는 조건** | 실패한 `assert` | 통과한 시도의 비율인 pass@1에 대한 게이트 |

pytest 방식은 구매 도구를 확인합니다. Harbor 방식은 에이전트가 구매를 완료하는지 확인하며, 에이전트가 매번 다르게 동작할 수 있으므로 반복합니다.

## 2단계: 검사를 실행하고 기록하기

=== "pytest"

    제공된 [구매 평가 테스트](https://github.com/Arize-ai/project-rosetta-stone/blob/main/academy/evaluations/ci/test_purchase_outcome.py)를 여세요. 이 테스트는 `@pytest.mark.phoenix(dataset="wonder-toys-ci")`를 사용해 Phoenix에 테스트를 기록합니다.

    - `log_output`은 저장된 주문을 기록합니다.
    - `log_evaluation`은 `ordered_items_match` 점수와 설명을 기록합니다.
    - `assert`는 테스트의 통과 여부를 결정합니다. 단언이 실패하면 pytest가 실패하고, 레이블이 `fail`이고 점수가 0인 `pass` 주석이 기록됩니다.

    Wonder Toys 저장소 루트에서 다음을 실행하세요.

    ```bash
    PHOENIX_ENDPOINT=http://localhost:6006 \
    uv run --python 3.11 \
      --with-requirements phoenix/langchain-py/backend/requirements.txt \
      --with 'arize-phoenix-client[pytest]' \
      --with arize-phoenix-evals \
      --with pytest \
      python -m pytest academy/evaluations/ci -q
    ```

    엔드포인트를 자신의 Phoenix 주소로 바꾸세요. 그 인스턴스에 인증이 필요하면 `PHOENIX_API_KEY`를 설정하세요.

    명령이 끝나면 Phoenix에서 **Datasets & Experiments → wonder-toys-ci → Experiments**를 여세요. 최신 실험을 선택하고 평가자 결과와 테스트의 `pass` 주석을 모두 살펴보세요.

    ![저장된 주문 위에 ordered_items_match와 pass 주석이 모두 1.00으로 표시된 pytest 구매 테스트의 예제 실행 세부 정보](../../../phoenix/img/assets_images_phoenix-docs-images_learn_ci-checks-phoenix-2026-12.webp)

    *구매 평가와 pytest 단언이 Phoenix의 같은 실행에 기록됩니다.*

    ??? note "애플리케이션과 평가자의 단위 테스트는 어떻게 하나요?"

        별도의 [단위 테스트 스위트](https://github.com/Arize-ai/project-rosetta-stone/tree/main/academy/evaluations/tests)가 알려진 평가자 실수와 애플리케이션 동작을 확인합니다. 워크플로는 기록되는 평가 테스트와 함께 이 테스트를 실행합니다.

        ```bash
        uv run --python 3.11 \
          --with-requirements phoenix/langchain-py/backend/requirements.txt \
          --with arize-phoenix-evals \
          --with pytest \
          python -m pytest academy/evaluations/tests -q
        ```

        이 스위트는 Phoenix가 기록하는 마커가 붙은 테스트와 별개입니다. 예상 출력:

        ```text
        .......................                         [100%]
        23 passed in 0.80s
        ```

=== "Harbor"

    [Harbor로 샌드박스에서 실행할 수 있는 에이전트 테스트하기](harbor-agent-tests.md)의 구매 태스크에는 저장된 주문을 확인하는 검증기가 이미 있습니다. 이제 3번 실행하세요. 각 시도는 새 샌드박스에서 시작하므로 결과가 서로 영향을 주지 않습니다.

    Wonder Toys 저장소 루트에서 애플리케이션 파일을 준비하세요.

    ```bash
    uv run --python 3.12 python -m academy.harbor.prepare
    ```

    그런 다음 Phoenix 플러그인과 함께 시도 3번을 실행하세요.

    ```bash
    export ANTHROPIC_API_KEY=<your-anthropic-key>
    PYTHONPATH=. PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006 \
    uv run --python 3.12 --with 'arize-phoenix-client[harbor]' \
      harbor run -p academy/harbor/purchase-confirmed \
      -a academy.harbor.adapter:WonderToysAgent \
      -k 3 --job-name purchase-ci --jobs-dir academy/harbor/jobs \
      --artifact /app/order-state.json \
      --plugin arize-phoenix \
      --plugin-kwarg experiment_name=wonder-toys-purchase-ci \
      --yes
    ```

    - `-k 3`은 태스크를 3번 시도합니다.
    - `academy.harbor.adapter:WonderToysAgent`는 앞선 수업의 헬퍼처럼 기존 Wonder Toys 에이전트를 실행합니다.
    - `--job-name purchase-ci`는 작업을 `academy/harbor/jobs/purchase-ci/`에 저장합니다. Harbor는 이름이 같은 작업을 이어서 실행하므로 새 실행을 시작하려면 새 이름을 사용하세요.

    엔드포인트를 자신의 Phoenix 주소로 바꾸세요. 그 인스턴스에 인증이 필요하면 `PHOENIX_API_KEY`를 설정하세요.

    Phoenix에서 `harbor-task/phoenix-academy/purchase-confirmed` 데이터셋을 열고 `wonder-toys-purchase-ci` 실험을 선택하세요. 시도마다 하나씩 3개의 실행이 있습니다. 앞선 수업처럼 각 실행에서 `infra_ok`를 먼저 읽고 그다음 `reward`를 읽으세요.

    실험의 평균 `reward`가 **pass@1**, 즉 올바른 주문을 저장한 시도의 비율입니다. 구매는 매번 성공해야 하므로 이 요구 사항에는 pass@1 = 1.00이 필요합니다. 즉, 시도 3번이 모두 통과해야 합니다. 시도 하나가 실패하면 그 트레이스를 열어 에이전트가 무엇을 다르게 했는지 확인하세요.

    시도가 실패해도 `harbor run`은 오류 없이 끝나므로 CI에는 게이트가 필요합니다. [pass@1과 pass@k로 게이트 만들기](../evaluation/integrations/harbor-ci.md#gate-on-pass1-and-passk)의 게이트 스크립트를 `scripts/check_harbor_job.py`로 복사한 다음 작업에 실행하세요.

    ```bash
    python3 scripts/check_harbor_job.py academy/harbor/jobs/purchase-ci --min-pass-at-1 1.0
    ```

    스크립트는 pass@1과 pass@3을 출력하고 pass@1이 1.00보다 낮으면 코드 1로 종료합니다.

## 3단계: 풀 리퀘스트에서 검사 반복하기

=== "pytest"

    로컬 실행으로 동작하는 테스트가 준비되었습니다. 제공된 [GitHub Actions 워크플로](https://github.com/Arize-ai/project-rosetta-stone/blob/main/.github/workflows/academy-checks.yml)를 열어 코드가 변경될 때 어떻게 실행되는지 살펴보세요.

    - **트리거:** 풀 리퀘스트가 `academy/**`, `phoenix/langchain-py/**`, 공유 평가 파일, 또는 워크플로 자체를 변경합니다.
    - **실행:** 단위 테스트 스위트와 마커가 붙은 구매 평가 테스트를 실행합니다.
    - **결과:** 테스트가 실패하면 워크플로 검사가 실패합니다. 기록이 설정되어 있으면 Phoenix도 마커가 붙은 실행을 받습니다.

    이 검사는 제공된 [`phoenix/langchain-py`](https://github.com/Arize-ai/project-rosetta-stone/tree/main/phoenix/langchain-py) 백엔드를 다룹니다. `no-observability/langchain-py`의 연습용 앱을 다루려면 테스트와 워크플로의 `paths`를 모두 수정하세요.

    저장소의 `.github/workflows/` 아래에 워크플로를 추가하고 [`PHOENIX_ENDPOINT`](https://arize.com/docs/phoenix/sdk-api-reference#environment-variables)와 필요하면 `PHOENIX_API_KEY`를 [저장소 비밀](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions)로 설정하세요. 러너가 그 엔드포인트에 접근할 수 있어야 합니다. 러너의 `localhost`는 러너 자신입니다.

    엔드포인트가 설정되어 있지 않으면 이 워크플로는 [`PHOENIX_TEST_TRACKING=0`](../evaluation/integrations/pytest.md#environment-variables)을 설정합니다. 테스트는 여전히 실행되고 CI를 실패시킬 수 있지만 Phoenix로는 아무것도 전송되지 않습니다. 업로드 문제는 경고로 보고되며, CI 결과는 테스트 단언이 결정합니다.

    해당하는 풀 리퀘스트를 푸시한 뒤 [**Checks** 탭](https://docs.github.com/en/pull-requests/reference/status-checks#checks)에서 **Phoenix Academy checks**와 그 `purchase-checks` 작업을 살펴보세요. 테스트가 실행되는지, 그리고 기록이 활성화되어 있으면 실험이 Phoenix에 나타나는지 확인하세요.

=== "Harbor"

    제공된 워크플로는 pytest 검사만 실행합니다. Harbor 방식을 추가하려면 [워크플로](https://github.com/Arize-ai/project-rosetta-stone/blob/main/.github/workflows/academy-checks.yml)의 `jobs:` 섹션에 다음 작업을 추가하세요. 워크플로 실행마다 새 작업 이름으로 2단계의 명령을 실행한 다음 게이트를 실행합니다.

    ```yaml
      purchase-harbor:
        runs-on: ubuntu-latest
        env:
          HARBOR_JOB: purchase-ci-${{ github.run_id }}-${{ github.run_attempt }}
        steps:
          - uses: actions/checkout@v4
          - uses: actions/setup-python@v5
            with:
              python-version: "3.12"
          - run: python -m pip install uv
          - run: uv run --python 3.12 python -m academy.harbor.prepare
          - name: Run the purchase task 3 times
            env:
              PYTHONPATH: .
              ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
              PHOENIX_COLLECTOR_ENDPOINT: ${{ secrets.PHOENIX_ENDPOINT }}
              PHOENIX_API_KEY: ${{ secrets.PHOENIX_API_KEY }}
            run: >-
              uv run --python 3.12 --with 'arize-phoenix-client[harbor]'
              harbor run -p academy/harbor/purchase-confirmed
              -a academy.harbor.adapter:WonderToysAgent
              -k 3 --job-name "$HARBOR_JOB" --jobs-dir academy/harbor/jobs
              --artifact /app/order-state.json
              --plugin arize-phoenix --yes
          - name: Require every trial to pass
            run: python scripts/check_harbor_job.py "academy/harbor/jobs/$HARBOR_JOB" --min-pass-at-1 1.0
    ```

    `ANTHROPIC_API_KEY`, `PHOENIX_ENDPOINT`, 그리고 필요하면 `PHOENIX_API_KEY`를 [저장소 비밀](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions)로 추가하세요. GitHub 호스팅 Ubuntu 러너에는 Docker가 있으므로 Harbor가 러너에서 샌드박스를 빌드합니다.

    pytest 방식과 달리 Phoenix 플러그인은 Phoenix에 접근할 수 없으면 Harbor 작업을 중지하고 CI 검사가 실패합니다. 이 작업을 추가하기 전에 엔드포인트를 설정하세요. 작업을 실행할 때마다 시도 3번에 대한 모델 API 호출이 발생합니다.

    워크플로를 실행할 때마다 `harbor-task/phoenix-academy/purchase-confirmed` 데이터셋에 실험이 하나씩 추가됩니다. 기본 이름은 `purchase-ci-<run ID>-1`처럼 작업 이름으로 시작합니다.

## 4단계: 모델 평가에 같은 패턴 적용하기

구매 예는 코드 평가자를 사용하지만 LLM 심사자도 CI의 일부가 될 수 있습니다. 예산 요구 사항의 경우 다음과 같이 하세요.

- 검토한 쇼핑 케이스에 애플리케이션을 실행하고 답변을 기록하세요.
- 검증된 예산 심사자를 적용하고 레이블과 설명을 기록하세요.
- 릴리스 요구 사항의 허용 규칙을 단언하세요. 실패, `needs_review`, 실행 오류가 그 규칙에 어떤 영향을 줄지 결정하세요.

변동을 이해해야 할 때는 반복을 사용하세요. 이 테스트는 모델 API를 호출하며 [LLM 심사자](llm-judge.md)가 사용하는 제공자 자격 증명이 필요합니다.

Phoenix의 [인라인 평가 예제](../evaluation/integrations/pytest.md#evaluators)는 평가자 결과를 기록하고 단언하는 방법을 보여 줍니다. 테스트 마커에 연결된 평가자는 근거를 기록하지만 테스트를 자동으로 실패시키지는 않습니다. 명시적인 단언이 있어야 요구 사항을 강제할 수 있습니다.

Harbor 검증기도 심사자를 호출할 수 있지만, 그러면 보상은 더 이상 저장된 상태에 대한 결정적 검사가 아닙니다. 저장된 주문 검사는 검증기에 유지하고 심사자는 별도의 보상 키로 기록하세요.

CI는 알려진 요구 사항을 반복해서 확인합니다. [새 실행을 평가하고 테스트 업데이트하기](production-evals.md)에서는 테스트 집합이 다루지 않은 요청을 검토하고 이를 사용해 다음 검사를 개선합니다.
