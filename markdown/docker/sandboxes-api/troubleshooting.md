<!-- 원문: https://docs.docker.com/sandboxes-api/troubleshooting/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Sandbox API 및 SDK 호출 문제 해결하기

요청이 실패하면 요청을 추적할 수 있도록 작업, HTTP 상태, `X-Request-Id`를 기록하세요. `error.code`와 `error.details.reason`이 있으면 함께 기록합니다. 응답의 `_info` 필드는 사람이 읽기 위한 메시지입니다.

| 증상 | 확인할 사항 |
| --- | --- |
| 볼륨에 대해 `400 Bad Request`와 `BINDING_REJECTED` | [키트를 확인](sdk/environments.md#preview-a-composition)하세요. [마운트 경로](sdk/volumes.md#create-a-volume-and-mount-it-with-a-kit)가 선언된 볼륨과 일치하는지, 그 볼륨을 선언하는 모든 키트가 선택 사항으로 표시하는지 확인합니다. |
| `401 Unauthorized` | 로컬에서는 `sbx login`으로 데몬에 로그인합니다. Cloud에서는 엔드포인트를 확인하고 bearer 토큰을 갱신합니다. 키트 확인에 실패하면 [PAT에 저장소 읽기 권한이 있는지](authentication.md#authenticate-with-a-personal-access-token) 확인합니다. |
| `403 Forbidden` | 계정에 Cloud 접근 권한과 해당 작업 또는 리소스에 대한 권한이 있는지 확인합니다. |
| `409 Conflict` | [해당 서비스의 시크릿이 이미 있으면](sdk/secrets.md#store-and-bind-a-token) 재사용합니다. 샌드박스의 상태가 아직 변경되고 있으면 [작업](sdk/operations.md)이 끝나기를 기다립니다. |
| `412 Precondition Failed` | 새 ETag로 재시도하기 전에 현재 리소스를 가져와 변경 사항을 검토합니다. |
| `429 Too Many Requests` | 재시도하기 전에 [요청 제한이나 할당량](#rate-limits-and-quotas)에 도달했는지 확인합니다. |
| `503 Service Unavailable` | [SDK가 자동으로 재시도합니다](#how-the-sdk-retries-requests). HTTP 요청을 직접 보낸다면 `Retry-After`를 따르고 기한을 설정합니다. |
| `504`와 `OUTCOME_UNKNOWN` | 요청이 리소스를 변경했을 수 있습니다. 리소스의 상태를 확인하거나, 지원되는 경우 같은 멱등성 키(idempotency key)와 본문으로 원래 요청을 다시 보냅니다. |
| 지원되지 않는 동작 | [배포 기능](sdk/operations.md#check-what-your-deployment-serves)에서 동작과 입력을 확인합니다. |
| 명령이 실패했거나 출력이 불완전함 | 명령의 [종료 상태와 출력](sdk/processes.md)을 확인합니다. 명령이 오류로 종료되더라도 HTTP 요청은 성공할 수 있습니다. |
| 헤더가 도착한 후 파일 전송이 중지됨 | 전송 결과를 예상 바이트 수와 대조합니다. [파일 콘텐츠 가져오기](https://docs.docker.com/reference/api/sandboxes/latest/operations/getSandboxFileContent/)를 참고하세요. |

## 요청 제한과 할당량

Cloud API는 여러 클라이언트가 하나의 아웃바운드 IP 주소를 공유하는 경우를 포함해 클라이언트가 요청을 보내는 속도를 제한합니다. 요청이 한꺼번에 몰리지 않도록 동시 요청 수를 제한하고 [작업 폴링](sdk/operations.md#wait-for-a-mutation) 간격을 두세요. 로컬 소켓 요청은 Cloud 게이트웨이를 거치지 않습니다. 로컬 작업이 호스팅 서비스를 호출한다면 그 서비스의 제한은 여전히 적용될 수 있습니다.

요청 제한과 리소스 할당량은 모두 `error.code`가 `resource_exhausted`로 설정된 HTTP `429`를 반환할 수 있습니다. 기다려야 할지 원인을 조사해야 할지는 오류 이유와 응답 헤더로 알 수 있습니다.

| 응답 | 해야 할 일 |
| --- | --- |
| `error.details.reason`이 `RATE_LIMITED`임 | 재시도하기 전에 최소한 `Retry-After`에 지정된 초만큼 기다리고 재시도 기한을 설정합니다. `X-RateLimit-*` 헤더는 공유 게이트웨이 제한을 나타냅니다. |
| 할당량이나 다른 제한이 보고되거나 `429`에 분류된 이유가 없음 | 수동으로 재시도하기 전에 오류와 작업의 제한을 살펴봅니다. 리소스 할당량에 도달했다면 먼저 용량을 확보합니다. |

멱등성을 지원하는 쓰기를 다시 보낼 때는 원래의 `Idempotency-Key`와 요청 본문을 보내세요.

Go에서는 `errors.Is(err, sandbox.ErrRateLimited)`를 사용해 요청 제한인지 확인합니다.

TypeScript에서는 `error.reason === "RATE_LIMITED"`를 `SandboxApiError`에서 확인합니다.

<span id="how-the-go-sdk-retries-requests"></span>

## SDK가 요청을 재시도하는 방식

기본적으로 SDK는 HTTP 요청마다 첫 시도를 포함해 최대 네 번 시도합니다. 호출에 걸리는 전체 시간을 제한하려면 Go에서는 컨텍스트 기한을 설정하고, TypeScript에서는 10초 기한의 경우 `{ signal: AbortSignal.timeout(10000) }`을 전달합니다.

- `503` 응답과, `429` 응답 중 `RATE_LIMITED`로 표시된 응답의 경우 서버가 `Retry-After`를 제공하지 않으면 SDK가 1초 동안 기다립니다. 서버가 30초를 넘겨 기다리도록 요청하면 SDK는 오류를 반환합니다.
- `401` 응답의 경우 SDK가 기다리지 않고 한 번 재시도합니다.
- 네트워크 오류 후에는 두 SDK 모두 `GET` 요청과 멱등성 키가 있는 요청을 재시도합니다. TypeScript는 `HEAD` 요청도 재시도합니다.

=== "Go"

    재시도 설정을 변경하려면 클라이언트를 만들 때 `sandbox.WithClientRetryPolicy`를 전달합니다.

=== "TypeScript"

    클라이언트를 만들 때 `retryPolicy`를 설정합니다. 예를 들어 `Client.local({ retryPolicy: { maxAttempts: 1 } })`은 재시도를 비활성화합니다.

## 변경 사항 덮어쓰기 방지하기

=== "Go"

    여러 클라이언트가 같은 샌드박스를 업데이트한다면 `sandbox.WithClientConcurrencyChecks()`를 `NewCloudClient`에 전달하세요. `box.Update`로 샌드박스의 이름을 바꾸면 SDK가 샌드박스 핸들의 ETag를 `If-Match` 헤더로 보냅니다. 샌드박스가 변경되었다면 API는 `412 Precondition Failed`를 반환합니다. 변경을 다시 적용할지 결정하기 전에 `box.Refresh(ctx)`를 호출하고 현재 상태를 검토하세요.

=== "TypeScript"

    클라이언트를 만들 때 `concurrencyChecks: true`를 설정합니다. `sandbox.update`로 샌드박스의 이름을 바꾸면 SDK가 핸들의 ETag를 `If-Match`로 보냅니다. API가 `412 Precondition Failed`를 반환하면 재시도하기 전에 `await sandbox.refresh()`를 호출하고 변경 사항을 검토하세요.

## 클라이언트에서 오류 살펴보기

=== "Go"

    Go에서는 `errors.As`를 사용해 HTTP 상태와 요청 ID 같은 세부 정보를 읽습니다. `sandbox.ErrNotSupported`나 `sandbox.ErrOutcomeUnknown` 같은 특정 SDK 오류인지 확인하려면 `errors.Is`를 사용합니다.

    ```go
    _, err := client.Sandboxes.Get(ctx, id)
    var apiErr *sandbox.Error
    if errors.As(err, &apiErr) {
        fmt.Printf("HTTP %d, code %s, request %s\n",
            apiErr.StatusCode, apiErr.Code, apiErr.RequestID)
    }
    ```

=== "TypeScript"

    API 응답을 살펴보려면 `SandboxApiError`를 사용합니다.

    ```typescript
    import { SandboxApiError } from "@docker/sandbox-sdk";

    try {
      await client.sandboxes.get(sandboxId);
    } catch (error) {
      if (error instanceof SandboxApiError) {
        console.error(error.statusCode, error.code, error.requestId, error.reason);
      }
      throw error;
    }
    ```

작업이 재전송을 지원하면 SDK는 멱등성 키를 재사용합니다. REST API [`exec` 요청](https://docs.docker.com/reference/api/sandboxes/latest/operations/execProcess/)의 응답을 받지 못했다면 다시 보내기 전에 명령이 실행되었는지 확인하세요.
