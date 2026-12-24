<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-pyghmi-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-pyghmi-import (S415)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.12">v0.1.12</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-pyghmi-import%27%20OR%20S415)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_imports.rs#L362" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`pyghmi` 모듈의 임포트를 검사합니다.

## 왜 나쁜가요?

`pyghmi`는 IPMI 관련 모듈이지만 IPMI는 안전하지 않은 것으로 간주합니다. 대신 암호화된 프로토콜을 사용하세요.

## 예제

```python
import pyghmi
```

## 참고 자료

- [버퍼 오버플로 이슈](https://github.com/pycrypto/pycrypto/issues/176)
