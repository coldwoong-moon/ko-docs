<!-- 원문: https://docs.astral.sh/ruff/rules/ssh-no-host-key-verification/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# ssh-no-host-key-verification (S507)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27ssh-no-host-key-verification%27%20OR%20S507)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fssh_no_host_key_verification.rs#L37" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

Paramiko에서 SSH 검증을 비활성화하는 정책을 사용하는지 검사합니다.

## 왜 나쁜가요?

기본적으로 Paramiko는 SSH 연결을 설정할 때 원격 호스트의 신원을 확인합니다. 검증을 비활성화하면 클라이언트가 자신도 모르게 악의적인 호스트에 연결할 수 있습니다.

## 예제

```python
from paramiko import client

ssh_client = client.SSHClient()
ssh_client.set_missing_host_key_policy(client.AutoAddPolicy)
```

다음과 같이 고칩니다.

```python
from paramiko import client

ssh_client = client.SSHClient()
ssh_client.set_missing_host_key_policy(client.RejectPolicy)
```

## 참고 자료

- [Paramiko 문서: set_missing_host_key_policy](https://docs.paramiko.org/en/latest/api/client.html#paramiko.client.SSHClient.set_missing_host_key_policy)
