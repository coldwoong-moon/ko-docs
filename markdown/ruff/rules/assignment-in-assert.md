<!-- 원문: https://docs.astral.sh/ruff/rules/assignment-in-assert/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# assignment-in-assert (RUF018)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27assignment-in-assert%27%20OR%20RUF018)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fassignment_in_assert.rs#L51" target="_blank">소스 보기</a>
</small>

## 하는 일

`assert` 문에 있는 이름 있는 할당 표현식(예: `x := 0`)을 검사합니다.

## 왜 나쁜가요?

이름 있는 할당 표현식("바다코끼리 연산자"라고도 함)은 더 큰 표현식의 일부로 변수에 값을 할당하는 데 사용됩니다.

이름 있는 할당은 `assert` 문에서 구문상 유효합니다. 그러나 Python 인터프리터를 `-O` 플래그로 실행하면 `assert` 문이 실행되지 않습니다. 이 경우 이름 있는 할당도 무시되므로 예기치 않은 동작(예: 정의되지 않은 변수 접근)이 발생할 수 있습니다.

## 예제

```python
assert (x := 0) == 0
print(x)
```

다음과 같이 고칩니다.

```python
x = 0
assert x == 0
print(x)
```

이 규칙은 `assert` 문 안에서만 참조되는 변수를 정의하는 이름 있는 표현식은 표시하지 않습니다. 다음은 규칙을 발생시키지 않습니다.

```python
assert (x := y**2) > 42, f"Expected >42 but got {x}"
```

다음도 마찬가지입니다.

```python
assert (x := y**2) > 42
assert x < 1_000_000
```

## 참고 자료

- [Python 문서: `-O`](https://docs.python.org/3/using/cmdline.html#cmdoption-O)
