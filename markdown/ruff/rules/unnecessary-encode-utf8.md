<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-encode-utf8/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-encode-utf8 (UP012)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-encode-utf8%27%20OR%20UP012)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Funnecessary_encode_utf8.rs#L38" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

UTF-8로 인코딩하는 불필요한 `encode` 호출과 불필요한 명시적 UTF-8 인코딩 인수를 검사합니다.

## 왜 나쁜가요?

UTF-8은 Python의 기본 인코딩이므로 `encode`에 명시적인 UTF-8 인코딩을 전달할 필요가 없습니다. ASCII 리터럴에는 대신 바이트 리터럴을 사용하고, 그 밖의 문자열에서는 명시적인 인코딩 인수를 생략하세요.

## 예제

```python
"foo".encode("utf-8")
"unicode text©".encode(encoding="utf-8")
```

다음과 같이 고칩니다.

```python
b"foo"
"unicode text©".encode()
```

## 참고 자료

- [Python 문서: `str.encode`](https://docs.python.org/3/library/stdtypes.html#str.encode)
