<!-- 원문: https://docs.astral.sh/ruff/rules/int-on-sliced-str/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# int-on-sliced-str (FURB166)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27int-on-sliced-str%27%20OR%20FURB166)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fint_on_sliced_str.rs#L51" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

문자열 표현식에서 앞의 접두사(즉 `0b`, `0o` 또는 `0x`)를 잘라내고 진법을 명시하여 `int`를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

접두사가 있는 정수 문자열(예: `0xABC`)이 주어지면, Python은 진법을 명시적으로 지정하지 않아도 접두사로 정수의 진법을 자동으로 판별할 수 있습니다.

`int(num[2:], 16)` 대신, 접두사를 바탕으로 진법을 자동으로 추론하는 `int(num, 0)`을 사용하세요.

## 예제

```python
num = "0xABC"

if num.startswith("0b"):
    i = int(num[2:], 2)
elif num.startswith("0o"):
    i = int(num[2:], 8)
elif num.startswith("0x"):
    i = int(num[2:], 16)

print(i)
```

다음과 같이 고칩니다.

```python
num = "0xABC"

i = int(num, 0)

print(i)
```

## 수정 안전성

함수 호출에 진법이 포함되어 있을 때 `int`의 인수가 계속 유효할지 Ruff가 보장할 수 없으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `int`](https://docs.python.org/3/library/functions.html#int)
