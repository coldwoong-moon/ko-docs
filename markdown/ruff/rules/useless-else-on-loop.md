<!-- 원문: https://docs.astral.sh/ruff/rules/useless-else-on-loop/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# useless-else-on-loop (PLW0120)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.156">v0.0.156</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27useless-else-on-loop%27%20OR%20PLW0120)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fuseless_else_on_loop.rs#L55" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`break` 문이 없는 루프의 `else` 절을 검사합니다.

## 왜 나쁜가요?

루프에 `else` 문이 있으면 루프가 "정상적으로"(즉, `break` 없이) 종료될 때 `else` 절 안의 코드가 실행됩니다.

루프가 *항상* "정상적으로" 종료된다면(즉, `break`가 *없다면*) `else` 절 안의 코드가 항상 실행되므로 `else` 절은 중복입니다.

이러한 경우 `else` 절 안의 코드를 루프 밖으로 완전히 옮기고 `else` 절을 제거할 수 있습니다.

## 예제

```python
for item in items:
    print(item)
else:
    print("All items printed")
```

다음과 같이 고칩니다.

```python
for item in items:
    print(item)
print("All items printed")
```

## 수정 안전성

`else` 줄에 후행 주석(예: `else:  # comment`)이 있으면 수정이 그 주석을 삭제하므로 이 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `break` 문과 `continue` 문, 그리고 루프의 `else` 절](https://docs.python.org/3/tutorial/controlflow.html#break-and-continue-statements-and-else-clauses-on-loops)
