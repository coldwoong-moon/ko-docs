<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/internal/time_series_utils | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 시계열 유틸리티

이 페이지는 시계열 기반 모델에 사용할 수 있는 모든 유틸리티 함수와 클래스를 나열합니다.

대부분은 시계열 모델의 코드를 살펴보거나 분포 출력 클래스 모음에 추가하려는 경우에만 유용합니다.

## 분포 출력


### `transformers.time_series_utils.NormalOutput` {#transformers.time_series_utils.NormalOutput}

```python
class transformers.time_series_utils.NormalOutput(dim: int = 1)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/time_series_utils.py#L179)

정규 분포 출력 클래스입니다.


### `transformers.time_series_utils.StudentTOutput` {#transformers.time_series_utils.StudentTOutput}

```python
class transformers.time_series_utils.StudentTOutput(dim: int = 1)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/time_series_utils.py#L164)

스튜던트 T 분포 출력 클래스입니다.


### `transformers.time_series_utils.NegativeBinomialOutput` {#transformers.time_series_utils.NegativeBinomialOutput}

```python
class transformers.time_series_utils.NegativeBinomialOutput(dim: int = 1)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/time_series_utils.py#L193)

음이항 분포 출력 클래스입니다.
