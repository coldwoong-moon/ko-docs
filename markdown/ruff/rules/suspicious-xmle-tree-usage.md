<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-xmle-tree-usage/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-xmle-tree-usage (S320)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-xmle-tree-usage%27%20OR%20S320)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_function_call.rs#L861" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

## 제거됨

이 규칙은 `lxml` 라이브러리가 알려진 취약점과 안전하지 않은 기본값을 해결하도록 수정되어 제거되었습니다. 따라서 `defusedxml` 라이브러리는 더 이상 필요하지 않으며, `defusedxml`은 자체 `lxml` 모듈을 [사용 중단][deprecated]했습니다.

## 하는 일

안전하지 않은 XML 파서의 사용을 검사합니다.

## 왜 나쁜가요?

많은 XML 파서는 재귀를 악용하여 메모리와 CPU를 과도하게 사용하게 하는 XML 공격(엔티티 확장 등)에 취약합니다. 공격자는 이러한 방법을 사용하여 권한이 없는 리소스에 접근할 수 있습니다.

[미리 보기][preview]에서 이 규칙은 안전하지 않은 XML 파서에 대한 참조도 지적합니다.

## 예제

```python
from lxml import etree

content = etree.parse("untrusted.xml")
```

## 참고 자료

- [PyPI: `lxml`](https://pypi.org/project/lxml/)
- [Common Weakness Enumeration: CWE-400](https://cwe.mitre.org/data/definitions/400.html)
- [Common Weakness Enumeration: CWE-776](https://cwe.mitre.org/data/definitions/776.html)

[deprecated]: https://pypi.org/project/defusedxml/0.8.0rc2/#defusedxml-lxml
[preview]: https://docs.astral.sh/ruff/preview/
