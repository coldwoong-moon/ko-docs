<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-pycrypto-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-pycrypto-import (S413)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.12">v0.1.12</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-pycrypto-import%27%20OR%20S413)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_imports.rs#L336" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

안전하지 않은 여러 암호화 모듈의 임포트를 검사합니다.

## 왜 나쁜가요?

`pycrypto` 라이브러리에는 공개적으로 알려진 버퍼 오버플로 취약점이 있습니다. 더 이상 활발하게 유지 관리되지 않으며, 사용 중단되고 `pyca/cryptography` 라이브러리로 대체되었습니다.

## 예제

```python
import Crypto.Random
```

## 참고 자료

- [버퍼 오버플로 이슈](https://github.com/pycrypto/pycrypto/issues/176)
