<!-- 원문: https://docs.astral.sh/ruff/rules/printf-string-formatting/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# printf-string-formatting (UP031)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.229">v0.0.229</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27printf-string-formatting%27%20OR%20UP031)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fprintf_string_formatting.rs#L78" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`printf` 스타일 문자열 서식화를 검사하고 이를 `str.format` 호출로 바꾸도록 제안합니다.

## 왜 나쁜가요?

`printf` 스타일 문자열 서식화에는 여러 가지 특이한 점이 있으며, `str.format` 호출이나 f-string을 사용하는 것보다 코드를 읽기 어렵게 만듭니다. 일반적으로 `printf` 스타일 문자열 서식화보다 새로운 구문인 `str.format`과 f-string을 사용하세요.

## 예제

```python
"%s, %s" % ("Hello", "World")  # "Hello, World"
```

다음과 같이 고칩니다.

```python
"{}, {}".format("Hello", "World")  # "Hello, World"
```

```python
f"{'Hello'}, {'World'}"  # "Hello, World"
```

## 수정 안전성

서식 문자열에 일반적인 서식 지정자(예: `%s`)가 하나만 있고 오른쪽 항이 모호한 표현식인 경우에는 안전한 수정을 제공할 수 없습니다.

예를 들어 다음과 같은 구조가 있다고 합시다.

```python
"%s" % val
```

`val`은 요소가 하나인 튜플일 *수도 있고*, (튜플에 들어 있지 않은) 단일 값일 수도 있습니다. `printf` 스타일 서식화를 사용하면 둘 다 같은 서식화된 문자열이 되지만, f-string을 사용하면 다르게 처리됩니다.

```python
val = 1
print("%s" % val)  # "1"
print("{}".format(val))  # "1"

val = (1,)
print("%s" % val)  # "1"
print("{}".format(val))  # "(1,)"
```

## 참고 자료

- [Python 문서: `printf` 스타일 문자열 서식화](https://docs.python.org/3/library/stdtypes.html#old-string-formatting)
- [Python 문서: `str.format`](https://docs.python.org/3/library/stdtypes.html#str.format)
