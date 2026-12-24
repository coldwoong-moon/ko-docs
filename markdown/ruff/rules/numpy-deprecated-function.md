<!-- 원문: https://docs.astral.sh/ruff/rules/numpy-deprecated-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# numpy-deprecated-function (NPY003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.276">v0.0.276</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27numpy-deprecated-function%27%20OR%20NPY003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fnumpy%2Frules%2Fdeprecated_function.rs#L34" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

사용 중단된 NumPy 함수의 사용을 검사합니다.

## 왜 나쁜가요?

NumPy 함수가 사용 중단되면 보통 더 새롭고 효율적인 버전이나, NumPy API의 나머지 부분과 더 일관된 함수로 대체됩니다.

사용 중단된 API보다 새로운 API를 사용하세요.

## 예제

```python
import numpy as np

np.alltrue([True, False])
```

다음과 같이 고칩니다.

```python
import numpy as np

np.all([True, False])
```
