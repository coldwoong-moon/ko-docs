<!-- 원문: https://docs.astral.sh/ruff/rules/global-statement/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# global-statement (PLW0603)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.253">v0.0.253</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27global-statement%27%20OR%20PLW0603)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fglobal_statement.rs#L43" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

식별자를 갱신하기 위해 `global` 문을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

전역 가변 상태는 버그와 혼란스러운 동작의 흔한 원인이므로 Pylint는 `global` 변수의 사용을 권장하지 않습니다.

## 예제

```python
var = 1


def foo():
    global var  # [global-statement]
    var = 10
    print(var)


foo()
print(var)
```

다음과 같이 고칩니다.

```python
var = 1


def foo():
    var = 10
    print(var)
    return var


var = foo()
print(var)
```
