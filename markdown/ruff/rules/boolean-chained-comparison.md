<!-- 원문: https://docs.astral.sh/ruff/rules/boolean-chained-comparison/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# boolean-chained-comparison (PLR1716)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.9.0">0.9.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27boolean-chained-comparison%27%20OR%20PLR1716)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fboolean_chained_comparison.rs#L38" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

단순화할 수 있는 연쇄 불리언 연산을 검사합니다.

## 왜 나쁜가요?

이런 경우 코드를 리팩터링하면 가독성이 좋아집니다.

## 예제

```python
a = int(input())
b = int(input())
c = int(input())
if a < b and b < c:
    pass
```

다음과 같이 고칩니다.

```python
a = int(input())
b = int(input())
c = int(input())
if a < b < c:
    pass
```
