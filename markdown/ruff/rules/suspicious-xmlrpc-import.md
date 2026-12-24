<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-xmlrpc-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-xmlrpc-import (S411)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.12">v0.1.12</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-xmlrpc-import%27%20OR%20S411)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_imports.rs#L280" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`xmlrpc` 모듈의 임포트를 검사합니다.

## 왜 나쁜가요?

XMLRPC는 네트워크를 통한 데이터 통신도 다루므로 특히 위험한 XML 모듈입니다. `defused.xmlrpc.monkey_patch()` 함수를 사용하여 `xmlrpclib` 모듈을 몽키패치하고 원격 XML 공격을 완화하세요.

## 예제

```python
import xmlrpc
```
