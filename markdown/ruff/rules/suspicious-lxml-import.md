<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-lxml-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-lxml-import (S410)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.3.0">v0.3.0</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-lxml-import%27%20OR%20S410)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_imports.rs#L256" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

## 제거됨

이 규칙은 `lxml` 라이브러리가 알려진 취약점과 안전하지 않은 기본값을 해결하도록 수정되어 제거되었습니다. 따라서 `defusedxml` 라이브러리는 더 이상 필요하지 않으며, `defusedxml`은 자체 `lxml` 모듈을 [사용 중단][deprecated]했습니다.

## 하는 일

`lxml` 모듈의 임포트를 검사합니다.

## 왜 나쁜가요?

`lxml` 모듈의 여러 메서드로 신뢰할 수 없는 XML 데이터를 파싱하면 XML 공격에 취약한 것으로 알려져 있습니다. 취약한 임포트를 그에 상응하는 `defusedxml` 패키지로 바꾸세요.

## 예제

```python
import lxml
```

[deprecated]: https://github.com/tiran/defusedxml/blob/c7445887f5e1bcea470a16f61369d29870cfcfe1/README.md#defusedxmllxml
