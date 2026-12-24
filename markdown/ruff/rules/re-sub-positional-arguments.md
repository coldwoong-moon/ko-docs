<!-- 원문: https://docs.astral.sh/ruff/rules/re-sub-positional-arguments/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# re-sub-positional-arguments (B034)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.278">v0.0.278</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27re-sub-positional-arguments%27%20OR%20B034)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fre_sub_positional_arguments.rs#L44" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

`re.sub`, `re.subn`, `re.split` 호출에서 `count`, `maxsplit`, `flags`를 위치 인수로 전달하는지 검사합니다.

## 왜 나쁜가요?

`re.sub`, `re.subn`, `re.split`에 `count`, `maxsplit`, `flags`를 위치 인수로 전달하면 혼란을 일으킬 수 있습니다. `re` 모듈의 메서드 대부분은 세 번째 위치 인수로 `flags`를 받지만, `re.sub`, `re.subn`, `re.split`은 시그니처가 다르기 때문입니다.

대신 `count`, `maxsplit`, `flags`를 키워드 인수로 전달하세요.

## 예제

```python
import re

re.split("pattern", "replacement", 1)
```

다음과 같이 고칩니다.

```python
import re

re.split("pattern", "replacement", maxsplit=1)
```

## 참고 자료

- [Python 문서: `re.sub`](https://docs.python.org/3/library/re.html#re.sub)
- [Python 문서: `re.subn`](https://docs.python.org/3/library/re.html#re.subn)
- [Python 문서: `re.split`](https://docs.python.org/3/library/re.html#re.split)
