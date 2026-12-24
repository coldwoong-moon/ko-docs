<!-- 원문: https://docs.astral.sh/ruff/rules/hardcoded-math-constant/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# hardcoded-math-constant (FURB152)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.6">v0.1.6</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27hardcoded-math-constant%27%20OR%20FURB152)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fhardcoded_math_constant.rs#L35" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`math` 모듈의 상수와 비슷한 리터럴을 검사합니다.

## 왜 나쁜가요?

π와 같은 수학 상수를 하드코딩하면 코드 중복이 늘고 가독성이 떨어지며 정밀도가 부족해질 수 있습니다.

## 예제

```python
A = 3.141592 * r**2
```

다음과 같이 고칩니다.

```python
A = math.pi * r**2
```

## 수정 안전성

리터럴을 상수로 바꾸면 계산 결과가 달라질 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `math` 상수](https://docs.python.org/3/library/math.html#constants)
