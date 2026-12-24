<!-- 원문: https://docs.astral.sh/ruff/rules/unicode-kind-prefix/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unicode-kind-prefix (UP025)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.201">v0.0.201</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unicode-kind-prefix%27%20OR%20UP025)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Funicode_kind_prefix.rs#L28" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

문자열에서 유니코드 종류 접두사(`u`)의 사용을 검사합니다.

## 왜 나쁜가요?

Python 3에서는 기본적으로 모든 문자열이 유니코드입니다. 유니코드 종류 접두사는 불필요하며 혼란을 피하기 위해 제거해야 합니다.

## 예제

```python
u"foo"
```

다음과 같이 고칩니다.

```python
"foo"
```

## 참고 자료

- [Python 문서: 유니코드 HOWTO](https://docs.python.org/3/howto/unicode.html)
