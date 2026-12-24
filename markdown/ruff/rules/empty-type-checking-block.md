<!-- 원문: https://docs.astral.sh/ruff/rules/empty-type-checking-block/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# empty-type-checking-block (TC005)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27empty-type-checking-block%27%20OR%20TC005)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_type_checking%2Frules%2Fempty_type_checking_block.rs#L36" target="_blank">소스 보기</a>
</small>

**[flake8-type-checking](../rules.md#flake8-type-checking-tc)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

빈 타입 검사 블록을 검사합니다.

## 왜 나쁜가요?

이 타입 검사 블록은 아무 일도 하지 않으므로 혼란을 피하기 위해 제거해야 합니다.

## 예제

```python
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    pass

print("Hello, world!")
```

다음과 같이 고칩니다.

```python
print("Hello, world!")
```

## 참고 자료

- [PEP 563: Runtime annotation resolution and `TYPE_CHECKING`](https://peps.python.org/pep-0563/#runtime-annotation-resolution-and-type-checking)
