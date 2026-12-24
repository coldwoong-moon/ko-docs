<!-- 원문: https://docs.astral.sh/ruff/rules/literal-membership/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# literal-membership (PLR6201)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.1">v0.1.1</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27literal-membership%27%20OR%20PLR6201)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fliteral_membership.rs#L37" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`list`와 `tuple` 리터럴에 대한 멤버십 검사를 찾습니다.

## 왜 나쁜가요?

정적 시퀀스에서 멤버십을 검사할 때는 `list`나 `tuple`보다 `set` 리터럴을 사용하세요. Python은 `set` 멤버십 검사를 최적화합니다.

## 예제

```python
1 in [1, 2, 3]
```

다음과 같이 고칩니다.

```python
1 in {1, 2, 3}
```

## 수정 안전성

멤버십 검사 대상 요소(왼쪽 항)나 시퀀스의 요소(오른쪽 항) 중 하나라도 해시할 수 없는 것(리스트나 딕셔너리 등)이면 `set` 리터럴을 사용할 때 런타임에 오류가 발생하므로, 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. Ruff는 양쪽의 해시 가능 여부를 추론하여 어느 한쪽이 해시할 수 없다고 판단되면 수정을 건너뛰지만, 항상 판단할 수 있는 것은 아닙니다.

## 참고 자료

- [What’s New In Python 3.2](https://docs.python.org/3/whatsnew/3.2.html#optimizations)
