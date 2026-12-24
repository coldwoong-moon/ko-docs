<!-- 원문: https://docs.astral.sh/ruff/rules/bad-version-info-comparison/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# bad-version-info-comparison (PYI006)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.254">v0.0.254</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27bad-version-info-comparison%27%20OR%20PYI006)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fbad_version_info_comparison.rs#L54" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

`sys.version_info` 검사에서 `<`와 `>=` 이외의 비교 연산자를 사용하는지 검사합니다. `>`, `<=`, `==` 같은 다른 모든 비교 연산자는 금지됩니다.

## 왜 나쁜가요?

`sys.version_info`를 `==`나 `<=`로 비교하면 예기치 않게 동작하며 버그로 이어질 수 있습니다.

예를 들어 `sys.version_info > (3, 8, 1)`은 Python 버전이 3.8.1이면 `True`로 평가됩니다. 반면 `sys.version_info <= (3, 8)`은 Python 버전이 3.8.10이면 `True`로 평가되지 *않습니다*.

```python
>>> import sys
>>> print(sys.version_info)
sys.version_info(major=3, minor=8, micro=10, releaselevel='final', serial=0)
>>> print(sys.version_info > (3, 8))
True
>>> print(sys.version_info == (3, 8))
False
>>> print(sys.version_info <= (3, 8))
False
>>> print(sys.version_info in (3, 8))
False
```

## 예제

```py
import sys

if sys.version_info > (3, 8): ...
```

다음과 같이 고칩니다.

```py
import sys

if sys.version_info >= (3, 9): ...
```
