<!-- 원문: https://docs.ragas.io/en/stable/howtos/applications/add_to_ci/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Pytest로 CI 파이프라인에 추가하기

RAG 파이프라인의 정성적 성능을 추적하기 위해 Ragas 평가를 지속적 통합(CI) 파이프라인의 일부로
추가할 수 있습니다. 이를 주요 변경과 릴리스 전에 실행하는
종단 간 테스트 모음의 일부로 생각하세요.

사용법은 간단하지만, 핵심은 `evaluate()` 함수의 `in_ci` 인수를
`True`로 설정하는 것입니다. 이렇게 하면 Ragas 지표가 특수 모드로 실행되어
재현성이 더 높은 지표를 만들어 내지만 비용은 더 많이 듭니다.

다음과 같이 Pytest 테스트를 쉽게 작성할 수 있습니다.

!!! note
    이 데이터셋은 참조 RAG의 출력으로 이미 채워져 있습니다.
    자신의 시스템을 테스트할 때는 테스트하려는 RAG 파이프라인의
    출력을 사용하도록 하세요. 데이터셋을 만드는 방법에 대한 자세한 내용은
    [자신의 데이터로 HF `Dataset` 만들기](https://docs.ragas.io/en/stable/howtos/applications/data_preparation/) 문서를 확인하세요.

```python
import pytest
from datasets import load_dataset

from ragas import evaluate
from ragas.metrics import (
    answer_relevancy,
    faithfulness,
    context_recall,
    context_precision,
)


def assert_in_range(score: float, value: float, plus_or_minus: float):
    """
    Check if computed score is within the range of value +/- max_range
    """
    assert value - plus_or_minus <= score <= value + plus_or_minus


def test_amnesty_e2e():
    # loading the V2 dataset
    amnesty_qa = load_dataset("vibrantlabsai/amnesty_qa", "english_v2")["eval"]

    result = evaluate(
        amnesty_qa,
        metrics=[answer_relevancy, faithfulness, context_recall, context_precision],
        in_ci=True,
    )
    assert result["answer_relevancy"] >= 0.9
    assert result["context_recall"] >= 0.95
    assert result["context_precision"] >= 0.95
    assert_in_range(result["faithfulness"], value=0.4, plus_or_minus=0.1)
```

## Ragas E2E 테스트에 Pytest 마커 사용하기

이 테스트들은 오래 걸리는 종단 간 테스트이므로, 테스트에 특수 태그를 표시하도록 도와주는 [Pytest 마커](https://docs.pytest.org/en/latest/example/markers.html)를 활용할 수 있습니다. 필요할 때만 실행할 수 있도록 Ragas 테스트에 특수 태그를 표시하는 것이 좋습니다.

Pytest에 새 `ragas_ci` 태그를 추가하려면 `conftest.py`에 다음을 추가하세요.
```python
def pytest_configure(config):
    """
    configure pytest
    """
    # add `ragas_ci`
    config.addinivalue_line(
        "markers", "ragas_ci: Set of tests that will be run as part of Ragas CI"
    )
```

이제 `ragas_ci`를 사용해 Ragas CI에 속하는 모든 테스트를 표시할 수 있습니다.

```python
import pytest
from datasets import load_dataset

from ragas import evaluate
from ragas.metrics import (
    answer_relevancy,
    faithfulness,
    context_recall,
    context_precision,
)


def assert_in_range(score: float, value: float, plus_or_minus: float):
    """
    Check if computed score is within the range of value +/- max_range
    """
    assert value - plus_or_minus <= score <= value + plus_or_minus


@pytest.mark.ragas_ci
def test_amnesty_e2e():
    # loading the V2 dataset
    amnesty_qa = load_dataset("vibrantlabsai/amnesty_qa", "english_v2")["eval"]

    result = evaluate(
        amnesty_qa,
        metrics=[answer_relevancy, faithfulness, context_recall, context_precision],
        in_ci=True,
    )
    assert result["answer_relevancy"] >= 0.9
    assert result["context_recall"] >= 0.95
    assert result["context_precision"] >= 0.95
    assert_in_range(result["faithfulness"], value=0.4, plus_or_minus=0.1)
```
