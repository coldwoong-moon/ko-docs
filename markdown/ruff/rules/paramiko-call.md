<!-- 원문: https://docs.astral.sh/ruff/rules/paramiko-call/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# paramiko-call (S601)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.270">v0.0.270</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27paramiko-call%27%20OR%20S601)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fparamiko_calls.rs#L30" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

`paramiko` 호출을 검사합니다.

## 왜 나쁜가요?

`paramiko` 호출을 사용하면 원격 시스템에서 임의의 셸 명령을 실행할 수 있습니다. 이런 호출의 입력이 적절히 정제되지 않으면 셸 주입 공격에 취약할 수 있습니다.

## 예제

```python
import paramiko

client = paramiko.SSHClient()
client.exec_command("echo $HOME")
```

## 참고 자료

- [Common Weakness Enumeration: CWE-78](https://cwe.mitre.org/data/definitions/78.html)
- [Paramiko 문서: `SSHClient.exec_command()`](https://docs.paramiko.org/en/stable/api/client.html#paramiko.client.SSHClient.exec_command)
