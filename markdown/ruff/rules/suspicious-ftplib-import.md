<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-ftplib-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-ftplib-import (S402)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.12">v0.1.12</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-ftplib-import%27%20OR%20S402)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_imports.rs#L55" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`ftplib` 모듈의 임포트를 검사합니다.

## 왜 나쁜가요?

FTP는 안전하지 않은 것으로 간주합니다. 대신 SSH, SFTP, SCP 또는 다른 암호화된 프로토콜을 사용하세요.

## 예제

```python
import ftplib
```

## 참고 자료

- [Python 문서: `ftplib` - FTP 프로토콜 클라이언트](https://docs.python.org/3/library/ftplib.html)
