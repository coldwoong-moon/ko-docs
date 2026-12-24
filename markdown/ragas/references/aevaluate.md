<!-- 원문: https://docs.ragas.io/en/stable/references/aevaluate/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 비동기 평가

## aevaluate()

<a id="ragas.evaluation.aevaluate"></a>

nest_asyncio를 적용하지 않고 평가를 수행하는 evaluate의 비동기 버전입니다.

이 함수는 이벤트 루프를 패치하지 않는 비동기 우선 구현이므로 프로덕션의 비동기 애플리케이션에서 안전하게 사용할 수 있습니다.

매개변수는 evaluate() 함수와 동일합니다.

**반환:**

| 타입 | 설명 |
| --- | --- |
| `EvaluationResult or Executor` | return_executor가 False이면 각 지표의 점수를 담은 EvaluationResult 객체를 반환합니다. return_executor가 True이면 취소할 수 있는 실행을 위해 Executor 인스턴스를 반환합니다. |

**예제:**

```python
import asyncio
from ragas import aevaluate

async def main():
    result = await aevaluate(dataset, metrics)
    print(result)

asyncio.run(main())
```

[`ragas/evaluation.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/evaluation.py#L59-L345)의 소스 코드

## 비동기 사용법

Ragas는 다양한 사용 사례에 맞게 동기 평가 API와 비동기 평가 API를 모두 제공합니다.

### aevaluate() 사용하기(프로덕션에 권장)

프로덕션의 비동기 애플리케이션에서는 이벤트 루프 충돌을 피하기 위해 `aevaluate()`를 사용하세요.

```python
import asyncio
from ragas import aevaluate

async def evaluate_app():
    result = await aevaluate(dataset, metrics)
    return result

# In your async application
result = await evaluate_app()
```

### 비동기 제어와 함께 evaluate() 사용하기

하위 호환성과 Jupyter 노트북 사용을 위해 `evaluate()`는 `nest_asyncio`를 선택적으로 제어할 수 있게 합니다.

```python
# Default behavior (Jupyter-compatible)
result = evaluate(dataset, metrics)  # allow_nest_asyncio=True

# Production-safe (avoids event loop patching)
result = evaluate(dataset, metrics, allow_nest_asyncio=False)
```

### nest_asyncio 문제에서 마이그레이션하기

프로덕션에서 `nest_asyncio` 관련 문제를 겪고 있다면 다음과 같이 하세요.

**이전(문제 있음):**
```python
# This may cause event loop conflicts
result = evaluate(dataset, metrics)
```

**이후(수정됨):**
```python
# Option 1: Use async API
result = await aevaluate(dataset, metrics)

# Option 2: Disable nest_asyncio
result = evaluate(dataset, metrics, allow_nest_asyncio=False)
```
