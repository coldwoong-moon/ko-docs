<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/telemetry/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 텔레메트리

_Docker Agent는 도구를 개선하기 위해 사용 데이터를 수집합니다. 텔레메트리는 언제든지 비활성화할 수 있습니다._

Docker Agent는 처음 시작할 때 텔레메트리 수집에 관한 안내를 표시하므로 항상 이 사실을 알 수 있습니다. 일반적인 텔레메트리 이벤트는 비동기로 전송되며, 일부 오류 이벤트는 종료 전에 동기로 전송됩니다.

## 텔레메트리 비활성화하기

```bash
# Disable via environment variable
$ TELEMETRY_ENABLED=false docker agent run agent.yaml

# Or export it in your shell profile
$ export TELEMETRY_ENABLED=false
```

!!! note "Note"

    **기본값**

    텔레메트리는 **기본적으로 활성화되어 있습니다**. 수집을 거부하려면 `TELEMETRY_ENABLED=false`로 설정하세요.

## 수집하는 항목 ✅

- 명령 이름, 위치 인수, 성공/실패 상태
- 에이전트 이름과 모델 유형
- 도구 이름과 호출의 성공 또는 실패 여부
- 토큰 수(입력/출력 합계)와 예상 비용
- 세션 메타데이터(소요 시간, 오류 수)

## 민감한 데이터

명령 이벤트에는 위치 인수가 포함됩니다. `run`과 `exec`의 경우 프롬프트, 파일 경로, 레지스트리 참조가 포함될 수 있습니다. 오류 이벤트에는 오류 텍스트도 포함됩니다. 텔레메트리에 시크릿이나 개인 식별 정보가 없다고 가정하지 마세요. 둘 다 인수나 오류에 나타날 수 있습니다.

대화 트랜스크립트와 파일 내용은 별도의 텔레메트리 필드로 수집되지 않지만, 명령 인수나 오류에 포함된 텍스트는 여전히 전송될 수 있습니다. 민감한 데이터가 포함될 수 있는 명령을 실행하기 전에 `TELEMETRY_ENABLED=false`로 설정하세요.

!!! tip "Tip"

    **로컬에서 이벤트 보기**

    디버그 로그에서 텔레메트리 이벤트를 보려면 `--debug`를 사용하세요. 활성화된 텔레메트리는 여전히 전송되며, 디버그 모드에서는 Docker의 스테이징 텔레메트리 엔드포인트를 사용합니다. 이벤트를 전송하지 않고 검사하려면 `TELEMETRY_ENABLED=false`와 함께 사용하세요.

```bash
TELEMETRY_ENABLED=false docker agent run agent.yaml --debug
```

## 이벤트 유형

텔레메트리 시스템은 구조화된 타입 안전 이벤트를 사용합니다.

| 이벤트 유형 | 추적 대상                                                           |
| ----------- | ------------------------------------------------------------------- |
| **Command** | 성공 상태를 포함한 CLI 명령 실행                                    |
| **Tool**    | 타이밍과 오류 정보를 포함한 에이전트 도구 호출                      |
| **Token**   | 모델, 세션, 비용별 LLM 토큰 사용량                                  |
| **Session** | 시작/종료 이벤트와 집계 지표를 포함한 에이전트 세션 수명 주기       |

## 개발자용 정보

텔레메트리는 모든 명령에 자동으로 적용됩니다. 추가 이벤트를 기록하려면 컨텍스트 기반 API를 사용하세요.

```go
// Recommended: context-based telemetry (clean, testable)
if telemetryClient := telemetry.FromContext(ctx); telemetryClient != nil {
    telemetryClient.RecordToolCall(ctx, "filesystem", "session-id", "agentName", time.Millisecond*500, nil)
    telemetryClient.RecordTokenUsage(ctx, "gpt-4", 100, 50, 0.01)
}

// Or use direct calls
telemetry.TrackCommand(ctx, "run", args)
```

`Track()`은 이벤트를 준비해 비동기로 전송합니다. `TrackSynchronous()`는 HTTP 요청을 기다리며, 명령 오류 추적은 프로세스가 종료되기 전에 이를 사용합니다.
