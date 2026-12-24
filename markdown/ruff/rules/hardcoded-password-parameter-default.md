<!-- 원문: https://docs.astral.sh/ruff/rules/hardcoded-password-parameter-default/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# hardcoded-password-parameter-default (S107)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.116">v0.0.116</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27hardcoded-password-parameter-default%27%20OR%20S107)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fhardcoded_password_parameter_default.rs#L42" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

함수 매개변수 기본값에서 하드코딩된 비밀번호를 사용했을 가능성이 있는 경우를 검사합니다.

## 왜 나쁜가요?

소스 코드에 하드코딩된 비밀번호를 포함하는 것은 보안 위험입니다. 공격자가 비밀번호를 발견하여 무단으로 접근하는 데 사용할 수 있기 때문입니다.

대신 비밀번호와 기타 비밀 정보는 구성 파일, 환경 변수 또는 버전 관리에서 제외된 다른 곳에 저장하세요.

## 예제

```python
def connect_to_server(password="hunter2"): ...
```

다음과 같이 고칩니다.

```python
import os


def connect_to_server(password=os.environ["PASSWORD"]): ...
```

## 참고 자료

- [Common Weakness Enumeration: CWE-259](https://cwe.mitre.org/data/definitions/259.html)
