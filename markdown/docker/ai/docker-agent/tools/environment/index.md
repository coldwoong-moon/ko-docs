<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/environment/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Environment 도구

_모델이 올바른 구문을 선택할 수 있도록 OS와 확인된 셸을 보고합니다._

## 개요

environment 도구는 읽기 전용 호출인 `get_environment_info` 하나를 노출합니다. 이 호출은 운영 체제와 shell 도구의 명령을 실행할 확인된 셸을 반환합니다(예: `{"os":"Windows","shell":"powershell"}`).

인수를 받지 않고 부작용도 없으며, `runtime.GOOS`와 shell 도구가 이미 확인한 셸 바이너리만 읽습니다. `ReadOnlyHint` 어노테이션에 따라 안전한 도구로 분류됩니다. balanced, restricted, autonomous 모드는 권한 규칙이나 선점하는 훅이 개입하지 않는 한 이 도구를 자동 승인합니다. 레거시 기본값은 일반 도구 실행 전 훅이 실행된 뒤에만 자동 승인합니다. strict 모드는 단지 읽기 전용이라는 이유로 자동 승인하지 않습니다. [권한](../../configuration/permissions/index.md)을 참고하세요.

## 사용 시기

모델이 익숙하지 않은 셸(Windows PowerShell, cmd.exe, fish, nushell)을 쓰는 호스트에서 실행될 수 있을 때 shell 도구 세트와 함께 사용하세요. shell 도구의 설명에 이미 확인된 인터프리터 이름이 들어 있지만, 그 힌트는 도구 스키마에 있습니다. 모델에 호출 가능한 도구를 제공하면 다중 에이전트 핸드오프나, 스키마 힌트가 주의 범위에서 벗어난 긴 세션 같은 예외적인 상황에서 확실한 대안이 됩니다.

## 구성

```yaml
toolsets:
  - type: environment
  - type: shell
```

구성 옵션이 없습니다.

## 출력 형태

```json
{
  "os": "Windows",
  "shell": "powershell"
}
```

- `os`: `runtime.GOOS`에 대한 알기 쉬운 레이블(`Windows`, `macOS`, `Linux`, 그 밖의 특이한 경우에는 원래 `GOOS` 값).
- `shell`: 확인된 셸의 소문자 기본 이름(`powershell`, `pwsh`, `cmd`, `bash`, `zsh`, `fish` 등).

출력 형태는 고정되어 있습니다. 작업 디렉터리, 전체 경로, 사용자 이름은 포함되지 않습니다. 사용자가 제어하는 값은 무엇이든 대화 기록에 남게 되기 때문입니다.
