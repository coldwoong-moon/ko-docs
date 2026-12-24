<!-- 원문: https://docs.astral.sh/ruff/rules/pygrep-hooks-eval/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pygrep-hooks-eval (PGH001)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pygrep-hooks-eval%27%20OR%20PGH001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpygrep_hooks%2Frules%2Fno_eval.rs#L34" target="_blank">소스 보기</a>
</small>

**[pygrep-hooks](../rules.md#pygrep-hooks-pgh)** 린터에서 가져온 규칙입니다.

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

## 제거됨

이 규칙은 [S307]과 동일하므로 대신 그 규칙을 사용해야 합니다.

## 하는 일

내장 함수 `eval()`의 사용을 검사합니다.

## 왜 나쁜가요?

`eval()` 함수는 임의 코드 실행을 가능하게 하므로 안전하지 않습니다.

## 예제

```python
def foo():
    x = eval(input("Enter a number: "))
    ...
```

다음과 같이 고칩니다.

```python
def foo():
    x = input("Enter a number: ")
    ...
```

## 참고 자료

- [Python 문서: `eval`](https://docs.python.org/3/library/functions.html#eval)
- [*Eval really is dangerous*, Ned Batchelder](https://nedbatchelder.com/blog/201206/eval_really_is_dangerous.html)

[s307]: https://docs.astral.sh/ruff/rules/eval/
