<!-- 원문: https://docs.astral.sh/ruff/rules/redundant-log-base/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redundant-log-base (FURB163)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redundant-log-base%27%20OR%20FURB163)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fredundant_log_base.rs#L55" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

밑을 중복 지정한 `math.log` 호출을 검사합니다.

## 왜 나쁜가요?

`math.log`의 기본 밑은 `e`이므로 이를 명시적으로 지정하는 것은 중복입니다.

2나 10을 밑으로 전달하는 대신 각각 `math.log2`나 `math.log10`을 사용하세요. 이러한 전용 함수가 일반적으로 `math.log`보다 정확합니다.

## 예제

```python
import math

math.log(4, math.e)
math.log(4, 2)
math.log(4, 10)
```

다음과 같이 고칩니다.

```python
import math

math.log(4)
math.log2(4)
math.log10(4)
```

## 수정 안전성

인수가 별표 표현식인 경우 이 수정은 호출의 의미를 바꾸고 런타임 오류를 일으킬 수 있으므로 안전하지 않은 것으로 표시됩니다. 호출 안에 주석이 있으면 주석이 제거되므로 이 경우에도 안전하지 않습니다. 또한 `math.log(x, base)`와 `math.log2(x)` / `math.log10(x)`는 부동소수점 반올림 때문에 결과가 다를 수 있으므로 이러한 변환을 할 때도 수정은 안전하지 않습니다.

## 참고 자료

- [Python 문서: `math.log`](https://docs.python.org/3/library/math.html#math.log)
- [Python 문서: `math.log2`](https://docs.python.org/3/library/math.html#math.log2)
- [Python 문서: `math.log10`](https://docs.python.org/3/library/math.html#math.log10)
- [Python 문서: `math.e`](https://docs.python.org/3/library/math.html#math.e)
