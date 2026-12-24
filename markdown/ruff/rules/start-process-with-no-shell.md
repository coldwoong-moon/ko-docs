<!-- 원문: https://docs.astral.sh/ruff/rules/start-process-with-no-shell/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# start-process-with-no-shell (S606)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.262">v0.0.262</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27start-process-with-no-shell%27%20OR%20S606)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fshell_injection.rs#L229" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

셸 없이 프로세스를 시작하는 함수를 검사합니다.

## 왜 나쁜가요?

함수 호출로 외부 실행 파일을 호출하는 것은, 임의의 변수가 실행 파일에 전달되거나 입력이 살균 또는 검증되지 않은 경우 보안 위험을 초래할 수 있습니다.

이 규칙은 구체적으로 셸을 사용하지 *않고* 서브프로세스를 생성하는 `os` 모듈의 함수를 지적합니다. 이러한 함수는 대개 셸을 *사용하여* 시작하는 서브프로세스보다 보안 위험이 훨씬 작으며, 후자는 [`start-process-with-a-shell`][s605](https://docs.astral.sh/ruff/rules/`S605`/)에서 지적합니다. 따라서 이러한 함수의 보안 위험이 사용 사례에서 허용 가능하다고 판단하면 한 규칙은 활성화하고 다른 규칙은 비활성화할 수 있습니다.

## 예제

```python
import os


def insecure_function(arbitrary_user_input: str):
    os.spawnlp(os.P_NOWAIT, "/bin/mycmd", "mycmd", arbitrary_user_input)
```

[s605]: https://docs.astral.sh/ruff/rules/start-process-with-a-shell
