<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-xml-etree-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-xml-etree-import (S405)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.12">v0.1.12</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-xml-etree-import%27%20OR%20S405)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_imports.rs#L129" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`xml.etree.cElementTree`와 `xml.etree.ElementTree` 모듈의 임포트를 검사합니다.

## 왜 나쁜가요?

이러한 모듈의 여러 메서드로 신뢰할 수 없는 XML 데이터를 파싱하면 XML 공격에 취약한 것으로 알려져 있습니다. 취약한 임포트를 그에 상응하는 `defusedxml` 패키지로 바꾸거나, XML 데이터를 파싱하기 전에 `defusedxml.defuse_stdlib()`를 호출하도록 하세요.

## 예제

```python
import xml.etree.cElementTree
```
