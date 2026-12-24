<!-- 원문: https://docs.astral.sh/ruff/rules/redefined-parameter-from-local/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redefined-parameter-from-local (PLR1704)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redefined-parameter-from-local%27%20OR%20PLR1704)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fredefined_parameter_from_local.rs#L35" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`for` 또는 `with`의 대상이나 `except` 별칭에 의해 다시 바인딩되는 함수 매개변수를 검사합니다.

## 왜 나쁜가요?

매개변수 이름을 재사용하면 원래 값을 덮어쓰므로, 함수의 뒷부분에서 해당 매개변수를 사용할 때 예기치 않은 동작이 발생할 수 있습니다.

## 예제

```python
def show(host_id=10.11):
    for host_id, host in [[12.13, "Venus"], [14.15, "Mars"]]:
        print(host_id, host)
```

다음과 같이 고칩니다.

```python
def show(host_id=10.11):
    for inner_host_id, host in [[12.13, "Venus"], [14.15, "Mars"]]:
        print(host_id, inner_host_id, host)
```

## 옵션

- [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx]

## 참고 자료

- [Pylint 문서](https://pylint.readthedocs.io/en/latest/user_guide/messages/refactor/redefined-argument-from-local.html)

[lint.dummy-variable-rgx]: ../settings.md#lint_dummy-variable-rgx
