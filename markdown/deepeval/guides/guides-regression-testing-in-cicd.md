<!-- 원문: https://deepeval.com/guides/guides-regression-testing-in-cicd | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CI/CD에서 LLM 시스템 회귀 테스트하기

회귀 테스트는 LLM 시스템의 성능이 시간이 지나면서 저하되지 않게 하며, CI/CD 환경보다 이를 수행하기 좋은 곳은 없습니다. `deepeval`은 `deepeval test run` 명령을 통한 Pytest와의 깊은 통합으로 누구나 CLI에서 LLM 시스템(RAG 파이프라인일 수도 있고 LLM 자체일 수도 있습니다)의 출력을 쉽게 회귀 테스트할 수 있게 해 줍니다.

!!! info "Info"
    이 안내서는 GitHub Actions를 예로 들어 CI/CD 파이프라인에 `deepeval`을 포함하는 방법을 보여 줍니다.

## 테스트 파일 만들기

`deepeval`은 평가 데이터셋의 행을 단위 테스트 케이스로 다루며, 연구로 뒷받침되는 다양한 LLM 평가 지표를 제공합니다. `test_<name>.py` 파일에 이를 정의해 회귀 테스트를 구현할 수 있습니다.

```python title="test_file.py"
import pytest

from deepeval import assert_test
from deepeval.metrics import HallucinationMetric, AnswerRelevancyMetric
from deepeval.test_case import LLMTestCase
from deepeval.dataset import EvaluationDataset

first_test_case = LLMTestCase(input="...", actual_output="...")
second_test_case = LLMTestCase(input="...", actual_output="...")
dataset = EvaluationDataset(
    test_cases=[first_test_case, second_test_case]
)

@pytest.mark.parametrize(
    "test_case",
    dataset.test_cases,
)
def test_example(test_case: LLMTestCase):
    metric = AnswerRelevancyMetric(threshold=0.5)
    assert_test(test_case, [metric])
```

!!! tip "Tip"
    위에 나온 예제에서 `LLMTestCase`는 시연 목적으로만 하드코딩되어 있습니다. 대신 더 확장 가능한 방식으로 [`deepeval`이 제공하는 데이터셋을 불러오는 세 가지 방법](../docs/evaluation-datasets.md#load-an-existing-dataset) 중 하나를 선택하는 것을 목표로 하세요.

테스트 파일이 동작하는지 확인하려면 `deepeval test run`을 실행하세요(TypeScript에서는 스크립트를 직접 실행하세요).

```bash
deepeval test run test_file.py
```

## YAML 파일 설정하기

모든 풀 또는 푸시 요청마다 `deepeval test run`을 실행하는 GitHub 워크플로를 설정하려면 `.yaml` 파일을 정의하세요.

```yaml title=".github/workflows/regression.yml"
name: LLM Regression Test

on:
  push:
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@v2

      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: "3.10"

      - name: Install Poetry
        run: |
          curl -sSL https://install.python-poetry.org | python3 -
          echo "$HOME/.local/bin" >> $GITHUB_PATH

      - name: Install Dependencies
        run: poetry install --no-root

      - name: Run DeepEval Unit Tests
        run: poetry run deepeval test run test_file.py
```

**축하합니다 🎉!** 30줄도 안 되는 코드로 자동화된 회귀 테스트 스위트를 설정했습니다.

!!! note "Note"
    이 안내서에서는 GitHub 워크플로만 보여 드렸지만, Travis CI나 CircleCI 같은 다른 CI/CD 환경을 사용하더라도 매우 비슷합니다.

    또한 (위 예제에 나온 것처럼) 의존성을 설치하는 데 반드시 poetry를 사용할 필요는 없으며, 평가에 GPT 모델을 사용한다면 `OPENAI_API_KEY`, 실행이 Confident AI에도 나타나야 한다면 `CONFIDENT_API_KEY` 같은 추가 환경 변수를 구성해야 할 수 있습니다.
