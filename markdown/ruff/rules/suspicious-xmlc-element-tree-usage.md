<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-xmlc-element-tree-usage/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-xmlc-element-tree-usage (S313)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.258">v0.0.258</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-xmlc-element-tree-usage%27%20OR%20S313)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_function_call.rs#L535" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

안전하지 않은 XML 파서의 사용을 검사합니다.

## 왜 나쁜가요?

많은 XML 파서는 재귀를 악용하여 메모리와 CPU를 과도하게 사용하게 하는 XML 공격(엔티티 확장 등)에 취약합니다. 공격자는 이러한 방법을 사용하여 권한이 없는 리소스에 접근할 수 있습니다.

신뢰할 수 없는 XML 데이터를 파싱할 때는 XML 공격을 막기 위해 `defusedxml` 패키지를 사용하는 것을 고려하세요.

[미리 보기][preview]에서 이 규칙은 안전하지 않은 XML 파서에 대한 참조도 지적합니다.

## 예제

```python
from xml.etree.cElementTree import parse

tree = parse("untrusted.xml")  # Vulnerable to XML attacks.
```

다음과 같이 고칩니다.

```python
from defusedxml.cElementTree import parse

tree = parse("untrusted.xml")
```

## 참고 자료

- [Python 문서: `xml` - XML 처리 모듈](https://docs.python.org/3/library/xml.html)
- [PyPI: `defusedxml`](https://pypi.org/project/defusedxml/)
- [Common Weakness Enumeration: CWE-400](https://cwe.mitre.org/data/definitions/400.html)
- [Common Weakness Enumeration: CWE-776](https://cwe.mitre.org/data/definitions/776.html)

[preview]: https://docs.astral.sh/ruff/preview/
