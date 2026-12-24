<!-- 원문: https://docs.astral.sh/ruff/rules/numpy-deprecated-type-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# numpy-deprecated-type-alias (NPY001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.247">v0.0.247</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27numpy-deprecated-type-alias%27%20OR%20NPY001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fnumpy%2Frules%2Fdeprecated_type_alias.rs#L34" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

사용 중단된 NumPy 타입 별칭을 검사합니다.

## 왜 나쁜가요?

NumPy의 `np.int`는 오랫동안 내장 `int`의 별칭이었으며, `np.float` 등도 마찬가지입니다. 이런 별칭은 주로 역사적인 이유로 존재하며, 입문자가 자주 혼란을 겪는 원인이 되어 왔습니다.

이 별칭들은 1.20에서 사용 중단되고 1.24에서 제거되었습니다. 다만 `np.bool`과 `np.long`은 2.0에서 다른 의미로 다시 도입되었으므로 이 규칙에서 제외됩니다.

## 예제

```python
import numpy as np

np.int
```

다음과 같이 고칩니다.

```python
int
```
