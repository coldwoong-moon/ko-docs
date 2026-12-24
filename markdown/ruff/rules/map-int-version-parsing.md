<!-- 원문: https://docs.astral.sh/ruff/rules/map-int-version-parsing/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# map-int-version-parsing (RUF048)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27map-int-version-parsing%27%20OR%20RUF048)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fmap_int_version_parsing.rs#L38" target="_blank">소스 보기</a>
</small>

## 하는 일

`map(int, __version__.split("."))` 형태의 호출을 검사합니다.

## 왜 나쁜가요?

`__version__`에 항상 정수와 같은 요소만 들어 있는 것은 아닙니다.

```python
import matplotlib  # `__version__ == "3.9.1.post-1"` in our environment

# ValueError: invalid literal for int() with base 10: 'post1'
tuple(map(int, matplotlib.__version__.split(".")))
```

[*버전 지정자* | 패키징 명세][version-specifier]도 참고하세요.

## 예제

```python
tuple(map(int, matplotlib.__version__.split(".")))
```

다음과 같이 고칩니다.

```python
import packaging.version as version

version.parse(matplotlib.__version__)
```

[version-specifier]: https://packaging.python.org/en/latest/specifications/version-specifiers/#version-specifiers
