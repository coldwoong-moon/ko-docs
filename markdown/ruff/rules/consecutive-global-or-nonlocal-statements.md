<!-- 원문: https://docs.astral.sh/ruff/rules/consecutive-global-or-nonlocal-statements/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# consecutive-global-or-nonlocal-statements (FURB154)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.4.9">v0.4.9</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27consecutive-global-or-nonlocal-statements%27%20OR%20FURB154)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fconsecutive_global_or_nonlocal_statements.rs#L43" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

연속된 `global`(또는 `nonlocal`) 문을 검사합니다.

## 왜 나쁜가요?

`global`과 `nonlocal` 키워드는 쉼표로 구분된 여러 이름을 받습니다. 변수마다 여러 `global`(또는 `nonlocal`) 문을 사용하는 대신, 하나의 문으로 여러 변수를 한 번에 선언할 수 있습니다.

## 예제

```python
def func():
    global x
    global y

    print(x, y)
```

다음과 같이 고칩니다.

```python
def func():
    global x, y

    print(x, y)
```

## 수정 안전성

문에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `global` 문](https://docs.python.org/3/reference/simple_stmts.html#the-global-statement)
- [Python 문서: `nonlocal` 문](https://docs.python.org/3/reference/simple_stmts.html#the-nonlocal-statement)
